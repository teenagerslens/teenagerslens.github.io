-- The Teenagers' Lens — cover photo uploads. Run once in Supabase SQL Editor.
-- Public read; only active members can upload, only into their own folder, JPG/PNG/WebP up to 3 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('article-images', 'article-images', true, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 3145728, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "members upload own article images" on storage.objects;
create policy "members upload own article images" on storage.objects for insert to authenticated
  with check (bucket_id = 'article-images' and (storage.foldername(name))[1] = auth.uid()::text and public.is_active());
