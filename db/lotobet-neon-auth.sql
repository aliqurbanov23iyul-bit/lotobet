create schema if not exists lotobet_neon;
revoke all on schema lotobet_neon from public;

create table if not exists lotobet_neon.users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  username text not null,
  password_hash text not null,
  raw_app_meta_data jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create unique index if not exists lotobet_neon_unique_username on lotobet_neon.users (lower(username));
create table if not exists lotobet_neon.sessions (
  token_hash text primary key,
  user_id uuid not null references lotobet_neon.users(id) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists lotobet_neon_sessions_user on lotobet_neon.sessions(user_id);
create index if not exists lotobet_neon_sessions_expiry on lotobet_neon.sessions(expires_at);
create table if not exists lotobet_neon.rate_limits (
  id text primary key,
  attempts integer not null,
  ends_at timestamptz not null
);
create index if not exists lotobet_neon_limits_expiry on lotobet_neon.rate_limits(ends_at);
create table if not exists lotobet_neon.blocked (
  user_id uuid primary key references lotobet_neon.users(id),
  blocked_at timestamptz not null default now()
);
create table if not exists lotobet_neon.audit (
  id bigint generated always as identity primary key,
  actor_id uuid references lotobet_neon.users(id),
  target_id uuid references lotobet_neon.users(id),
  action text not null,
  data jsonb not null default '{}',
  created_at timestamptz not null default now()
);
