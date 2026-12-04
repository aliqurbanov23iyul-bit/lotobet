create table if not exists lotobet_neon.original_demo_accounts (
  user_id uuid primary key references lotobet_neon.users(id),
  cents bigint not null default 10000 check (cents >= 0)
);

create table if not exists lotobet_neon.original_demo_rounds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references lotobet_neon.users(id),
  kind text not null check (kind in ('crash','plinko','mines','dino')),
  state jsonb not null,
  revision integer not null default 0,
  created_at timestamptz not null default now()
);
create unique index if not exists original_demo_active
  on lotobet_neon.original_demo_rounds (user_id, kind) where state->>'phase' <> 'done';
create index if not exists original_demo_history
  on lotobet_neon.original_demo_rounds (user_id,kind,created_at desc);

create table if not exists lotobet_neon.original_demo_ledger (
  round_id uuid not null references lotobet_neon.original_demo_rounds(id),
  movement text not null check (movement in ('bet','win')),
  cents integer not null check (cents > 0),
  recorded_at timestamptz not null default now(),
  primary key (round_id,movement)
);

create or replace function lotobet_neon.lotobet_original_demo_commit(
  p_user uuid,p_id uuid,p_revision integer,p_state jsonb
) returns jsonb language plpgsql set search_path = pg_catalog,lotobet_neon as $original$
declare
  entry lotobet_neon.original_demo_rounds%rowtype;
  amount integer;
  credit integer;
  balance bigint;
begin
  if lotobet_neon.lotobet_account_blocked(p_user) then return jsonb_build_object('error','blocked'); end if;
  select * into entry from lotobet_neon.original_demo_rounds where id=p_id and user_id=p_user for update;
  if not found or entry.revision <> p_revision or entry.state->>'phase' = 'done' then
    return jsonb_build_object('error','conflict');
  end if;
  insert into lotobet_neon.original_demo_accounts(user_id) values(p_user) on conflict do nothing;
  select cents into balance from lotobet_neon.original_demo_accounts where user_id=p_user for update;
  if entry.state->>'phase' = 'ready' then
    amount := (p_state->>'stake')::integer;
    if amount is null or amount not between 100 and 10000 then return jsonb_build_object('error','stake'); end if;
    if balance < amount then return jsonb_build_object('error','funds'); end if;
    insert into lotobet_neon.original_demo_ledger(round_id,movement,cents) values(p_id,'bet',amount);
    balance := balance - amount;
  end if;
  if p_state->>'phase' = 'done' then
    credit := (p_state->>'payout')::integer;
    if credit > 0 then
      insert into lotobet_neon.original_demo_ledger(round_id,movement,cents) values(p_id,'win',credit);
      balance := balance + credit;
    end if;
  end if;
  update lotobet_neon.original_demo_accounts set cents=balance where user_id=p_user;
  update lotobet_neon.original_demo_rounds set state=p_state, revision=revision+1 where id=p_id;
  return jsonb_build_object('cents',balance,'revision',p_revision+1);
end
$original$;
