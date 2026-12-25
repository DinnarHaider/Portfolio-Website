-- Preserve the camera file independently from its optimized, shareable copy.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('study-originals','study-originals',false,4000000,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
create policy study_originals_private on storage.objects as restrictive for all to anon,authenticated
using(bucket_id <> 'study-originals') with check(bucket_id <> 'study-originals');
alter table public.study_media add column original_path text unique,
 add column original_bytes integer not null default 0 check(original_bytes between 0 and 4000000);
