import { createHash, randomBytes } from 'node:crypto';
import { HttpError, readJson, requireSameOrigin, response } from '../bigbang/http.js';
import { platformDatabase } from './database.js';
import { neonSessionPost } from './neon-auth.js';

const accessCookie = '__Host-lotobet-access';
const recoveryCookie = '__Host-lotobet-recovery';
const attrs = '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=';
const validEmail = (value) => typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const validPassword = (value, minimum = 1) => typeof value === 'string' && value.length <= 72 &&
  [...value].length >= minimum && new TextEncoder().encode(value).length <= 72;

function cookieValue(request, name) {
  return request.headers.get('cookie')?.split(';').map(x => x.trim())
    .find(x => x.startsWith(name + '='))?.slice(name.length + 1);
}

export function cookieToken(request) {
  const value = cookieValue(request, accessCookie);
  return value && /^[A-Za-z0-9_.-]{10,3500}$/.test(value) ? value : null;
}

export async function requireUser(request, db = platformDatabase(), admin = false) {
  const token = cookieToken(request);
  if (!token) throw new HttpError(401, 'sign in required');
  const result = await db.auth('user', { token });
  if (!result.ok) throw new HttpError(result.status >= 500 ? 503 : 401, 'session unavailable');
  const user = result.data;
  if (!user?.id || (db.kind !== 'neon' && !user.email_confirmed_at)) throw new HttpError(401, 'verified account required');
  if (admin && user.app_metadata?.lotobet_role !== 'admin') throw new HttpError(403, 'administrator required');
  if (user.app_metadata?.lotobet_password_change_required === true) throw new HttpError(428, 'initial password change required');
  if (db.kind === 'neon' && !admin && user.app_metadata?.lotobet_role !== 'admin' && (await db.rpc('account_blocked', { p_user: user.id })) === true) {
    throw new HttpError(403, 'account blocked');
  }
  return user;
}

async function profile(user, db) {
  const wallet = await db.rpc('account_snapshot', { p_user: user.id });
  return {
    publicId: user.id.slice(0, 8).toUpperCase(),
    email: user.email,
    emailVerified: Boolean(user.email_confirmed_at),
    username: typeof user.user_metadata?.username === 'string' ? user.user_metadata.username.slice(0, 30) : user.email.split('@')[0],
    role: user.app_metadata?.lotobet_role === 'admin' ? 'admin' : 'player',
    virtualBalance: wallet.virtual_cents / 100,
    bonusBalance: wallet.bonus_cents / 100,
    freeSpins: wallet.free_spins,
    wheelEligible: wallet.wheel_eligible === true,
    wheelHistory: wallet.wheel_history ?? [],
  };
}

export async function sessionGet(request) {
  return response({ user: await profile(await requireUser(request), platformDatabase()) });
}

function checkRate(result) {
  if (result.status === 429) throw new HttpError(429, 'try again later');
  if (result.status >= 500) throw new HttpError(503, 'account service unavailable');
}

async function resetPassword(request, payload, db) {
  const verifier = cookieValue(request, recoveryCookie);
  if (!/^[A-Za-z0-9_-]{43}$/.test(verifier ?? '') || typeof payload.code !== 'string' ||
    !/^[A-Za-z0-9_-]{20,128}$/.test(payload.code)) throw new HttpError(400, 'invalid recovery link');
  if (!validPassword(payload.password, 10)) throw new HttpError(422, 'invalid password');
  const exchange = await db.auth('token?grant_type=pkce', { method: 'POST', body: {
    auth_code: payload.code, code_verifier: verifier,
  } });
  checkRate(exchange);
  const token = exchange.data?.access_token;
  if (!exchange.ok || typeof token !== 'string' || !token) throw new HttpError(400, 'invalid recovery link');
  const update = await db.auth('user', { method: 'PUT', token, body: { password: payload.password } });
  const account = update.data;
  if (update.ok && account?.app_metadata?.lotobet_role === 'admin' && account.app_metadata.lotobet_password_change_required === true) {
    if (!/^[0-9a-f-]{36}$/i.test(account.id ?? '')) throw new HttpError(503, 'account service unavailable');
    const cleared = await db.authAdmin('users/' + account.id, { method: 'PUT', body: {
      app_metadata: { ...account.app_metadata, lotobet_password_change_required: false },
    } });
    if (!cleared.ok) throw new HttpError(503, 'account service unavailable');
  }
  await db.auth(update.ok ? 'logout?scope=global' : 'logout?scope=local', { method: 'POST', token }).catch(() => null);
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  headers.append('Set-Cookie', recoveryCookie + '=' + attrs + '0');
  if (update.ok) headers.append('Set-Cookie', accessCookie + '=' + attrs + '0');
  return Response.json(update.ok ? { reset: true } : { error: 'password update failed' },
    { status: update.ok ? 200 : update.status === 429 ? 429 : update.status >= 500 ? 503 : 422, headers });
}

