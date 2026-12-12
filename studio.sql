-- The Teenagers' Lens — Co-Editors' Studio shared workspace table.
-- Run once in Supabase Dashboard → SQL Editor → New query → paste all → Run (after supabase.sql).
-- Only users with profiles.role = 'editor' can read or write this table.

create table if not exists public.studio_workspace (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_by text,
  updated_at timestamptz not null default now()
);

alter table public.studio_workspace enable row level security;

drop policy if exists "editors only" on public.studio_workspace;
create policy "editors only" on public.studio_workspace
  for all to authenticated
  using (public.is_editor())
  with check (public.is_editor());

revoke all on public.studio_workspace from anon, authenticated;
grant select, insert, update on public.studio_workspace to authenticated;

do $$
begin
  alter publication supabase_realtime add table public.studio_workspace;
exception
  when duplicate_object then null;
end $$;
