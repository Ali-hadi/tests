-- PostgreSQL production schema; not yet provisioned. Only trusted backend service_role may issue grants.
create schema if not exists downloads_private;
create table if not exists downloads_private.video_daily (
  user_id text not null, local_day date not null, used integer not null check (used between 0 and 10),
  primary key(user_id, local_day)
);
create table if not exists downloads_private.video_grants (
  user_id text not null, local_day date not null, request_id text not null, clip_id text not null,
  issued_at timestamptz not null default now(), primary key(user_id,local_day,request_id)
);
create or replace function downloads_private.reserve_video(p_user text,p_request text,p_clip text)
returns table(allowed boolean, used integer, conflict boolean)
language plpgsql security invoker set search_path = '' as $$
declare d date := (clock_timestamp() at time zone 'Asia/Karachi')::date;
  n integer; prior text;
begin
  -- All grants for a given account/day serialize on the counter row.
  insert into downloads_private.video_daily(user_id,local_day,used) values (p_user,d,0) on conflict do nothing;
  select vd.used into n from downloads_private.video_daily vd where vd.user_id=p_user and vd.local_day=d for update;
  select vg.clip_id into prior from downloads_private.video_grants vg where vg.user_id=p_user and vg.local_day=d and vg.request_id=p_request;
  if prior is not null then return query select prior=p_clip,n,prior<>p_clip; return; end if;
  if n>=10 then return query select false,n,false; return; end if;
  insert into downloads_private.video_grants(user_id,local_day,request_id,clip_id) values(p_user,d,p_request,p_clip);
  update downloads_private.video_daily vd set used=n+1 where vd.user_id=p_user and vd.local_day=d;
  return query select true,n+1,false;
end; $$;
create table if not exists downloads_private.tool_orders (
  id uuid primary key, user_id text not null, tool_id text not null,
  amount_cents integer not null check(amount_cents=100),
  currency text not null check(currency='USD'),
  status text not null default 'pending' check(status in('pending','settled','cancelled','refunded')),
  bank_reference text unique, verified_at timestamptz, verified_by text,
  check(status<>'settled' or (bank_reference is not null and verified_at is not null and verified_by is not null))
);
alter table downloads_private.video_daily enable row level security;
alter table downloads_private.video_grants enable row level security;
alter table downloads_private.tool_orders enable row level security;
revoke all on schema downloads_private from public;
revoke all on all tables in schema downloads_private from public;
revoke all on function downloads_private.reserve_video(text,text,text) from public;
-- Provider-specific server-role grants must be configured after choosing the hosting/database provider.
-- Do not expose this schema or grant browser/anon/authenticated roles direct write access.
