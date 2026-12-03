begin;

create schema if not exists lotobet_sandbox;
revoke all on schema lotobet_sandbox from public;

create table if not exists lotobet_sandbox.players (
  username text primary key check (username ~ '^lb_[a-f0-9]{32}$'),
  currency text not null check (currency ~ '^[A-Z]{3,8}$'),
  balance_cents bigint not null default 10000000 check (balance_cents between 0 and 9007199254740991)
);

create table if not exists lotobet_sandbox.movements (
  transaction_id text primary key,
  username text not null references lotobet_sandbox.players,
  round_id text not null,
  type text not null check (type in ('round', 'bet', 'win', 'refund')),
  round_end boolean not null,
  currency text not null,
  amount_cents bigint not null,
  bet_cents bigint,
  win_cents bigint,
  balance_cents bigint not null,
  game text not null,
  game_id bigint,
  provider text not null,
  created_at timestamptz not null default now()
);
create index if not exists lotobet_movements_player_time
  on lotobet_sandbox.movements (username, created_at desc, transaction_id);
create index if not exists lotobet_movements_round
  on lotobet_sandbox.movements (username, provider, round_id);

create table if not exists lotobet_sandbox.rounds (
  username text not null references lotobet_sandbox.players,
  provider text not null,
  round_id text not null,
  closed_at timestamptz not null default now(),
  primary key (username, provider, round_id)
);

create table if not exists lotobet_sandbox.nonces (
  nonce text primary key,
  expires_at timestamptz not null
);
create index if not exists lotobet_nonces_expiry on lotobet_sandbox.nonces (expires_at);

create table if not exists lotobet_sandbox.webhook_events (
  event_id text primary key,
  event jsonb not null,
  received_at timestamptz not null default now()
);

create or replace function public.lotobet_bigbang_claim_nonce(p_nonce text, p_expires timestamptz)
returns boolean language plpgsql security definer set search_path = pg_catalog as $$
begin
  delete from lotobet_sandbox.nonces where expires_at <= now();
  insert into lotobet_sandbox.nonces (nonce, expires_at) values (p_nonce, p_expires)
    on conflict do nothing;
  return found;
end;
$$;

create or replace function public.lotobet_bigbang_lookup_player(p_player text)
returns jsonb language sql stable security definer set search_path = pg_catalog as $$
  select to_jsonb(player) from lotobet_sandbox.players as player where username = p_player;
$$;

create or replace function public.lotobet_bigbang_create_player(p_player text, p_currency text)
returns jsonb language plpgsql security definer set search_path = pg_catalog as $$
begin
  insert into lotobet_sandbox.players (username, currency) values (p_player, p_currency)
    on conflict do nothing;
  return public.lotobet_bigbang_lookup_player(p_player);
end;
$$;

create or replace function public.lotobet_bigbang_apply_movement(movement jsonb)
returns jsonb language plpgsql security definer set search_path = pg_catalog as $$
declare
  player lotobet_sandbox.players%rowtype;
  existing lotobet_sandbox.movements%rowtype;
  tx_id text := movement->>'transaction_id';
  movement_round text := movement->>'round_id';
  movement_provider text := movement->>'provider';
  movement_type text := movement->>'type';
  amount bigint := (movement->>'amount_cents')::bigint;
  closing boolean := (movement->>'round_end')::boolean;
  next_balance bigint;
begin
  perform pg_advisory_xact_lock(hashtextextended('lotobet:bigbang:' || tx_id, 0));
  select * into player from lotobet_sandbox.players
    where username = movement->>'username' for update;
  if not found or coalesce(movement->>'currency', player.currency) <> player.currency then
    return jsonb_build_object('status', 'unknown_user');
  end if;

  select * into existing from lotobet_sandbox.movements where transaction_id = tx_id;
  if found then
    if (existing.username, existing.amount_cents, existing.round_id, existing.type, existing.round_end, existing.game, existing.provider)
       is distinct from (player.username, amount, movement_round, movement_type, closing, movement->>'game', movement_provider) then
      return jsonb_build_object('status', 'conflict');
    end if;
    return jsonb_build_object('status', 'ok', 'duplicate', true, 'balance_cents', existing.balance_cents);
  end if;

  next_balance := player.balance_cents + amount;
  if next_balance < 0 then return jsonb_build_object('status', 'insufficient'); end if;
  update lotobet_sandbox.players set balance_cents = next_balance where username = player.username;
  insert into lotobet_sandbox.movements (
    transaction_id, username, round_id, type, round_end, currency, amount_cents, bet_cents, win_cents,
    balance_cents, game, game_id, provider
  ) values (
    tx_id, player.username, movement_round, movement_type, closing, player.currency, amount,
    (movement->>'bet_cents')::bigint, (movement->>'win_cents')::bigint,
    next_balance, movement->>'game', (movement->>'game_id')::bigint, movement_provider
  );

  if closing then
    insert into lotobet_sandbox.rounds (username, provider, round_id)
      values (player.username, movement_provider, movement_round) on conflict do nothing;
  end if;
  return jsonb_build_object('status', 'ok', 'balance_cents', next_balance);
end;
$$;

create or replace function public.lotobet_bigbang_history(p_player text)
returns jsonb language sql stable security definer set search_path = pg_catalog as $$
  select jsonb_build_object('balance_cents', player.balance_cents, 'currency', player.currency,
    'movements', coalesce((
      select jsonb_agg(to_jsonb(entry) order by entry.created_at desc, entry.transaction_id)
      from (
        select transaction_id, type, game, provider, amount_cents, bet_cents, win_cents, balance_cents, created_at
        from lotobet_sandbox.movements where username = p_player
        order by created_at desc, transaction_id limit 20
      ) entry
    ), '[]'::jsonb)) from lotobet_sandbox.players player where username = p_player;
$$;

create or replace function public.lotobet_bigbang_event(p_id text, p_payload jsonb)
returns boolean language plpgsql security definer set search_path = pg_catalog as $$
begin
  insert into lotobet_sandbox.webhook_events (event_id, event) values (p_id, p_payload) on conflict do nothing;
  return found;
end;
$$;

revoke all on function
  public.lotobet_bigbang_claim_nonce(text, timestamptz),
  public.lotobet_bigbang_lookup_player(text),
  public.lotobet_bigbang_create_player(text, text),
  public.lotobet_bigbang_apply_movement(jsonb),
  public.lotobet_bigbang_history(text),
  public.lotobet_bigbang_event(text, jsonb)
  from public, anon, authenticated;

grant execute on function
  public.lotobet_bigbang_claim_nonce(text, timestamptz),
  public.lotobet_bigbang_lookup_player(text),
  public.lotobet_bigbang_create_player(text, text),
  public.lotobet_bigbang_apply_movement(jsonb),
  public.lotobet_bigbang_history(text),
  public.lotobet_bigbang_event(text, jsonb)
  to service_role;

notify pgrst, 'reload schema';
commit;
