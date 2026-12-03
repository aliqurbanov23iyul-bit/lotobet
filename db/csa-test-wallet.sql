begin;

create schema if not exists lotobet_csa_test;
revoke all on schema lotobet_csa_test from public, anon, authenticated;

create table if not exists lotobet_csa_test.wallets (
  player text not null check (player ~ '^[A-Za-z0-9_.@-]{1,64}$'),
  currency text not null check (currency ~ '^[A-Z]{3,8}$'),
  balance bigint not null check (balance between 0 and 9007199254740991),
  primary key (player, currency)
);

create table if not exists lotobet_csa_test.movements (
  transaction_id text primary key,
  player text not null,
  currency text not null,
  operation text not null check (operation in ('debit', 'credit')),
  amount bigint not null check (amount between 0 and 9007199254740991),
  rollback boolean not null,
  reason text,
  game text,
  round text,
  balance_after bigint not null check (balance_after between 0 and 9007199254740991),
  received_at timestamptz not null default now(),
  foreign key (player, currency) references lotobet_csa_test.wallets (player, currency)
);
create index if not exists csa_test_movements_wallet_idx on lotobet_csa_test.movements (player, currency, received_at);

create or replace function public.lotobet_csa_test_wallet(
  p_type text, p_player text, p_currency text, p_transaction text default null,
  p_amount bigint default null, p_rollback boolean default false, p_reason text default null,
  p_game text default null, p_round text default null
) returns jsonb language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare
  current_balance bigint;
  next_balance bigint;
  prior lotobet_csa_test.movements%rowtype;
begin
  if p_type is null or p_type not in ('balance', 'debit', 'credit') then return '{"status":"ERROR"}'; end if;
  if p_type <> 'balance' then
    if p_transaction is null or length(p_transaction) not between 1 and 128 or p_amount is null
      or p_amount not between 0 and 9007199254740991 or p_rollback is null then return '{"status":"ERROR"}'; end if;
    perform pg_advisory_xact_lock(hashtextextended('lotobet-csa-test:' || p_transaction, 0));
  end if;

  select balance into current_balance from lotobet_csa_test.wallets
    where player = p_player and currency = p_currency for update;
  if not found then return '{"status":"ERROR"}'; end if;
  if p_type = 'balance' then return jsonb_build_object('status', 'OK', 'balance', current_balance); end if;

  select * into prior from lotobet_csa_test.movements where transaction_id = p_transaction;
  if found then
    if prior.player <> p_player or prior.currency <> p_currency or prior.operation <> p_type
      or prior.amount <> p_amount or prior.rollback <> p_rollback then return '{"status":"ERROR"}'; end if;
    return jsonb_build_object('status', 'OK', 'balance', current_balance);
  end if;

  if p_type = 'debit' and p_amount > current_balance then
    return jsonb_build_object('status', 'INSUFFICIENT_FUNDS', 'balance', current_balance);
  end if;
  next_balance := current_balance + case when p_type = 'credit' then p_amount else -p_amount end;
  if next_balance > 9007199254740991 then return '{"status":"ERROR"}'; end if;

  update lotobet_csa_test.wallets set balance = next_balance where player = p_player and currency = p_currency;
  insert into lotobet_csa_test.movements
      (transaction_id, player, currency, operation, amount, rollback, reason, game, round, balance_after)
    values (p_transaction, p_player, p_currency, p_type, p_amount, p_rollback, p_reason, p_game, p_round, next_balance);
  return jsonb_build_object('status', 'OK', 'balance', next_balance);
end;
$$;

revoke all on function public.lotobet_csa_test_wallet(text,text,text,text,bigint,boolean,text,text,text)
  from public, anon, authenticated;
grant execute on function public.lotobet_csa_test_wallet(text,text,text,text,bigint,boolean,text,text,text) to service_role;
notify pgrst, 'reload schema';
commit;
