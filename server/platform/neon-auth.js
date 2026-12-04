import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import { promisify } from 'node:util';
import { HttpError, response } from '../bigbang/http.js';

const derive = promisify(scrypt);
const scryptOptions = { N: 32768, r: 8, p: 2, maxmem: 48 * 1024 * 1024 };
const cookie = '__Host-lotobet-access';
const attrs = '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=';
const hash = value => createHash('sha256').update(value).digest('hex');
const validEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
const validPassword = (value, min) => typeof value === 'string' && value.length <= 72 &&
  [...value].length >= min && Buffer.byteLength(value) <= 72;

export async function passwordHash(value, salt = randomBytes(16).toString('hex')) {
  return salt + ':' + (await derive(value, salt, 32, scryptOptions)).toString('hex');
}

export async function validHash(value, stored) {
  const fallback = '0'.repeat(32) + ':' + '0'.repeat(64);
  const [salt, digest] = (stored ?? fallback).split(':');
  const computed = await derive(value, salt, 32, scryptOptions);
  return timingSafeEqual(computed, Buffer.from(digest, 'hex')) && Boolean(stored);
}

export async function neonUser(db, token) {
  const [row] = await db.query(`select u.id, u.email, u.username, u.raw_app_meta_data
    from lotobet_neon.users u join lotobet_neon.sessions s on s.user_id = u.id
    where s.token_hash = $1 and s.expires_at > now()`, [hash(token)]);
  return row ? userShape(row) : null;
}

function userShape(row) {
  return { id: row.id, email: row.email ?? '', user_metadata: { username: row.username }, app_metadata: row.raw_app_meta_data };
}

async function rateLimit(db, request, action, subject) {
  const source = request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ?? '';
  const keyByIp = isIP(source) ? 'ip:' + source : 'ip:unknown';
  const rows = await db.query(`with expired as (
    delete from lotobet_neon.rate_limits where id in (
      select id from lotobet_neon.rate_limits where ends_at < now() and id not in ($1,$2) limit 100
    )
  ) insert into lotobet_neon.rate_limits (id,attempts,ends_at)
    values ($1,1,now()+interval '10 minutes'), ($2,1,now()+interval '10 minutes')
    on conflict (id) do update set attempts = case when lotobet_neon.rate_limits.ends_at <= now() then 1
      else lotobet_neon.rate_limits.attempts + 1 end,
      ends_at = case when lotobet_neon.rate_limits.ends_at <= now() then excluded.ends_at else lotobet_neon.rate_limits.ends_at end
    returning id,attempts`, [hash(action + ':subject:' + subject), hash(action + ':' + keyByIp)]);
  const key = hash(action + ':subject:' + subject);
  if (rows.some(row => row.attempts > (row.id === key ? 8 : 50))) throw new HttpError(429, 'try again later');
}

export async function provisionNeonAdmin(db, env = process.env) {
  const blocked = reason => {
    console.info('lotobet_admin_bootstrap_blocked', reason);
    return false;
  };
  const email = env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!email || !validEmail(email)) return blocked('invalid_admin_email');
  const [existing] = await db.query("select id, email, raw_app_meta_data from lotobet_neon.users where lower(username) = 'admin'");
  if (existing) {
    if (existing.raw_app_meta_data?.lotobet_role !== 'admin') return blocked('username_unavailable');
    if (existing.email === email) return true;
    if (existing.email !== null) return blocked('admin_email_mismatch');
    const bound = await db.query(`with updated as (
      update lotobet_neon.users set email = $2
      where id = $1 and email is null and not exists (select from lotobet_neon.users where email = $2)
      returning id
    ) insert into lotobet_neon.audit (actor_id,target_id,action)
        select id,id,'admin_email_bound' from updated returning id`, [existing.id, email]);
    return bound.length === 1 || blocked('admin_email_unavailable');
  }
  if (!validPassword(env.ADMIN_INITIAL_PASSWORD, 14)) return blocked('invalid_initial_password');
  const password = await passwordHash(env.ADMIN_INITIAL_PASSWORD);
  const created = await db.query(`with created as (
    insert into lotobet_neon.users (username, email, password_hash, raw_app_meta_data)
    values ('admin', $1, $2, '{"lotobet_role":"admin","lotobet_password_change_required":true}')
    on conflict do nothing returning id
  ) insert into lotobet_neon.audit (actor_id,target_id,action)
      select id,id,'admin_provisioned' from created returning id`, [email, password]);
  return created.length === 1 || blocked('admin_identity_unavailable');
}

