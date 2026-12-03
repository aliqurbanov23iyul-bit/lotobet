import { createHmac } from 'node:crypto';
import { HttpError } from '../bigbang/http.js';

export const officialApi = 'https://api.casinosoftwareaggregator.com/v1';

export function credentials(env = process.env) {
  const { CSA_KEY_ID: id, CSA_KEY_SECRET: secret, CSA_API_BASE_URL: base } = env;
  if (!id || !secret || (base !== officialApi && base !== officialApi + '/')) {
    throw new HttpError(503, 'CSA credentials unavailable');
  }
  return { id, secret, base: officialApi };
}

export function signedRequest(config, method, endpoint, payload, now = Date.now()) {
  const url = new URL(config.base + endpoint);
  const body = payload === undefined ? '' : JSON.stringify(payload);
  const timestamp = String(Math.floor(now / 1000));
  const signature = createHmac('sha256', config.secret)
    .update([timestamp, method, url.pathname + url.search, body].join('\n'))
    .digest('hex');
  return [url, {
    method, redirect: 'error', signal: AbortSignal.timeout(10000),
    headers: { 'Content-Type': 'application/json', 'X-Key-Id': config.id, 'X-Timestamp': timestamp, 'X-Signature': signature },
    ...(body ? { body } : {}),
  }];
}

const validGameId = value => typeof value === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(value);
const validStudio = value => typeof value === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(value);
const demoEnabled = value => [true, 1, '1', 'true'].includes(value);

function httpsImage(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password && !url.port) return url.href;
  } catch { /* Missing or invalid artwork. */ }
  return null;
}

export async function readGames(client = csaClient()) {
  const result = await client.games();
  if (!Array.isArray(result?.games)) throw new HttpError(502, 'CSA catalog unavailable');
  const seen = new Set();
  const games = [];
  const providers = new Map();
  const demoFlags = { enabled: 0, disabled: 0, missing: 0, unrecognized: 0 };
  const demoFields = new Set();
  for (const game of result.games) {
    if (!validGameId(game?.game_id) || seen.has(game.game_id) || !validStudio(game.studio) ||
      typeof game.name !== 'string' || !game.name.trim() || typeof game.studio_name !== 'string' || !game.studio_name.trim()) continue;
    seen.add(game.game_id);
    for (const key of Object.keys(game)) {
      if (/demo/i.test(key)) demoFields.add(key);
    }
    const demo = demoEnabled(game.demo);
    if (demo) demoFlags.enabled++;
    else if ([false, 0, '0', 'false'].includes(game.demo)) demoFlags.disabled++;
    else if (game.demo == null) demoFlags.missing++;
    else demoFlags.unrecognized++;
    providers.set(game.studio, { slug: game.studio, name: game.studio_name, logo: httpsImage(game.studio_logo) });
    games.push({
      id: 'csa-' + game.game_id, title: game.name, provider: game.studio,
      gameType: typeof game.category === 'string' ? game.category : null,
      thumbnail: httpsImage(game.images?.portrait) ?? httpsImage(game.images?.square) ?? httpsImage(game.images?.landscape),
      isNew: game.new === true, isPopular: game.featured === true, mobileSupported: game.mobile === true,
      unavailable: !demo,
    });
  }
  const sorted = [...providers.values()].sort((a, b) =>
    Number(b.slug === 'pragmaticplay') - Number(a.slug === 'pragmaticplay') || a.name.localeCompare(b.name));
  return { games, providers: sorted, demoFlags, demoFields: [...demoFields] };
}

export function csaClient(config = credentials(), request = fetch) {
  async function call(method, endpoint, payload) {
    const result = await request(...signedRequest(config, method, endpoint, payload)).catch(() => null);
    if (!result?.ok) {
      const status = result?.status;
      throw new HttpError(status === 401 || status === 403 ? 502 : status === 429 ? 503 : 502,
        status === 401 || status === 403 ? 'CSA authentication rejected' : 'CSA request unavailable');
    }
    return result.json().catch(() => { throw new HttpError(502, 'invalid CSA response'); });
  }
  return {
    games: () => call('GET', '/games'),
    currencies: () => call('GET', '/currencies'),
    account: () => call('GET', '/account'),
    async demo({ id, language, device, returnUrl }) {
      if (!validGameId(id)) throw new HttpError(400, 'invalid CSA game ID');
      const result = await call('POST', '/demo', { game_id: id, lang: language, device, return_url: returnUrl });
      let url;
      try { url = new URL(result?.launch_url); } catch { /* Invalid launch response. */ }
      if (result?.demo === false || url?.origin !== new URL(officialApi).origin ||
        url.username || url.password || !url.pathname.startsWith('/play/')) {
        throw new HttpError(502, 'invalid CSA demo URL');
      }
      return { url: url.href, mode: 'sandbox-demo', currency: null };
    },
  };
}
