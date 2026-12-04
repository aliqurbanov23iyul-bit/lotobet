create table if not exists lotobet_neon.payment_sandbox_limits (
  singleton boolean primary key default true check (singleton),
  minimum integer not null default 100 check (minimum > 0),
  maximum integer not null default 100000 check (maximum between minimum and 10000000)
);
insert into lotobet_neon.payment_sandbox_limits default values on conflict do nothing;

create table if not exists lotobet_neon.payment_sandbox_accounts (
  user_id uuid primary key references lotobet_neon.users(id),
  available bigint not null default 0 check (available >= 0),
  reserved bigint not null default 0 check (reserved >= 0)
);
create table if not exists lotobet_neon.payment_sandbox_orders (
  id uuid primary key,
  user_id uuid not null references lotobet_neon.users(id),
  kind text not null check (kind in ('deposit','withdrawal')),
  cents integer not null check (cents between 1 and 10000000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create index if not exists payment_sandbox_orders_user on lotobet_neon.payment_sandbox_orders(user_id,created_at desc);
create table if not exists lotobet_neon.payment_sandbox_events (
  event_id text primary key,
  order_id uuid not null references lotobet_neon.payment_sandbox_orders(id),
  status text not null check (status in ('approved','rejected')),
  created_at timestamptz not null default now()
);
create table if not exists lotobet_neon.payment_sandbox_ledger (
  order_id uuid not null references lotobet_neon.payment_sandbox_orders(id),
  step text not null check (step in ('reserve','settle')),
  available_change bigint not null,
  reserved_change bigint not null,
  recorded_at timestamptz not null default now(),
  primary key (order_id,step)
);

create or replace function lotobet_neon.lotobet_payment_sandbox_request(p_user uuid,p_id uuid,p_kind text,p_cents integer)
returns text language plpgsql set search_path=pg_catalog,lotobet_neon as $request$
declare
  limits lotobet_neon.payment_sandbox_limits%rowtype;
  existing lotobet_neon.payment_sandbox_orders%rowtype;
  account lotobet_neon.payment_sandbox_accounts%rowtype;
begin
  if lotobet_neon.lotobet_account_blocked(p_user) then return 'blocked'; end if;
  insert into lotobet_neon.payment_sandbox_accounts(user_id) values(p_user) on conflict do nothing;
  select * into account from lotobet_neon.payment_sandbox_accounts where user_id=p_user for update;
  select * into existing from lotobet_neon.payment_sandbox_orders where id=p_id;
  if found then
    if existing.user_id=p_user and existing.kind=p_kind and existing.cents=p_cents then return existing.status; end if;
    return 'conflict';
  end if;
  select * into limits from lotobet_neon.payment_sandbox_limits;
  if p_kind not in ('deposit','withdrawal') or p_cents not between limits.minimum and limits.maximum then return 'limits'; end if;
  if p_kind='withdrawal' and account.available<p_cents then return 'funds'; end if;
  insert into lotobet_neon.payment_sandbox_orders(id,user_id,kind,cents)
    values(p_id,p_user,p_kind,p_cents) on conflict do nothing;
  if not found then return 'conflict'; end if;
  if p_kind='withdrawal' then
    update lotobet_neon.payment_sandbox_accounts set available=available-p_cents,reserved=reserved+p_cents where user_id=p_user;
    insert into lotobet_neon.payment_sandbox_ledger values (p_id,'reserve',-p_cents,p_cents,now());
  end if;
  return 'pending';
end
$request$;

create or replace function lotobet_neon.lotobet_payment_sandbox_settle(
  p_id uuid,p_event text,p_status text,p_cents integer,p_currency text,p_actor uuid default null
) returns text language plpgsql set search_path=pg_catalog,lotobet_neon as $payment$
declare
  entry lotobet_neon.payment_sandbox_orders%rowtype;
  seen lotobet_neon.payment_sandbox_events%rowtype;
  usable bigint := 0;
  held bigint := 0;
begin
  if p_actor is not null and (not exists(select from lotobet_neon.users
    where id=p_actor and raw_app_meta_data->>'lotobet_role'='admin') or lotobet_neon.lotobet_account_blocked(p_actor)) then
    return 'blocked';
  end if;
  select * into entry from lotobet_neon.payment_sandbox_orders where id=p_id for update;
  if not found or p_currency <> 'AZN' or p_cents <> entry.cents or p_status not in ('approved','rejected') then return 'invalid'; end if;
  insert into lotobet_neon.payment_sandbox_events(event_id,order_id,status)
    values(p_event,p_id,p_status) on conflict do nothing;
  if not found then
    select * into seen from lotobet_neon.payment_sandbox_events where event_id=p_event;
    if seen.order_id=p_id and seen.status=p_status then return entry.status; end if;
    return 'conflict';
  end if;
  if entry.status <> 'pending' then return entry.status; end if;
  if entry.kind='withdrawal' then
    held := -entry.cents;
    if p_status='rejected' then usable := entry.cents; end if;
  elsif p_status='approved' then usable := entry.cents;
  end if;
  update lotobet_neon.payment_sandbox_accounts set available=available+usable,reserved=reserved+held where user_id=entry.user_id;
  update lotobet_neon.payment_sandbox_orders set status=p_status where id=p_id;
  insert into lotobet_neon.payment_sandbox_ledger values(p_id,'settle',usable,held,now());
  insert into lotobet_neon.audit(actor_id,target_id,action,data) values (p_actor,entry.user_id,'sandbox_payment_'||p_status,
    jsonb_build_object('order',p_id,'event',p_event,'cents',p_cents,'kind',entry.kind));
  return p_status;
end
$payment$;

create or replace function lotobet_neon.lotobet_admin_adjust_reason(
  p_actor uuid,p_target uuid,p_change integer,p_request uuid,p_reason text
) returns jsonb language plpgsql set search_path=pg_catalog,lotobet_neon as $reason$
declare report jsonb;
begin
  if char_length(trim(coalesce(p_reason,''))) not between 3 and 240 then
    return '{"ok":false,"error":"reason required"}';
  end if;
  report := lotobet_neon.lotobet_admin_mutate(p_actor,'adjust_virtual',p_target,p_change,null,null,p_request);
  if report->>'ok' = 'true' then
    update lotobet_neon.audit set data=data || jsonb_build_object('reason',trim(p_reason))
    where actor_id=p_actor and target_id=p_target and action='adjust_virtual'
      and data->>'request'=p_request::text and not (data ? 'reason');
  end if;
  return report;
end
$reason$;
