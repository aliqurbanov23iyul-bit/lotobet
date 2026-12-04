import { createHmac, randomBytes } from 'node:crypto';
import { HttpError } from '../bigbang/http.js';

const apiOrigin = 'https://api.rivocode.com/clone';
export const slugPattern = /^[A-Za-z0-9_-]{1,80}$/;

export function rivoConfig(env = process.env) {
  const { RIVOCODE_API_BASE_URL: base, RIVOCODE_MERCHANT_KEY: merchant, RIVOCODE_API_SECRET: secret } = env;
  if ((base !== apiOrigin && base !== apiOrigin + '/') || !/^CLN_[A-Za-z0-9]+$/.test(merchant ?? '') || !secret) {
    throw new HttpError(503, 'RivoCode credentials unavailable');
  }
  return { base: apiOrigin, merchant, secret };
}

export function signFields(secret, fields) {
  const canonical = Object.keys(fields).filter(key => fields[key] != null).sort()
    .map(key => key + '=' + encodeURIComponent(String(fields[key]))).join('&');
  return createHmac('sha1', secret).update(canonical).digest('hex');
}

export function signedHeaders({ merchant, secret }, fields, now = Date.now(), nonce = randomBytes(16).toString('hex')) {
  const headers = { 'X-Merchant-Id': merchant, 'X-Timestamp': String(Math.floor(now / 1000)), 'X-Nonce': nonce };
  return { ...headers, 'X-Sign': signFields(secret, { ...fields, ...headers }) };
}

function cleanUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password && !url.port) return url;
  } catch { /* Invalid upstream URL. */ }
  return null;
}

export function rivoDemoApproved(env = process.env) {
  return env.RIVOCODE_PUBLIC_DEMO_APPROVED === 'true';
}

export function rivoImagesApproved(env = process.env) {
  return env.RIVOCODE_PUBLIC_IMAGES_APPROVED === 'true';
}

function gameSlugs(value = '') {
  return new Set(value.split(',').map(slug => slug.trim()).filter(slug => slugPattern.test(slug)));
}

export function rivoDemoHosts(env = process.env) {
  return new Set((env.RIVOCODE_DEMO_HOST ?? '').split(',').map(host => host.trim().toLowerCase())
    .filter(host => /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z](?:[a-z0-9-]*[a-z0-9])?$/.test(host)));
}

export function verifiedRivoGame(id, env = process.env) {
  return id.startsWith('rivo-') && gameSlugs(env.RIVOCODE_VERIFIED_DEMO_SLUGS).has(id.slice(5));
}

export function rivoPublicCatalog(catalog, env = process.env) {
  const demosApproved = rivoDemoApproved(env) && rivoDemoHosts(env).size > 0;
  const allImagesApproved = rivoImagesApproved(env);
  const approvedImages = gameSlugs(env.RIVOCODE_APPROVED_IMAGE_SLUGS);
  const verifiedDemos = gameSlugs(env.RIVOCODE_VERIFIED_DEMO_SLUGS);
  return { ...catalog, games: catalog.games.map(game => ({
    ...game,
    thumbnail: allImagesApproved || approvedImages.has(game.id.slice(5)) ? game.thumbnail : null,
    unavailable: !demosApproved || game.unavailable === true || !verifiedDemos.has(game.id.slice(5)),
  })) };
}

export function rivoWalletTestEnabled(env = process.env) {
  return env.RIVOCODE_WALLET_TEST_ENABLED === 'true';
}

export function rivoClient(config = rivoConfig(), send = fetch, env = process.env) {
  async function get(path, query = {}, signed = true) {
    const url = new URL(config.base + path);
    url.search = new URLSearchParams(query).toString();
    const request = await send(url, {
      headers: signed ? signedHeaders(config, query) : { 'X-Merchant-Id': config.merchant },
      redirect: 'error', signal: AbortSignal.timeout(6500),
    }).catch(() => null);
    const result = await request?.json().catch(() => null);
    if (!request?.ok || !result || result.ok === false) {
      const code = result?.error ?? result?.error_code;
      if (code === 'DEMO_NOT_SUPPORTED' || request?.status === 404) throw new HttpError(404, 'RivoCode demo unavailable');
      if (request?.status === 401 || request?.status === 403) throw new HttpError(502, 'RivoCode authentication rejected');
      throw new HttpError(502, 'RivoCode request unavailable');
    }
    return result;
  }
  return {
    providers: () => get('/v1/native/providers'),
    games: page => get('/v1/native/games', { page, per_page: 200 }),
    wallet: () => get('/v1/merchant/wallet'),
    async demo(slug, language) {
      if (!slugPattern.test(slug)) throw new HttpError(400, 'invalid RivoCode game');
      const allowedHosts = rivoDemoHosts(env);
      if (!allowedHosts.size) throw new HttpError(503, 'RivoCode demo host unconfigured');
      const result = await get('/v1/native/' + slug + '/launch-demo', { lang: language }, false);
      const url = cleanUrl(result.url);
      if (!url || !allowedHosts.has(url.hostname)) {
        throw new HttpError(502, 'RivoCode demo host unverified');
      }
      const currency = url.searchParams.get('cur');
      return { url: url.href, currency: /^[A-Z]{3}$/.test(currency ?? '') ? currency : null, mode: 'sandbox-demo' };
    },
  };
}

export async function readRivoCatalog(client = rivoClient()) {
  const [providerResponse, first] = await Promise.all([client.providers(), client.games(1)]);
  const pageCount = first._meta?.pageCount;
  if (!Number.isSafeInteger(pageCount) || pageCount < 0 || pageCount > 150 || !Array.isArray(providerResponse.items)) {
    throw new HttpError(502, 'invalid RivoCode catalog metadata');
  }
  const pages = [first];
  for (let page = 2; page <= pageCount; page += 5) {
    pages.push(...await Promise.all(Array.from({ length: Math.min(5, pageCount - page + 1) }, (_, index) => client.games(page + index))));
  }
  const byLabel = new Map(providerResponse.items.filter(p => /^[A-Za-z0-9_-]{1,64}$/.test(p?.code ?? '') && typeof p.label === 'string')
    .map(p => [p.label.trim().toLowerCase(), { slug: p.code, name: p.label }]));
  const games = new Map();
  const providers = new Map();
  for (const page of pages) {
    if (!Array.isArray(page.items)) throw new HttpError(502, 'invalid RivoCode catalog page');
    for (const item of page.items) {
      if (item?.active === false || typeof item?.slug !== 'string' || !slugPattern.test(item.slug) ||
        item.uuid !== 'clone-' + item.slug || typeof item.name !== 'string' || !item.name.trim() ||
        typeof item.provider !== 'string') continue;
      const label = item.provider.trim();
      const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const provider = byLabel.get(label.toLowerCase()) ?? { slug, name: label };
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(provider.slug)) continue;
      providers.set(provider.slug, provider);
      const id = 'rivo-' + item.slug;
      games.set(id, { id, title: item.name, provider: provider.slug, gameType: item.type ?? null,
        thumbnail: (cleanUrl(item.image_portrait) ?? cleanUrl(item.image) ?? cleanUrl(item.image_landscape))?.href ?? null,
        mobileSupported: item.is_mobile === 1, unavailable: item.type === 'live' });
    }
  }
  return { games: [...games.values()], providers: [...providers.values()], mode: 'sandbox' };
}
