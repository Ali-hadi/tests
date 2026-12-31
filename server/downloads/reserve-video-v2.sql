-- Reference migration; must follow the existing server/downloads/schema.sql.
-- Do not run on production until a provider is approved and test on an isolated database.
-- No data deletion and no modification of old reservation state.
create or replace function downloads_private.reserve_video_v2(p_user text,p_request text,p_clip text)
returns table(allowed boolean, used integer, conflict boolean, expires_at_ms bigint)
language plpgsql security invoker set search_path = '' as $$
declare d date := (clock_timestamp() at time zone 'Asia/Karachi')::date;
  n integer; prior_clip text; at_time timestamptz; expiry bigint;
begin
  if p_user is null or p_user !~ '^[A-Za-z0-9_-]{1,128}$'
    or p_request is null or p_request !~ '^[A-Za-z0-9_-]{1,128}$'
    or p_clip is null or p_clip !~ '^[A-Za-z0-9_-]{1,128}$' then
    raise exception 'Invalid reservation id' using errcode = '22023';
  end if;
  insert into downloads_private.video_daily(user_id,local_day,used) values (p_user,d,0)
    on conflict do nothing;
  select vd.used into n from downloads_private.video_daily vd
    where vd.user_id=p_user and vd.local_day=d for update;
  select vg.clip_id,vg.issued_at into prior_clip,at_time from downloads_private.video_grants vg
    where vg.user_id=p_user and vg.local_day=d and vg.request_id=p_request;
  if prior_clip is not null then
    expiry := (extract(epoch from (at_time + interval '60 seconds')) * 1000)::bigint;
    return query select prior_clip=p_clip,n,prior_clip<>p_clip,expiry;
    return;
  end if;
  if n>=10 then return query select false,n,false,null::bigint; return; end if;
  insert into downloads_private.video_grants(user_id,local_day,request_id,clip_id,issued_at)
    values(p_user,d,p_request,p_clip,clock_timestamp()) returning issued_at into at_time;
  update downloads_private.video_daily vd set used=n+1 where vd.user_id=p_user and vd.local_day=d;
  expiry := (extract(epoch from (at_time + interval '60 seconds')) * 1000)::bigint;
  return query select true,n+1,false,expiry;
end; $$;
revoke all on function downloads_private.reserve_video_v2(text,text,text) from public;
-- When installing on Supabase, call this with an approved direct server DB connection
-- or a narrow public-schema RPC wrapper SECURITY DEFINER only for service_role.
-- Explicitly revoke PUBLIC, anon, and authenticated wrapper execution, grant service_role,
-- set search_path='', and never expose downloads_private as a public REST schema.
-- Supabase service_role grants are provider-specific and intentionally not applied here.
-- Retire old RPC route (not original data) from production endpoint configuration.
