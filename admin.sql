-- The Teenagers' Lens — Admin page (members + published articles). Run once AFTER supabase.sql.
-- Supabase Dashboard → SQL Editor → New query → paste all → Run.
-- Everything goes through editor-only functions; no table rights are widened.

-- 1) Suspension flag + "taken down" article status
alter table public.profiles add column if not exists suspended boolean not null default false;
alter table public.articles drop constraint if exists articles_status_check;
alter table public.articles add constraint articles_status_check
  check (status in ('pending','changes_requested','rejected','published','removed'));

-- 2) Suspended members can't submit or resubmit
create or replace function public.is_active() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and not suspended);
$$;
grant execute on function public.is_active() to authenticated;

drop policy if exists "reporters submit as themselves" on public.articles;
create policy "reporters submit as themselves" on public.articles for insert to authenticated
  with check (author_id = auth.uid() and status = 'pending' and public.is_active());
drop policy if exists "authors edit unpublished, resubmit" on public.articles;
create policy "authors edit unpublished, resubmit" on public.articles for update to authenticated
  using (author_id = auth.uid() and status in ('pending','changes_requested','removed'))
  with check (author_id = auth.uid() and status = 'pending' and public.is_active());

-- 3) Member list for editors (email included so editors can tell accounts apart; never public)
create or replace function public.admin_members()
returns table (id uuid, email text, display_name text, grade text, role text, suspended boolean,
               under14 boolean, guardian_consent boolean, created_at timestamptz,
               total bigint, published bigint, pending bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_editor() then raise exception 'Editors only'; end if;
  return query
    select p.id, u.email::text, p.display_name, p.grade, p.role, p.suspended, p.under14, p.guardian_consent, p.created_at,
           count(a.id), count(a.id) filter (where a.status = 'published'), count(a.id) filter (where a.status = 'pending')
    from public.profiles p join auth.users u on u.id = p.id
    left join public.articles a on a.author_id = p.id
    group by p.id, u.email order by p.created_at desc;
end $$;

-- 4) Member actions: make editor / make reporter / suspend / restore
create or replace function public.admin_member(p_id uuid, p_action text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_editor() then raise exception 'Editors only'; end if;
  if p_id = auth.uid() then raise exception 'You can''t change your own account here.'; end if;
  if p_action = 'make_editor' then update public.profiles set role = 'editor', suspended = false where id = p_id;
  elsif p_action = 'make_reporter' then update public.profiles set role = 'reporter' where id = p_id;
  elsif p_action = 'suspend' then update public.profiles set suspended = true where id = p_id and role = 'reporter';
  elsif p_action = 'restore' then update public.profiles set suspended = false where id = p_id;
  else raise exception 'Unknown action'; end if;
  if not found then raise exception '%', case when p_action = 'suspend' then 'Editors can''t be suspended. Make them a reporter first.' else 'Member not found.' end; end if;
end $$;

-- 5) Published-article actions: take down (hidden, reporter sees the note) / put back / delete for good
create or replace function public.admin_article(p_id uuid, p_action text, p_note text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_editor() then raise exception 'Editors only'; end if;
  if p_action = 'remove' then
    if coalesce(trim(p_note), '') = '' then raise exception 'Write a note so the reporter knows why.'; end if;
    update public.articles set status = 'removed', review_note = trim(p_note), reviewed_by = auth.uid(), reviewed_at = now()
      where id = p_id and status = 'published';
  elsif p_action = 'changes' then
    if coalesce(trim(p_note), '') = '' then raise exception 'Write a note so the reporter knows what to change.'; end if;
    update public.articles set status = 'changes_requested', review_note = trim(p_note), reviewed_by = auth.uid(), reviewed_at = now()
      where id = p_id and status = 'published';
  elsif p_action = 'restore' then
    update public.articles set status = 'published', review_note = null, reviewed_by = auth.uid(), reviewed_at = now()
      where id = p_id and status = 'removed';
  elsif p_action = 'delete' then
    delete from public.articles where id = p_id;
  else raise exception 'Unknown action'; end if;
  if not found then raise exception 'This article changed in the meantime. Refresh the page.'; end if;
end $$;

revoke execute on function public.admin_members(), public.admin_member(uuid, text), public.admin_article(uuid, text, text) from public, anon;
grant execute on function public.admin_members(), public.admin_member(uuid, text), public.admin_article(uuid, text, text) to authenticated;
