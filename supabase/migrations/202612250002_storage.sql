insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('study-files','study-files',false,4000000,array['image/webp','application/pdf'])
on conflict(id) do nothing;
-- Block direct reads and writes even if another permissive policy exists.
create policy study_private on storage.objects as restrictive for all to anon,authenticated
using(bucket_id <> 'study-files') with check(bucket_id <> 'study-files');
