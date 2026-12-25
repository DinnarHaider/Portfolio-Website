-- Add missing historical snapshots without erasing current revision history.
create function public.study_restore(changes jsonb, revisions jsonb, assets jsonb) returns void
language plpgsql set search_path='' as $$
declare a public.study_media;
begin
 perform public.study_write(changes);
 insert into public.study_history(item_id,version,snapshot,created_at)
 select item_id,version,snapshot,created_at from jsonb_populate_recordset(null::public.study_history,revisions)
 on conflict(item_id,version) do nothing;
 for a in select * from jsonb_populate_recordset(null::public.study_media,assets) loop
  update public.study_media set name=a.name,folder=a.folder,alt=a.alt,caption=a.caption,updated_at=now()
   where id=a.id and path=a.path and updated_at=a.updated_at;
  if not found then raise exception 'File changed'; end if;
 end loop;
end $$;
revoke execute on function public.study_restore(jsonb,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.study_restore(jsonb,jsonb,jsonb) to service_role;