export async function neonSessionPost(request, payload, db, { cookieToken, profile }) {
  const action = payload.action;
  if (action === 'recover' || action === 'reset') throw new HttpError(503, 'email recovery not configured');
  if (action === 'logout') {
    const token = cookieToken(request);
    if (token) await db.query('delete from lotobet_neon.sessions where token_hash = $1', [hash(token)]);
    return response({ user: null }, 200, { 'Set-Cookie': cookie + '=' + attrs + '0' });
  }
  if (action === 'change-initial') {
    const token = cookieToken(request);
    const user = token && await neonUser(db, token);
    if (user?.app_metadata?.lotobet_role !== 'admin' || user.app_metadata.lotobet_password_change_required !== true) {
      throw new HttpError(403, 'administrator required');
    }
    await rateLimit(db, request, action, user.id);
    if (!validPassword(payload.password, 14)) throw new HttpError(422, 'invalid password');
    const [account] = await db.query('select password_hash from lotobet_neon.users where id = $1', [user.id]);
    if (await validHash(payload.password, account.password_hash)) throw new HttpError(422, 'password unchanged');
    const changed = await db.query(`with updated as (
      update lotobet_neon.users set password_hash = $2, raw_app_meta_data = raw_app_meta_data - 'lotobet_password_change_required'
      where id = $1 and raw_app_meta_data->>'lotobet_password_change_required' = 'true' returning id
    ), revoked as (
      delete from lotobet_neon.sessions s using updated u where s.user_id = u.id
    ) insert into lotobet_neon.audit (actor_id,target_id,action)
        select id,id,'admin_initial_password_changed' from updated returning id`, [user.id, await passwordHash(payload.password)]);
    if (!changed.length) throw new HttpError(409, 'password already changed');
    return response({ reset: true }, 200, { 'Set-Cookie': cookie + '=' + attrs + '0' });
  }

  const identifier = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (action === 'register') {
    if (!validEmail(identifier) || !validPassword(payload.password, 10) ||
      identifier === process.env.ADMIN_EMAIL?.trim().toLowerCase() ||
      typeof payload.username !== 'string' || !/^[A-Za-z0-9_]{3,20}$/.test(payload.username) ||
      payload.username.toLowerCase() === 'admin' || payload.acceptTerms !== true || payload.confirmAge18 !== true) {
      throw new HttpError(400, 'invalid registration');
    }
    await rateLimit(db, request, action, identifier);
    const created = await db.query(`insert into lotobet_neon.users (email,username,password_hash)
      values ($1,$2,$3) on conflict do nothing returning id`, [identifier, payload.username, await passwordHash(payload.password)]);
    if (!created.length) throw new HttpError(409, 'registration unavailable');
    return response({ registered: true }, 201);
  }
  const adminLogin = payload.admin === true;
  if (action !== 'login' || !(adminLogin ? identifier === 'admin' : validEmail(identifier)) || !validPassword(payload.password, 1)) {
    throw new HttpError(400, 'invalid login');
  }
  await rateLimit(db, request, action, identifier);
  if (adminLogin) {
    const provisioned = await provisionNeonAdmin(db);
    console.info('lotobet_admin_bootstrap', provisioned ? 'ready' : 'not_ready');
  }
  const [row] = await db.query(`select id,email,username,password_hash,raw_app_meta_data
    from lotobet_neon.users where (${adminLogin ? 'lower(username)' : 'email'}) = $1`, [identifier]);
  if (!await validHash(payload.password, row?.password_hash)) throw new HttpError(401, 'invalid login');
  if (adminLogin !== (row.raw_app_meta_data?.lotobet_role === 'admin')) throw new HttpError(403, 'account access denied');
  if (await db.rpc('account_blocked', { p_user: row.id })) throw new HttpError(403, 'account blocked');
  const pending = row.raw_app_meta_data?.lotobet_password_change_required === true;
  const token = randomBytes(32).toString('base64url');
  const maxAge = pending ? 600 : 3600;
  await db.query(`with stale as (
    delete from lotobet_neon.sessions where token_hash in (
      select token_hash from lotobet_neon.sessions where expires_at < now() limit 100
    )
  ) insert into lotobet_neon.sessions (token_hash,user_id,expires_at)
      values ($1,$2,now()+$3::int * interval '1 second')`, [hash(token), row.id, maxAge]);
  if (adminLogin) await db.query(`insert into lotobet_neon.audit (actor_id,target_id,action) values ($1,$1,'admin_login')`, [row.id]);
  const result = pending ? { passwordChangeRequired: true } : { user: await profile(userShape(row), db) };
  return response(result, 200, { 'Set-Cookie': cookie + '=' + token + attrs + maxAge });
}
