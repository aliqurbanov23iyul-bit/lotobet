import { readFileSync } from 'node:fs';
import { neon } from '@neondatabase/serverless';
import { HttpError } from '../bigbang/http.js';

const readAuth = () => readFileSync(new URL('../../db/lotobet-neon-auth.sql', import.meta.url), 'utf8');
const readPlatform = () => readFileSync(new URL('../../db/lotobet-platform.sql', import.meta.url), 'utf8');
const readRivo = () => readFileSync(new URL('../../db/rivocode-test-wallet.sql', import.meta.url), 'utf8');
const readAdmin = () => readFileSync(new URL('../../db/lotobet-neon-admin.sql', import.meta.url), 'utf8');
const readOriginals = () => readFileSync(new URL('../../db/lotobet-originals-demo.sql', import.meta.url), 'utf8');
const readPayments = () => readFileSync(new URL('../../db/lotobet-payment-sandbox.sql', import.meta.url), 'utf8');

export function neonUrl(env = process.env) {
  const found = env.DATABASE_URL ?? env.DATABASE_POSTGRES_URL;
  try {
    const url = new URL(found);
    if (['postgres:', 'postgresql:'].includes(url.protocol) && url.hostname.endsWith('.neon.tech') &&
      url.username && url.password && url.pathname.length > 1) return found;
  } catch { /* Neon is not configured. */ }
}

function portableMigration(source) {
  return source.replace(/^\s*(?:begin|commit);\s*$/gmi, '')
    .replace(/^(?:revoke all on (?:function|schema)|grant execute on function|notify pgrst)[^;]+;/gmi, '')
    .replace(/\bauth\.users\b/g, 'lotobet_neon.users')
    .replace(/\blotobet_platform\b/g, 'lotobet_neon')
    .replace(/\bpublic\.lotobet_/g, 'lotobet_neon.lotobet_');
}

let initialized;
export function migrationQuery() {
  const ddl = [readAuth(), portableMigration(readPlatform()), portableMigration(readRivo()), readAdmin()].join('\n');
  return `do $lotobet_migration$
    begin
      perform pg_advisory_xact_lock(hashtext('lotobet-neon-schema'));
      create schema if not exists lotobet_neon;
      create table if not exists lotobet_neon.migrations (version integer primary key);
      if not exists (select from lotobet_neon.migrations where version = 1) then
        execute $migration_sql$${ddl}$migration_sql$;
        insert into lotobet_neon.migrations values (1);
      end if;
      if not exists (select from lotobet_neon.migrations where version = 2) then
        execute $originals_sql$${readOriginals()}$originals_sql$;
        insert into lotobet_neon.migrations values (2);
      end if;
      if not exists (select from lotobet_neon.migrations where version = 3) then
        execute $payments_sql$${readPayments()}$payments_sql$;
        insert into lotobet_neon.migrations values (3);
      end if;
    end
  $lotobet_migration$`;
}

export function neonDatabase(connection = neonUrl()) {
  if (!connection) throw new HttpError(503, 'Neon is not configured');
  const sql = neon(connection);
  function ensureReady() {
    if (!initialized) {
      initialized = Promise.resolve().then(() => sql.query(migrationQuery())).catch(() => {
        initialized = undefined;
        throw new HttpError(503, 'Neon schema unavailable');
      });
    }
    return initialized;
  }

  async function query(statement, params = [], timeout = 6000) {
    try {
      await ensureReady();
      return await sql.query(statement, params, { fetchOptions: { signal: AbortSignal.timeout(timeout) } });
    } catch {
      throw new HttpError(503, 'Neon query unavailable');
    }
  }

  return { kind: 'neon', query, ensureReady,
    async rpc(name, args = {}, timeout) {
      if (!/^[a-z_]+$/.test(name) || Object.keys(args).some(key => !/^p_[a-z_]+$/.test(key))) {
        throw new HttpError(400, 'invalid database method');
      }
      const bindings = Object.keys(args).map((key, index) => key + ' => $' + (index + 1)).join(', ');
      const [row] = await query('select lotobet_neon.lotobet_' + name + '(' + bindings + ') as result', Object.values(args), timeout);
      return row?.result;
    },
  };
}
