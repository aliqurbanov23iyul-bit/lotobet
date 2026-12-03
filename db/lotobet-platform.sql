begin;
create schema if not exists lotobet_platform;
revoke all on schema lotobet_platform from public;

create table if not exists lotobet_platform.catalog (
  singleton boolean primary key default true check (singleton),
  revision integer not null default 0,
  settings jsonb,
  updated_at timestamptz,
  updated_by uuid
);
insert into lotobet_platform.catalog (singleton) values (true) on conflict do nothing;

create table if not exists lotobet_platform.accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  virtual_cents bigint not null default 0 check (virtual_cents >= 0),
  bonus_cents bigint not null default 0 check (bonus_cents >= 0),
  free_spins integer not null default 0 check (free_spins >= 0)
);

-- Only a trusted payment reconciler should write verified credits here.
-- No cashier, payment route or client insert is exposed by the application.
create table if not exists lotobet_platform.verified_credits (
  reference text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  currency text not null check (currency = 'AZN'),
  amount_cents integer not null check (amount_cents > 0),
  settled_at timestamptz not null
);
create index if not exists verified_credits_account on lotobet_platform.verified_credits (user_id, settled_at);

create table if not exists lotobet_platform.wheel_history (
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  credit_reference text unique not null references lotobet_platform.verified_credits(reference),
  segment integer not null check (segment between 1 and 6),
  amount_cents integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (user_id, request_id)
);

create or replace function public.lotobet_catalog_settings()
returns jsonb language sql stable security definer set search_path = pg_catalog as $$
  select jsonb_build_object('revision', revision, 'settings', settings)
  from lotobet_platform.catalog where singleton;
$$;

create or replace function public.lotobet_save_catalog_settings(p_revision integer, p_settings jsonb, p_actor uuid)
returns integer language plpgsql security definer set search_path = pg_catalog as $$
declare next_revision integer;
begin
  if not exists (select 1 from auth.users where id = p_actor and raw_app_meta_data->>'lotobet_role' = 'admin') then
    raise exception 'administrator required' using errcode = '42501';
  end if;
  update lotobet_platform.catalog
    set settings = p_settings, revision = revision + 1, updated_at = now(), updated_by = p_actor
    where singleton and revision = p_revision returning revision into next_revision;
  return next_revision;
end;
$$;

create or replace function public.lotobet_account_snapshot(p_user uuid)
returns jsonb language sql stable security definer set search_path = pg_catalog as $$
  select jsonb_build_object(
    'virtual_cents', coalesce((select virtual_cents from lotobet_platform.accounts where user_id = p_user),0),
    'bonus_cents', coalesce((select bonus_cents from lotobet_platform.accounts where user_id = p_user),0),
    'free_spins', coalesce((select free_spins from lotobet_platform.accounts where user_id = p_user),0),
    'wheel_eligible', exists (
      select 1 from lotobet_platform.verified_credits c where c.user_id = p_user and c.amount_cents >= 1700
        and c.settled_at <= now()
        and not exists (select 1 from lotobet_platform.wheel_history h where h.credit_reference = c.reference)
    ),
    'wheel_history', coalesce((
      select jsonb_agg(to_jsonb(entry) order by entry.created_at desc)
      from (select request_id, segment, amount_cents, created_at
        from lotobet_platform.wheel_history where user_id = p_user order by created_at desc limit 50) entry
    ), '[]'::jsonb)
  );
$$;

create or replace function public.lotobet_wheel_spin(p_user uuid, p_request uuid, p_roll integer)
returns jsonb language plpgsql security definer set search_path = pg_catalog as $$
declare prior_segment integer;
declare credit text;
declare selected integer;
declare wallet_delta integer;
declare bonus_delta integer;
declare spins_delta integer;
begin
  if p_roll is null or p_roll < 0 or p_roll >= 100 then raise exception 'invalid roll'; end if;
  insert into lotobet_platform.accounts (user_id) values (p_user) on conflict do nothing;
  perform 1 from lotobet_platform.accounts where user_id = p_user for update;
  select segment into prior_segment from lotobet_platform.wheel_history where user_id = p_user and request_id = p_request;
  if found then return public.lotobet_account_snapshot(p_user) || jsonb_build_object('segment', prior_segment); end if;

  select c.reference into credit from lotobet_platform.verified_credits c
    where c.user_id = p_user and c.amount_cents >= 1700 and c.settled_at <= now()
      and not exists (select 1 from lotobet_platform.wheel_history h where h.credit_reference = c.reference)
    order by c.settled_at, c.reference limit 1;
  if not found then return null; end if;

  selected := case when p_roll < 30 then 1 when p_roll < 50 then 2 when p_roll < 70 then 3
    when p_roll < 82 then 4 when p_roll < 92 then 5 else 6 end;
  wallet_delta := case selected when 1 then 5000 when 3 then 10000 when 6 then 25000 else 0 end;
  bonus_delta := case selected when 4 then 15000 else 0 end;
  spins_delta := case selected when 2 then 5 when 5 then 10 else 0 end;
  update lotobet_platform.accounts set virtual_cents = virtual_cents + wallet_delta,
    bonus_cents = bonus_cents + bonus_delta, free_spins = free_spins + spins_delta where user_id = p_user;
  insert into lotobet_platform.wheel_history (user_id, request_id, credit_reference, segment, amount_cents)
    values (p_user, p_request, credit, selected, wallet_delta + bonus_delta);
  return public.lotobet_account_snapshot(p_user) || jsonb_build_object('segment', selected);
end;
$$;

revoke all on function public.lotobet_catalog_settings(), public.lotobet_save_catalog_settings(integer,jsonb,uuid),
  public.lotobet_account_snapshot(uuid), public.lotobet_wheel_spin(uuid,uuid,integer)
  from public, anon, authenticated;
grant execute on function public.lotobet_catalog_settings(), public.lotobet_save_catalog_settings(integer,jsonb,uuid),
  public.lotobet_account_snapshot(uuid), public.lotobet_wheel_spin(uuid,uuid,integer) to service_role;
notify pgrst, 'reload schema';
commit;

