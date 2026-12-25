-- Only the trusted Next.js server can use these tables. No browser DB grants.
create table public.study_items (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('about','socials','settings','project','subject','course','chapter','lesson','article')),
 slug text not null check(length(slug) between 1 and 160 and slug !~ '[/[:space:]]'),
 section text generated always as (case when kind in ('subject','course','chapter','lesson') then 'learn' else kind end) stored,
 parent_id uuid references public.study_items(id) on delete restrict deferrable initially deferred,
 position integer not null default 0,
 state text not null default 'draft' check(state in ('draft','scheduled','published','archived','trashed')),
 work jsonb not null check(jsonb_typeof(work)='object'),
 live jsonb, queued jsonb, due timestamptz, published_at timestamptz,
 version integer not null default 1 check(version>0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(section,slug),
 check (kind not in ('about','socials','settings') or slug=kind),
 check ((queued is null)=(due is null)),
 check (state <> 'scheduled' or due is not null),
 check (state <> 'published' or live is not null),
 check (state not in ('archived','trashed') or (live is null and queued is null)),
 check (id<>parent_id)
);
create index study_due on public.study_items(due) where due is not null;
create index study_order on public.study_items(parent_id,position);
create index study_recent on public.study_items(updated_at desc);
create table public.study_history (
 id uuid primary key default gen_random_uuid(),
 item_id uuid not null references public.study_items(id) on delete cascade,
 version integer not null, snapshot jsonb not null,
 created_at timestamptz not null default now(),unique(item_id,version)
);
create table public.study_media (
 id uuid primary key default gen_random_uuid(), path text not null unique,
 name text not null, folder text not null default '', alt text not null default '', caption text not null default '',
 mime text not null check(mime in ('image/webp','application/pdf')),
 bytes integer not null check(bytes between 1 and 4000000),
 visible boolean not null default false, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index study_folder on public.study_media(folder,created_at desc);
create table public.study_limits (bucket text primary key, hits int not null, expires timestamptz not null);
create function public.study_limit(k text, maximum integer, seconds integer) returns boolean
language plpgsql set search_path='' as $$
declare n int;
begin
 delete from public.study_limits where expires<now();
 insert into public.study_limits values(k,1,now()+make_interval(secs=>seconds))
 on conflict(bucket) do update set hits=public.study_limits.hits+1 returning hits into n;
 return n<=maximum;
end $$;
create function public.study_version() returns trigger language plpgsql set search_path='' as $$
begin
 if new.kind<>old.kind or new.id<>old.id then raise exception 'Identity changed'; end if;
 insert into public.study_history(item_id,version,snapshot) values(old.id,old.version,to_jsonb(old));
 new.version=old.version+1;
 new.updated_at=now();
 return new;
end $$;
create trigger record_revision before update on public.study_items for each row execute function public.study_version();
-- Scheduled release uses database time. No cron, draft columns or application clock.
create view public.study_public with (security_invoker=true) as
 select id,kind,case when due<=now() then queued else live end as data,
 case when due<=now() then due else published_at end as released
 from public.study_items where state not in ('archived','trashed') and (live is not null or due<=now());

-- Optimistic checks and a single transaction for saves, ordering and restores.
create function public.study_write(changes jsonb) returns void language plpgsql set search_path='' as $$
declare x jsonb; r public.study_items; p text;
begin
 for x in select * from jsonb_array_elements(changes) loop
  r=jsonb_populate_record(null::public.study_items,x);
  if r.version=0 then
   insert into public.study_items(id,kind,slug,parent_id,position,state,work,live,queued,due,published_at,version)
   values(r.id,r.kind,r.slug,r.parent_id,r.position,r.state,r.work,r.live,r.queued,r.due,r.published_at,coalesce((x->>'restore_version')::int,1));
  else
   update public.study_items set slug=r.slug,parent_id=r.parent_id,position=r.position,state=r.state,work=r.work,
    live=r.live,queued=r.queued,due=r.due,published_at=r.published_at
   where id=r.id and version=r.version and kind=r.kind;
   if not found then raise exception 'Stale version' using errcode='40001'; end if;
  end if;
 end loop;
 for x in select * from jsonb_array_elements(changes) loop
  r=jsonb_populate_record(null::public.study_items,x);
  if r.parent_id is not null then
   select kind into p from public.study_items where id=r.parent_id;
   if p is null or not ((r.kind='course' and p='subject') or (r.kind='chapter' and p='course') or (r.kind='lesson' and p in ('chapter','course','subject'))) then raise exception 'Invalid parent';end if;
  end if;
 end loop;
end $$;
alter table public.study_items enable row level security;
alter table public.study_history enable row level security;
alter table public.study_media enable row level security;
alter table public.study_limits enable row level security;
do $$ declare t text;
begin
 foreach t in array array['study_items','study_history','study_media','study_limits'] loop
 execute format('create policy server_only on public.%I for all to service_role using (true) with check (true)',t);
 end loop;
end $$;
revoke all on public.study_items,public.study_history,public.study_media,public.study_limits,public.study_public from public,anon,authenticated;
grant select,insert,update,delete on public.study_items,public.study_history,public.study_media,public.study_limits to service_role;
grant select on public.study_public to service_role;
revoke execute on function public.study_write(jsonb),public.study_limit(text,integer,integer),public.study_version() from public,anon,authenticated;
grant execute on function public.study_write(jsonb),public.study_limit(text,integer,integer),public.study_version() to service_role;
