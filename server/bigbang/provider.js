import { HttpError } from './http.js';

const BASE_URL = 'https://api.bigbangcasino.bet/api/v1';
const PAGE_SIZE = 500;
const MAX_PAGES = 50;

export function sandboxKey(env = process.env) {
  const key = env.BIGBANG_API_KEY;
  if (!key || !/^ek_test_[A-Za-z0-9_-]+$/.test(key)) throw new HttpError(503, 'sandbox is not configured');
  return key;
}

export function providerUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    if (url.hostname !== 'bigbangcasino.bet' && !url.hostname.endsWith('.bigbangcasino.bet')) return null;
    return url.href;
  } catch {
    return null;
  }
}

export async function providerRequest(path, body, { fetcher = fetch, env = process.env } = {}) {
  const key = sandboxKey(env);
  let res;
  try {
    res = await fetcher(BASE_URL + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'X-API-Key': key, Accept: 'application/json', ...(body && { 'Content-Type': 'application/json' }) },
      ...(body && { body: JSON.stringify(body) }),
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new HttpError(502, 'provider connection failed');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || data?.success !== true) {
    const upstreamCode = res.ok ? Number(data?.error?.code) : res.status;
    const status = [400, 403, 404, 429].includes(upstreamCode) ? upstreamCode : 502;
    const message = [400, 403, 404].includes(status) ? 'game or provider request unavailable' : 'provider request failed';
    throw new HttpError(status, message);
  }
  return data;
}

function core(row) {
  if (!row || row.is_premium === true || row.premium === true) return false;
  const tier = row.tier ?? row.mode;
  return tier === 'standard' || tier === 'core' || (tier == null && row.premium === false);
}

export async function readCatalog(requestProvider = providerRequest) {
  const categoriesPromise = requestProvider('/categories');
  const gamesPromise = (async () => {
    const games = new Map();
    let offset = 0;
    for (let page = 0; page < MAX_PAGES; page += 1) {
      const result = await requestProvider('/games?type=standard&image=s1&limit=' + PAGE_SIZE + '&offset=' + offset);
      if (!Array.isArray(result.data)) throw new HttpError(502, 'invalid provider catalog');
      for (const row of result.data) {
        const provider = row?.category ?? row?.provider;
        if (!core(row) || !Number.isSafeInteger(row.id) || row.id < 1 ||
          typeof row.title !== 'string' || !row.title.trim() || typeof provider !== 'string' || !provider.trim()) continue;
        games.set(row.id, {
          id: row.id,
          title: row.title,
          provider,
          gameType: row.game_type ?? null,
          ...(row.is_new === true && { isNew: true }),
          ...(row.is_popular === true && { isPopular: true }),
          thumbnail: providerUrl(row.thumbnail),
          ...(typeof row.name === 'string' && { name: row.name }),
        });
      }
      const size = result.data.length;
      offset += size;
      const total = result.pagination?.total;
      if (Number.isSafeInteger(total) ? offset >= total : size < PAGE_SIZE) return [...games.values()];
      if (!size) break;
    }
    throw new HttpError(502, 'incomplete provider catalog');
  })();

  const [categories, games] = await Promise.all([categoriesPromise, gamesPromise]);
  if (!Array.isArray(categories.data)) throw new HttpError(502, 'invalid provider list');
  const providers = new Map();
  for (const row of categories.data) {
    if (!core(row) || typeof row.slug !== 'string' || typeof row.name !== 'string') continue;
    providers.set(row.slug, { slug: row.slug, name: row.name, logo: providerUrl(row.logo) });
  }
  return { providers: [...providers.values()], games, mode: 'sandbox' };
}

export async function launchProviderGame({ gameId, language, returnUrl, player }, requestProvider = providerRequest) {
  const result = await requestProvider('/games/launch', {
    game_id: gameId,
    language,
    return_url: returnUrl,
    ...(player ? { user_token: player.username } : { demo: true }),
  });
  const url = providerUrl(result.game_url);
  if (!url || (!player && result.demo !== true) || (player && typeof result.session_id !== 'string')) {
    throw new HttpError(502, 'invalid provider launch response');
  }
  return { url, mode: player ? 'sandbox-wallet' : 'sandbox-demo',
    currency: player?.currency ?? new URL(url).searchParams.get('currency') };
}

