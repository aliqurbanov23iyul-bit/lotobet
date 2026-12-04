begin;
create schema if not exists lotobet_rivo_test;
revoke all on schema lotobet_rivo_test from public, anon, authenticated;

create table if not exists lotobet_rivo_test.wallets (
  player_id text not null check (player_id ~ '^rivo-test-[A-Za-z0-9_.:@-]{1,54}$'),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  balance numeric(18,4) not null check (balance >= 0),
  primary key (player_id, currency)
);
create table if not exists lotobet_rivo_test.sessions (
  id text primary key,
  player_id text not null,
  currency text not null,
  game text not null,
  bet_expires_at timestamptz not null,
  foreign key (player_id, currency) references lotobet_rivo_test.wallets (player_id, currency)
);
create table if not exists lotobet_rivo_test.transactions (
  id text primary key,
  session_id text not null references lotobet_rivo_test.sessions (id),
  round_id text not null,
  action text not null check (action in ('bet', 'win', 'rollback')),
  amount numeric(18,4) not null check (amount >= 0),
  bet_id text,
  result jsonb not null,
  created_at timestamptz not null default now()
);
create unique index if not exists rivo_rollback_once
  on lotobet_rivo_test.transactions (bet_id) where action = 'rollback';
create table if not exists lotobet_rivo_test.nonces (
  id text primary key,
  expires_at timestamptz not null default (now() + interval '11 minutes')
);
create index if not exists rivo_nonce_expiry on lotobet_rivo_test.nonces (expires_at);

create or replace function public.lotobet_rivo_test_wallet(
  p_action text, p_transaction text, p_player text, p_session text, p_round text, p_game text,
  p_currency text, p_amount numeric, p_bet text, p_nonce text
) returns jsonb language plpgsql security definer
set search_path = pg_catalog, pg_temp set lock_timeout = '750ms' as $$
declare
  account_session lotobet_rivo_test.sessions%rowtype;
  prior lotobet_rivo_test.transactions%rowtype;
  current_balance numeric(18,4);
  next_balance numeric(18,4);
  answer jsonb;
begin
  if p_action is null or p_action not in ('bet', 'win', 'rollback') or p_amount is null or
    p_amount < 0 or p_amount >= 1000000000000 or scale(p_amount) > 4 or
    p_transaction is null or p_round is null or p_nonce is null or
    (p_action = 'rollback' and (p_bet is null or p_transaction <> 'rb_' || p_bet)) then
    return '{"ok":false,"error_code":"BAD_REQUEST"}';
  end if;

  select * into account_session from lotobet_rivo_test.sessions where id = p_session;
  if not found or account_session.player_id is distinct from p_player or
    account_session.currency is distinct from p_currency or account_session.game is distinct from p_game then
    return '{"ok":false,"error_code":"INVALID_TOKEN"}';
  end if;

  delete from lotobet_rivo_test.nonces where id in (
    select id from lotobet_rivo_test.nonces where expires_at < now() limit 100
  );
  insert into lotobet_rivo_test.nonces (id) values (p_nonce) on conflict do nothing;
  if not found then return '{"ok":false,"error_code":"NONCE_REUSED"}'; end if;

  perform pg_advisory_xact_lock(hashtextextended('rivocode:' || coalesce(p_bet, p_transaction), 0));
  select balance into current_balance from lotobet_rivo_test.wallets
    where player_id = p_player and currency = p_currency for update;
  if not found then return '{"ok":false,"error_code":"PLAYER_NOT_FOUND"}'; end if;

  select * into prior from lotobet_rivo_test.transactions where id = p_transaction;
  if found then
    if prior.session_id <> p_session or prior.round_id <> p_round or prior.action <> p_action or
      prior.amount <> p_amount or prior.bet_id is distinct from p_bet then
      return '{"ok":false,"error_code":"TRANSACTION_CONFLICT"}';
    end if;
    return prior.result;
  end if;

  next_balance := current_balance;
  if p_action = 'bet' then
    if account_session.bet_expires_at < now() then
      answer := '{"ok":false,"error_code":"INVALID_TOKEN"}';
    elsif exists (select 1 from lotobet_rivo_test.transactions where bet_id = p_transaction and action = 'rollback') then
      answer := '{"ok":false,"error_code":"INVALID_TOKEN"}';
    elsif current_balance < p_amount then
      answer := '{"ok":false,"error_code":"INSUFFICIENT_FUNDS"}';
    else
      next_balance := current_balance - p_amount;
    end if;
  elsif p_action = 'win' then
    next_balance := current_balance + p_amount;
  else
    select * into prior from lotobet_rivo_test.transactions where id = p_bet;
    if found then
      if prior.session_id <> p_session or prior.round_id <> p_round or prior.action <> 'bet' or prior.amount <> p_amount then
        return '{"ok":false,"error_code":"TRANSACTION_CONFLICT"}';
      end if;
      if (prior.result->>'ok')::boolean then next_balance := current_balance + prior.amount; end if;
    end if;
  end if;
  if answer is null then
    answer := jsonb_build_object('ok', true, 'balance', next_balance);
    update lotobet_rivo_test.wallets set balance = next_balance where player_id = p_player and currency = p_currency;
  end if;
  insert into lotobet_rivo_test.transactions (id, session_id, round_id, action, amount, bet_id, result)
    values (p_transaction, p_session, p_round, p_action, p_amount, p_bet, answer);
  return answer;
end;
$$;
revoke all on function public.lotobet_rivo_test_wallet(text,text,text,text,text,text,text,numeric,text,text)
  from public, anon, authenticated;
grant execute on function public.lotobet_rivo_test_wallet(text,text,text,text,text,text,text,numeric,text,text) to service_role;
notify pgrst, 'reload schema';
commit;
