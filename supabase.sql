-- The Teenagers' Lens — Supabase schema + Row Level Security.
-- Run once in Supabase Dashboard → SQL Editor → New query → paste all → Run.
-- Rules: reporters see/edit only their own articles; only role='editor' can review and publish;
-- the public sees published articles through a view that exposes name + grade only (no email, no school).

-- 1) Profiles (one per auth user). Email stays in auth.users and is never exposed.
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 40),
  grade text not null check (grade in ('6','7','8','9','10','11','12')),
  role text not null default 'reporter' check (role in ('reporter','editor')),
  under14 boolean not null default false,
  guardian_consent boolean not null default false,
  rules_agreed_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (not under14 or guardian_consent)          -- under 14 needs guardian consent
);

-- Create the profile from sign-up metadata (email sign-up).
-- OAuth users (e.g. Google) finish their profile in-app before they can write.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare m jsonb := new.raw_user_meta_data;
begin
  if m ? 'grade' and coalesce((m->>'rules_agreed')::boolean, false) then
    insert into public.profiles (id, display_name, grade, under14, guardian_consent, rules_agreed_at)
    values (new.id, trim(m->>'display_name'), m->>'grade',
            coalesce((m->>'under14')::boolean, false),
            coalesce((m->>'guardian_consent')::boolean, false),
            now());
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_editor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'editor');
$$;
grant execute on function public.is_editor() to authenticated;  -- RLS policies call it

-- 2) Articles
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 150),
  body text not null check (char_length(body) >= 300),
  category text not null check (char_length(category) between 1 and 40),
  sources jsonb not null check (jsonb_typeof(sources) = 'array' and jsonb_array_length(sources) >= 2),
  status text not null default 'pending' check (status in ('pending','changes_requested','rejected','published')),
  review_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.articles (status, created_at);

-- 3) Row Level Security
alter table public.profiles enable row level security;
alter table public.articles enable row level security;

create policy "own profile or editor" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_editor());
create policy "create own profile" on public.profiles for insert to authenticated
  with check (id = auth.uid() and role = 'reporter');
create policy "update own profile" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "own articles or editor" on public.articles for select to authenticated
  using (author_id = auth.uid() or public.is_editor());
create policy "reporters submit as themselves" on public.articles for insert to authenticated
  with check (author_id = auth.uid() and status = 'pending');
create policy "authors edit unpublished, resubmit" on public.articles for update to authenticated
  using (author_id = auth.uid() and status in ('pending','changes_requested'))
  with check (author_id = auth.uid() and status = 'pending');
create policy "editors edit" on public.articles for update to authenticated
  using (public.is_editor()) with check (public.is_editor());

-- Column-level rights: nobody can set their own role, review notes or publish dates directly.
revoke all on public.profiles, public.articles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, display_name, grade, under14, guardian_consent, rules_agreed_at) on public.profiles to authenticated;
grant update (display_name, grade) on public.profiles to authenticated;
grant select on public.articles to authenticated;
grant insert (title, body, category, sources) on public.articles to authenticated;
grant update (title, body, category, sources, status) on public.articles to authenticated;

-- 4) Editors review through this function only (approve / changes / reject).
create function public.review_article(p_id uuid, p_action text, p_note text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_editor() then raise exception 'Editors only'; end if;
  if p_action not in ('approve','changes','reject') then raise exception 'Unknown action'; end if;
  if p_action <> 'approve' and coalesce(trim(p_note), '') = '' then raise exception 'Write a note so the reporter knows why.'; end if;
  update public.articles set
    status = case p_action when 'approve' then 'published' when 'changes' then 'changes_requested' else 'rejected' end,
    review_note = nullif(trim(p_note), ''),
    reviewed_by = auth.uid(), reviewed_at = now(),
    published_at = case when p_action = 'approve' then now() else published_at end
  where id = p_id and status = 'pending';
  if not found then raise exception 'This article is no longer waiting for review.'; end if;
end $$;
revoke execute on function public.review_article(uuid, text, text) from public, anon;
grant execute on function public.review_article(uuid, text, text) to authenticated;

-- 5) Public view: published articles with name + grade only.
-- Runs with the owner's rights on purpose, so anonymous readers never touch the tables directly.
create view public.public_articles as
  select a.id, a.title, a.body, a.category, a.sources, a.published_at,
         p.display_name as author_name, p.grade as author_grade, (p.role = 'editor') as by_editor
  from public.articles a join public.profiles p on p.id = a.author_id
  where a.status = 'published';
grant select on public.public_articles to anon, authenticated;

-- 6) Make a signed-up user an editor (replace the email, run once per person):
-- update public.profiles set role = 'editor'
--   where id = (select id from auth.users where email = 'someone@example.com');
