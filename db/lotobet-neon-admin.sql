revoke all on schema lotobet_rivo_test from public;
alter table lotobet_neon.verified_credits add column if not exists source text not null default 'reconciler';

create table if not exists lotobet_neon.site_settings (
  singleton boolean primary key default true check (singleton),
  value jsonb not null default '{}'
);
insert into lotobet_neon.site_settings (singleton) values (true) on conflict do nothing;

create or replace function lotobet_neon.lotobet_account_blocked(p_user uuid)
returns boolean language sql stable set search_path = pg_catalog as $$
  select exists (select from lotobet_neon.blocked where user_id = p_user);
$$;

create or replace function lotobet_neon.lotobet_site_settings()
returns jsonb language sql stable set search_path = pg_catalog as $$
  select value from lotobet_neon.site_settings where singleton;
$$;

create or replace function lotobet_neon.lotobet_admin_overview(p_actor uuid, p_search text, p_offset integer)
returns jsonb language plpgsql stable set search_path = pg_catalog as $$
begin
  if not exists (select from lotobet_neon.users where id = p_actor and raw_app_meta_data->>'lotobet_role' = 'admin'
    and raw_app_meta_data->>'lotobet_password_change_required' is distinct from 'true') then
    raise exception 'admin required' using errcode='42501';
  end if;
  return jsonb_build_object(
    'users', coalesce((select jsonb_agg(to_jsonb(u)) from (
      select users.id, username, email, coalesce(a.virtual_cents,0) as balance_cents,
        exists (select from lotobet_neon.blocked b where b.user_id = users.id) as blocked,
        coalesce(raw_app_meta_data->>'lotobet_role','player') as role
      from lotobet_neon.users users left join lotobet_neon.accounts a on a.user_id = users.id
      where p_search = '' or position(lower(p_search) in lower(concat_ws(' ', username, email, users.id))) > 0
      order by created_at desc, users.id limit 21 offset greatest(0,p_offset)
    ) u), '[]'::jsonb),
    'audit', coalesce((select jsonb_agg(to_jsonb(e) order by id desc) from (
      select id, actor_id, target_id, action, data, created_at from lotobet_neon.audit order by id desc limit 50
    ) e), '[]'::jsonb),
    'site', lotobet_neon.lotobet_site_settings()
  );
end;
$$;

create or replace function lotobet_neon.lotobet_admin_mutate(
  p_actor uuid, p_action text, p_target uuid, p_change integer, p_enabled boolean, p_settings jsonb, p_request uuid
) returns jsonb language plpgsql set search_path = pg_catalog as $$
declare
  new_balance bigint;
  detail jsonb;
  reference text := 'virtual-admin:' || p_request::text;
begin
  if not exists (select from lotobet_neon.users where id = p_actor and raw_app_meta_data->>'lotobet_role' = 'admin'
    and raw_app_meta_data->>'lotobet_password_change_required' is distinct from 'true') then
    raise exception 'admin required' using errcode='42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(reference, 0));
  if exists (select from lotobet_neon.audit where actor_id = p_actor and data->>'request' = p_request::text) then
    return '{"ok":true}';
  end if;
  if p_action in ('adjust_virtual','block_user') then
    perform 1 from lotobet_neon.users where id = p_target and raw_app_meta_data->>'lotobet_role' is distinct from 'admin' for update;
    if not found then return '{"ok":false,"error":"invalid user"}'; end if;
  end if;
  if p_action = 'adjust_virtual' then
    if p_change is null or p_change = 0 or abs(p_change::bigint) > 1000000 then return '{"ok":false,"error":"invalid amount"}'; end if;
    insert into lotobet_neon.accounts (user_id) values (p_target) on conflict do nothing;
    update lotobet_neon.accounts set virtual_cents = virtual_cents + p_change
      where user_id = p_target and virtual_cents + p_change between 0 and 1000000000
      returning virtual_cents into new_balance;
    if not found then return '{"ok":false,"error":"balance limit"}'; end if;
    if p_change >= 1700 then
      insert into lotobet_neon.verified_credits (reference,user_id,currency,amount_cents,settled_at,source)
        values (reference,p_target,'AZN',p_change,now(),'admin_virtual');
    end if;
    detail := jsonb_build_object('delta_cents',p_change,'balance_cents',new_balance);
  elsif p_action = 'block_user' and p_enabled is not null then
    if p_enabled then
      insert into lotobet_neon.blocked (user_id) values (p_target) on conflict do nothing;
      delete from lotobet_neon.sessions where user_id = p_target;
    else
      delete from lotobet_neon.blocked where user_id = p_target;
    end if;
    detail := jsonb_build_object('blocked',p_enabled);
  elsif p_action = 'site_settings' and jsonb_typeof(p_settings) = 'object' then
    update lotobet_neon.site_settings set value = p_settings where singleton;
    detail := jsonb_build_object('settings_updated',true);
  else
    return '{"ok":false,"error":"invalid action"}';
  end if;
  insert into lotobet_neon.audit (actor_id,target_id,action,data)
    values (p_actor,p_target,p_action,detail || jsonb_build_object('request',p_request));
  return '{"ok":true}';
end;
$$;

create or replace function lotobet_neon.log_catalog_settings()
returns trigger language plpgsql set search_path = pg_catalog as $$
begin
  if new.revision is distinct from old.revision then
    insert into lotobet_neon.audit (actor_id,action,data)
      values (new.updated_by,'catalog_settings',jsonb_build_object('revision',new.revision,'source',new.settings->>'source'));
  end if;
  return new;
end;
$$;
drop trigger if exists lotobet_catalog_audit on lotobet_neon.catalog;
create trigger lotobet_catalog_audit after update on lotobet_neon.catalog
  for each row execute function lotobet_neon.log_catalog_settings();