export async function sessionPost(request, database = platformDatabase) {
  requireSameOrigin(request);
  const { payload } = await readJson(request);
  const db = database();
  if (db.kind === 'neon') return neonSessionPost(request, payload, db, { cookieToken, profile });
  if (payload.action === 'logout') {
    const token = cookieToken(request);
    if (token) await db.auth('logout?scope=local', { method: 'POST', token }).catch(() => null);
    return response({ user: null }, 200, { 'Set-Cookie': accessCookie + '=' + attrs + '0' });
  }
  if (payload.action === 'reset') return resetPassword(request, payload, db);
  const suppliedIdentifier = payload.action === 'login' && payload.admin === true ? payload.username ?? payload.email : payload.email;
  const identifier = typeof suppliedIdentifier === 'string' ? suppliedIdentifier.trim() : '';
  const email = (payload.admin === true || payload.action === 'recover') && identifier.toLowerCase() === 'admin'
    ? process.env.ADMIN_EMAIL ?? '' : identifier;
  if (!validEmail(email)) throw new HttpError(400, 'invalid email');
  if (payload.action === 'recover') {
    const verifier = randomBytes(32).toString('base64url');
    const redirect = new URL('/reset-password', request.url).href;
    const result = await db.auth('recover?redirect_to=' + encodeURIComponent(redirect), { method: 'POST', body: {
      email, code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 's256',
    } });
    checkRate(result);
    if (!result.ok) throw new HttpError(400, 'recovery unavailable');
    return response({ pending: true }, 202, { 'Set-Cookie': recoveryCookie + '=' + verifier + attrs + '3600' });
  }
  if (payload.action === 'register') {
    if (!validPassword(payload.password, 10) || typeof payload.username !== 'string' ||
      !/^[a-zA-Z0-9_]{3,20}$/.test(payload.username) || payload.acceptTerms !== true || payload.confirmAge18 !== true) {
      throw new HttpError(400, 'invalid registration');
    }
    const redirect = new URL('/verify-email', request.url).href;
    const result = await db.auth('signup?redirect_to=' + encodeURIComponent(redirect), { method: 'POST', body: {
      email, password: payload.password, data: { username: payload.username },
    } });
    checkRate(result);
    if (!result.ok) throw new HttpError(400, 'registration unavailable');
    return response({ pending: true }, 201);
  }
  if (payload.action !== 'login' || !validPassword(payload.password)) throw new HttpError(400, 'invalid login');
  const result = await db.auth('token?grant_type=password', { method: 'POST', body: { email, password: payload.password } });
  checkRate(result);
  const token = result.data?.access_token;
  if (!result.ok || !token || !result.data.user?.email_confirmed_at) {
    throw new HttpError(401, 'invalid login');
  }
  if (payload.admin === true && result.data.user.app_metadata?.lotobet_role !== 'admin') {
    await db.auth('logout?scope=local', { method: 'POST', token }).catch(() => null);
    throw new HttpError(403, 'administrator required');
  }
  if (result.data.user.app_metadata?.lotobet_password_change_required === true) {
    await db.auth('logout?scope=local', { method: 'POST', token }).catch(() => null);
    throw new HttpError(428, 'initial password change required');
  }
  const maxAge = Math.max(0, Math.min(Number(result.data.expires_in) || 3600, 3600));
  return response({ user: await profile(result.data.user, db) }, 200, {
    'Set-Cookie': accessCookie + '=' + token + attrs + maxAge,
  });
}

