-- Run only after approved provisioning, schema.sql, and reserve-video-v2.sql.
-- Public-signature wrappers are exposed to PostgREST but executable only by service_role.
-- Private table and originals bucket must not have browser/anon/authenticated read policies.
create table if not exists downloads_private.video_catalog(
 clip_id text primary key check(clip_id ~ '^[A-Za-z0-9_-]{1,128}$'),
 object_key text not null unique check(object_key = ('originals/' || clip_id || '.mp4')),
 active boolean not null default false,
 byte_size bigint not null check(byte_size > 0)
);
alter table downloads_private.video_catalog enable row level security;
revoke all on downloads_private.video_catalog from public, anon, authenticated;
create or replace function public.aitouch_lookup_video_v1(p_clip text)
returns table(object_key text)
language sql stable security definer set search_path = '' as $$
 select c.object_key from downloads_private.video_catalog c
 where c.clip_id=p_clip and c.active and p_clip ~ '^[A-Za-z0-9_-]{1,128}$';
$$;
revoke all on function public.aitouch_lookup_video_v1(text) from public, anon, authenticated;
grant execute on function public.aitouch_lookup_video_v1(text) to service_role;

-- Bounded total issuance protects the free tier before the provider's own
-- usage cap. The provider cap is still mandatory because a presigned URL can
-- be replayed until expiry, so reserved bytes do not equal observed egress.
create table if not exists downloads_private.video_budget_config(
 singleton boolean primary key default true check(singleton),
 max_grants integer not null check(max_grants > 0),
 max_reserved_bytes bigint not null check(max_reserved_bytes > 0)
);
create table if not exists downloads_private.global_video_daily(
 local_day date primary key, grants integer not null default 0 check(grants >= 0),
 reserved_bytes bigint not null default 0 check(reserved_bytes >= 0)
);
alter table downloads_private.video_budget_config enable row level security;
alter table downloads_private.global_video_daily enable row level security;
revoke all on downloads_private.video_budget_config, downloads_private.global_video_daily from public, anon, authenticated;

create or replace function public.aitouch_reserve_video_v2(p_user text,p_request text,p_clip text)
returns table(allowed boolean, used integer, conflict boolean, expires_at_ms bigint,budget_exhausted boolean)
language plpgsql security definer set search_path = '' as $$
declare d date := (clock_timestamp() at time zone 'Asia/Karachi')::date;
  caps downloads_private.video_budget_config%rowtype;
  global_row downloads_private.global_video_daily%rowtype;
  size_bytes bigint; previous boolean; result record;
begin
 -- Reject inactive/unknown catalog objects even if the endpoint's earlier lookup existed.
 if p_user is null or p_user !~ '^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}$' then
   raise exception 'Invalid account' using errcode = '22023';
 end if;
 select c.byte_size into size_bytes from downloads_private.video_catalog c where c.clip_id=p_clip and c.active for share;
 if not found then raise exception 'Clip inactive' using errcode='22023'; end if;
 -- Serialize all public issuance per business day. Account-level quota locks
 -- are acquired inside reserve_video_v2 after this global lock.
 select b.* into caps from downloads_private.video_budget_config b where b.singleton for share;
 if not found then raise exception 'Download budget not configured' using errcode='22023'; end if;
 insert into downloads_private.global_video_daily(local_day) values(d) on conflict do nothing;
 select g.* into global_row from downloads_private.global_video_daily g where g.local_day=d for update;
 select exists(select 1 from downloads_private.video_grants v
   where v.user_id=p_user and v.local_day=d and v.request_id=p_request) into previous;
 if not previous and (global_row.grants >= caps.max_grants or size_bytes > caps.max_reserved_bytes-global_row.reserved_bytes) then
   return query select false,0,false,null::bigint,true; return;
 end if;
 select r.* into result from downloads_private.reserve_video_v2(p_user,p_request,p_clip) r;
 -- If midnight crossed while waiting for a busy lock, fail the transaction:
 -- do NOT reserve/charge in a different day from the budget row.
 if (clock_timestamp() at time zone 'Asia/Karachi')::date <> d then
   raise exception 'Retry after local midnight' using errcode='40001';
 end if;
 if result.allowed and not previous then
   update downloads_private.global_video_daily g set
     grants=g.grants+1,reserved_bytes=g.reserved_bytes+size_bytes where g.local_day=d;
 end if;
 return query select result.allowed,result.used,result.conflict,result.expires_at_ms,false;
end; $$;
revoke all on function public.aitouch_reserve_video_v2(text,text,text) from public, anon, authenticated;
grant execute on function public.aitouch_reserve_video_v2(text,text,text) to service_role;
-- Defense in depth: existing schema and quota functions are not browser RPCs.
revoke all on schema downloads_private from public, anon, authenticated;
revoke all on all tables in schema downloads_private from public, anon, authenticated;
revoke all on all functions in schema downloads_private from public, anon, authenticated;
-- Provision private bucket via approved Storage API/dashboard, never SQL writes to
-- storage.objects; verify no broad read/list/write policy. Catalog rows enabled only
-- after verifying original bytes and storage budget. No sample active rows.
