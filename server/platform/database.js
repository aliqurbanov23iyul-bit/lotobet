import { HttpError } from '../bigbang/http.js';
import { neonDatabase, neonUrl } from './neon.js';
import { neonUser } from './neon-auth.js';

export function platformDatabase(env = process.env) {
  const neonConnection = neonUrl(env);
  if (neonConnection) {
    const db = neonDatabase(neonConnection);
    return { ...db, auth: async (path, { token } = {}) => {
      if (path !== 'user' || !token) return { ok: false, status: 401 };
      const user = await neonUser(db, token);
      return { ok: Boolean(user), status: user ? 200 : 401, data: user };
    } };
  }
  const base = env.LOTOBET_SUPABASE_URL;
  const anonKey = env.LOTOBET_SUPABASE_ANON_KEY;
  const serviceKey = env.LOTOBET_SUPABASE_SERVICE_ROLE_KEY;
  let origin;
  try {
    const url = new URL(base);
    if (url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash && url.pathname === '/') origin = url.origin;
  } catch { /* No configured database. */ }
  if (!origin || !anonKey || !serviceKey) throw new HttpError(503, 'account service not configured');

  async function call(path, { method = 'GET', body, token, service = false, timeout = 6000 } = {}) {
    const key = service ? serviceKey : anonKey;
    const upstream = await fetch(origin + path, {
      method,
      headers: { apikey: key, Authorization: 'Bearer ' + (token ?? key),
        ...(body ? { 'Content-Type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
      redirect: 'error',
      signal: AbortSignal.timeout(timeout),
    }).catch(() => null);
    if (!upstream) throw new HttpError(503, 'account service unavailable');
    const data = upstream.status === 204 ? null : await upstream.json().catch(() => null);
    return { ok: upstream.ok, status: upstream.status, data };
  }

  return {
    auth: (path, options) => call('/auth/v1/' + path, options),
    authAdmin: (path, options) => call('/auth/v1/admin/' + path, { ...options, service: true }),
    async rpc(name, body = {}, timeout) {
      const result = await call('/rest/v1/rpc/lotobet_' + name, { method: 'POST', body, service: true, timeout });
      if (!result.ok) throw new HttpError(503, 'database unavailable');
      return result.data;
    },
  };
}

export function platformConfigured(env = process.env) {
  return Boolean(neonUrl(env) || (env.LOTOBET_SUPABASE_URL && env.LOTOBET_SUPABASE_ANON_KEY && env.LOTOBET_SUPABASE_SERVICE_ROLE_KEY));
}

