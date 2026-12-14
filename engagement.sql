-- The Teenagers' Lens — Likes/Reactions + Member-only Comments.
-- Run once in Supabase Dashboard → SQL Editor → New query → paste all → Run (after supabase.sql & admin.sql).
-- Privacy & safety: public views expose display_name + grade only (no email, no school).
-- Only logged-in, active (non-suspended) members can react or comment; Co-Editors can hide/restore/delete comments.

-- 1) Reactions (one per member per kind per article/briefing)
create table if not exists public.article_reactions (
  target_key text not null check (char_length(trim(target_key)) between 3 and 120),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('like', 'thoughtful')),
  created_at timestamptz not null default now(),
  primary key (target_key, user_id, kind)
);
create index if not exists article_reactions_target_idx on public.article_reactions (target_key, kind);

alter table public.article_reactions enable row level security;

drop policy if exists "read own reactions" on public.article_reactions;
create policy "read own reactions" on public.article_reactions
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "active members react" on public.article_reactions;
create policy "active members react" on public.article_reactions
  for insert to authenticated
  with check (user_id = auth.uid() and public.is_active());

drop policy if exists "remove own reaction" on public.article_reactions;
create policy "remove own reaction" on public.article_reactions
  for delete to authenticated
  using (user_id = auth.uid());

revoke all on public.article_reactions from anon, authenticated;
grant select, delete on public.article_reactions to authenticated;
grant insert (target_key, kind) on public.article_reactions to authenticated;

-- Public aggregate counts (never exposes individual user IDs)
create or replace view public.public_reaction_counts as
  select target_key, kind, count(*)::int as count
  from public.article_reactions
  group by target_key, kind;
grant select on public.public_reaction_counts to anon, authenticated;

-- 2) Member-only Comments
create table if not exists public.article_comments (
  id uuid primary key default gen_random_uuid(),
  target_key text not null check (char_length(trim(target_key)) between 3 and 120),
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 2 and 1000),
  status text not null default 'visible' check (status in ('visible', 'hidden')),
  moderated_by uuid references public.profiles(id),
  moderated_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists article_comments_target_idx on public.article_comments (target_key, status, created_at);

alter table public.article_comments enable row level security;

drop policy if exists "read own or editor comments" on public.article_comments;
create policy "read own or editor comments" on public.article_comments
  for select to authenticated
  using (author_id = auth.uid() or public.is_editor());

drop policy if exists "active members comment" on public.article_comments;
create policy "active members comment" on public.article_comments
  for insert to authenticated
  with check (author_id = auth.uid() and status = 'visible' and public.is_active());

drop policy if exists "authors delete own comment" on public.article_comments;
create policy "authors delete own comment" on public.article_comments
  for delete to authenticated
  using (author_id = auth.uid());

revoke all on public.article_comments from anon, authenticated;
grant select, delete on public.article_comments to authenticated;
grant insert (target_key, body) on public.article_comments to authenticated;

-- Public visible comments (name + grade only, never email/school)
create or replace view public.public_comments as
  select c.id, c.target_key, c.author_id, c.body, c.created_at,
         p.display_name as author_name, p.grade as author_grade, (p.role = 'editor') as by_editor
  from public.article_comments c
  join public.profiles p on p.id = c.author_id
  where c.status = 'visible';
grant select on public.public_comments to anon, authenticated;

-- 3) Editor moderation RPCs
create or replace function public.admin_comments()
returns table (
  id uuid,
  target_key text,
  body text,
  status text,
  created_at timestamptz,
  author_id uuid,
  author_name text,
  author_grade text,
  by_editor boolean,
  author_email text
)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_editor() then raise exception 'Editors only'; end if;
  return query
    select c.id, c.target_key, c.body, c.status, c.created_at,
           c.author_id, p.display_name, p.grade, (p.role = 'editor'), u.email::text
    from public.article_comments c
    join public.profiles p on p.id = c.author_id
    join auth.users u on u.id = c.author_id
    order by c.created_at desc
    limit 200;
end $$;

create or replace function public.admin_comment(p_id uuid, p_action text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_editor() then raise exception 'Editors only'; end if;
  if p_action = 'hide' then
    update public.article_comments
      set status = 'hidden', moderated_by = auth.uid(), moderated_at = now()
      where id = p_id;
  elsif p_action = 'restore' then
    update public.article_comments
      set status = 'visible', moderated_by = auth.uid(), moderated_at = now()
      where id = p_id;
  elsif p_action = 'delete' then
    delete from public.article_comments where id = p_id;
  else
    raise exception 'Unknown action';
  end if;
  if not found then raise exception 'Comment not found.'; end if;
end $$;

revoke execute on function public.admin_comments(), public.admin_comment(uuid, text) from public, anon;
grant execute on function public.admin_comments(), public.admin_comment(uuid, text) to authenticated;
