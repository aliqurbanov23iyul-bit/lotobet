import { HttpError, readJson, requireSameOrigin, response } from '../bigbang/http.js';
import { platformDatabase } from './database.js';

const accessCookie = '__Host-lotobet-access';
const attrs = '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=';
const validEmail = (value) => typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const validPassword = (value, minimum = 1) => typeof value === 'string' && value.length >= minimum && new TextEncoder().encode(value).length <= 72;

export function cookieToken(request) {
  const pair = request.headers.get('cookie')?.split(';').map(x => x.trim()).find(x => x.startsWith(accessCookie + '='));
  const value = pair?.slice(accessCookie.length + 1);
  return value && /^[A-Za-z0-9_.-]{10,3500}$/.test(value) ? value : null;
}

export async function requireUser(request, db = platformDatabase(), admin = false) {
  const token = cookieToken(request);
  if (!token) throw new HttpError(401, 'sign in required');
  const result = await db.auth('user', { token });
  if (!result.ok) throw new HttpError(result.status >= 500 ? 503 : 401, 'session unavailable');
  const user = result.data;
  if (!user?.id || !user.email_confirmed_at) throw new HttpError(401, 'verified account required');
  if (admin && user.app_metadata?.lotobet_role !== 'admin') throw new HttpError(403, 'administrator required');
  return user;
}

async function profile(user, db) {
  const wallet = await db.rpc('account_snapshot', { p_user: user.id });
  return {
    publicId: user.id.slice(0, 8).toUpperCase(),
    email: user.email,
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

export async function sessionPost(request) {
  requireSameOrigin(request);
  const { payload } = await readJson(request);
  if (payload.action === 'logout') {
    const token = cookieToken(request);
    if (token) await platformDatabase().auth('logout?scope=local', { method: 'POST', token }).catch(() => null);
    return response({ user: null }, 200, { 'Set-Cookie': accessCookie + '=' + attrs + '0' });
  }
  const db = platformDatabase();
  const email = payload.email?.trim?.();
  if (!validEmail(email)) throw new HttpError(400, 'invalid email');
  if (payload.action === 'register') {
    if (!validPassword(payload.password, 10) || !/^[a-zA-Z0-9_]{3,20}$/.test(payload.username ?? '') ||
      payload.acceptTerms !== true || payload.confirmAge18 !== true) throw new HttpError(400, 'invalid registration');
    const redirect = new URL('/login', request.url).href;
    const result = await db.auth('signup?redirect_to=' + encodeURIComponent(redirect), { method: 'POST', body: {
      email, password: payload.password, data: { username: payload.username },
    } });
    if (!result.ok) throw new HttpError(result.status === 429 ? 429 : 400, 'registration unavailable');
    return response({ pending: true }, 201);
  }
  if (payload.action !== 'login' || !validPassword(payload.password)) throw new HttpError(400, 'invalid login');
  const result = await db.auth('token?grant_type=password', { method: 'POST', body: { email, password: payload.password } });
  const token = result.data?.access_token;
  if (!result.ok || !token || !result.data.user?.email_confirmed_at) {
    throw new HttpError(result.status === 429 ? 429 : 401, 'invalid login');
  }
  const maxAge = Math.max(0, Math.min(Number(result.data.expires_in) || 3600, 3600));
  return response({ user: await profile(result.data.user, db) }, 200, {
    'Set-Cookie': accessCookie + '=' + token + attrs + maxAge,
  });
}

