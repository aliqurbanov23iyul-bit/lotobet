import { HttpError } from '../bigbang/http.js';
import { readCatalog } from '../bigbang/provider.js';
import { readGames } from '../csa/client.js';
import { platformConfigured, platformDatabase } from './database.js';

const providerSections = [
  ['pragmatic', 'Pragmatic Play', ['Pragmatic', 'PragmaticPlay', 'pragmaticplay']],
  ['popular', 'Məşhur oyunlar', []],
  ['pg-soft', 'PG Soft', ['PGSoft', 'pgsoft', 'pocketgames']],
  ['crash', 'Crash oyunları', []],
  ['hacksaw', 'Hacksaw Gaming', ['Hacksaw', 'HacksawGaming', 'hacksaw', 'hacksawgaming']],
  ['egt-amusnet', 'EGT və Amusnet', ['EGTDigital', 'AmusnetLocal', 'AmusnetLive', 'Amusnet', 'EGT']],
  ['novomatic', 'Novomatic', ['Novamatic', 'Novomatic', 'novomatic']],
  ['netent', 'NetEnt', ['NetEnt', 'netent']],
  ['new', 'Yeni oyunlar', []],
  ['all', 'Bütün oyunlar', []],
];
const spotlight = ['gates of olympus', 'sweet bonanza', 'sugar rush', 'the dog house', 'starlight princess'];
const failedLaunches = new Set([219673, 219367, 215405, 234101, 215162]);
export const defaultSettings = {
  sections: providerSections.map(([id, title, providers]) => ({ id, title, providers, gameIds: [], limit: 14 })),
  disabledProviders: [],
  gameOverrides: {},
};

function isObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

function uniqueList(value, max, verify) {
  if (!Array.isArray(value) || value.length > max || value.some(item => !verify(item))) throw new HttpError(400, 'invalid settings list');
  return [...new Set(value)];
}

export function validatedSettings(value) {
  if (!isObject(value) || !Array.isArray(value.sections) || value.sections.length > 30 || !isObject(value.gameOverrides)) {
    throw new HttpError(400, 'invalid catalog settings');
  }
  const slug = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(id);
  const positiveId = (id) => Number.isSafeInteger(id) && id > 0;
  const csaId = (id) => typeof id === 'string' && /^csa-[A-Za-z0-9_-]{1,80}$/.test(id);
  const revision = value.revision;
  if (!Number.isSafeInteger(revision) || revision < 0) throw new HttpError(400, 'invalid revision');
  const sections = value.sections.map((s) => {
    const title = typeof s?.title === 'string' ? s.title.trim() : '';
    if (!slug(s?.id) || !title || title.length > 70 || !Number.isSafeInteger(s.limit) || s.limit < 1 || s.limit > 28) {
      throw new HttpError(400, 'invalid category');
    }
    return { id: s.id, title, limit: s.limit, providers: uniqueList(s.providers, 40, slug),
      gameIds: uniqueList(s.gameIds, 112, id => positiveId(id) || csaId(id)) };
  });
  if (new Set(sections.map(s => s.id)).size !== sections.length) throw new HttpError(400, 'duplicate category');
  const overrides = Object.entries(value.gameOverrides);
  if (overrides.length > 500) throw new HttpError(400, 'too many game overrides');
  const gameOverrides = Object.fromEntries(overrides.map(([id, raw]) => {
    if (!(csaId(id) || (positiveId(Number(id)) && String(Number(id)) === id)) || !isObject(raw)) {
      throw new HttpError(400, 'invalid game override');
    }
    const item = {};
    for (const flag of ['hidden', 'featured', 'unavailable']) {
      if (raw[flag] !== undefined && typeof raw[flag] !== 'boolean') throw new HttpError(400, 'invalid game status');
      if (raw[flag] !== undefined) item[flag] = raw[flag];
    }
    if (raw.cover) {
      if (typeof raw.cover !== 'string' || raw.cover.length > 600) throw new HttpError(400, 'invalid game cover');
      let url;
      try { url = new URL(raw.cover); } catch { throw new HttpError(400, 'invalid game cover'); }
      if (url.protocol !== 'https:' || url.username || url.password || url.port) throw new HttpError(400, 'invalid game cover');
      item.cover = url.href;
    }
    return [id, item];
  }).filter(([, item]) => Object.keys(item).length));
  return { revision, sections, disabledProviders: uniqueList(value.disabledProviders, 100, slug), gameOverrides };
}

export async function readSettings() {
  if (!platformConfigured()) return { ...defaultSettings, revision: 0 };
  const saved = await platformDatabase().rpc('catalog_settings');
  return saved?.settings ? validatedSettings({ ...saved.settings, revision: saved.revision }) : { ...defaultSettings, revision: saved?.revision ?? 0 };
}

export function activeCatalogProvider() {
  return process.env.LOTOBET_CATALOG_PROVIDER === 'csa' ? 'csa' : 'bigbang';
}

const cache = new Map();
export function cachedCatalog(provider = activeCatalogProvider()) {
  const cached = cache.get(provider);
  if (cached && cached.expiresAt > Date.now()) return cached.promise;
  const promise = (provider === 'csa' ? readGames() : readCatalog()).catch(error => {
    if (cache.get(provider)?.promise === promise) cache.delete(provider);
    throw error;
  });
  cache.set(provider, { expiresAt: Date.now() + 300_000, promise });
  return promise;
}

function inProviderSection(section, game) {
  const provider = game.provider.toLowerCase();
  if (section.providers.some(slug => slug.toLowerCase() === provider)) return true;
  if (section.id === 'egt-amusnet' && section.providers.some(slug => /^(egt|amusnet)/i.test(slug))) {
    return /^(egt|amusnet)/.test(provider);
  }
  return false;
}

export function visibleCatalog(catalog, settings) {
  const disabled = new Set(settings.disabledProviders);
  const games = catalog.games.filter(g => !disabled.has(g.provider) && !settings.gameOverrides[g.id]?.hidden)
    .map(g => {
      const rule = settings.gameOverrides[g.id] ?? {};
      return { ...g, thumbnail: rule.cover || g.thumbnail, featured: rule.featured === true,
        unavailable: g.unavailable === true || (rule.unavailable ?? failedLaunches.has(g.id)) };
    });
  return { ...catalog, games, providers: catalog.providers.filter(p => !disabled.has(p.slug)) };
}

function titleRank(game) {
  const name = game.title.toLowerCase().replace(/[^a-z0-9 ]/g, '');
  const exact = spotlight.indexOf(name);
  if (exact >= 0) return exact;
  const variant = spotlight.findIndex(title => name.startsWith(title + ' '));
  return variant < 0 ? 100 : spotlight.length + variant;
}

export function sectionGames(section, games) {
  const pinned = new Map(section.gameIds.map((id, index) => [id, index]));
  const base = games.filter(game => {
    if (pinned.has(game.id)) return true;
    if (section.id === 'all') return true;
    if (section.id === 'popular') return game.featured || game.isPopular || titleRank(game) < 100;
    if (section.id === 'new') return game.isNew === true;
    if (section.id === 'crash') return game.gameType === 'crash';
    return inProviderSection(section, game);
  });
  return base.sort((a, b) => {
    const order = (pinned.get(a.id) ?? Infinity) - (pinned.get(b.id) ?? Infinity);
    if (order) return order;
    return Number(a.unavailable) - Number(b.unavailable) || Number(b.featured) - Number(a.featured) ||
      (section.id === 'pragmatic' ? titleRank(a) - titleRank(b) : 0);
  });
}

export function catalogView(catalog, settings, query) {
  const clean = visibleCatalog(catalog, settings);
  const sectionId = query.get('section');
  const gameId = query.get('game');
  if (query.get('scope') === 'home') {
    const sections = settings.sections.map(s => ({
      id: s.id, title: s.title, gameIds: sectionGames(s, clean.games).slice(0, s.limit).map(g => g.id),
    })).filter(s => s.gameIds.length);
    const ids = new Set(sections.flatMap(s => s.gameIds));
    return { ...clean, sections, games: clean.games.filter(g => ids.has(g.id)) };
  }
  if (sectionId) {
    const section = settings.sections.find(s => s.id === sectionId);
    if (!section) throw new HttpError(404, 'category not found');
    return { ...clean, title: section.title, games: sectionGames(section, clean.games) };
  }
  if (gameId) return { ...clean, games: clean.games.filter(g => String(g.id) === gameId) };
  const popularSection = defaultSettings.sections.find(s => s.id === 'popular');
  const popular = new Set(sectionGames(settings.sections.find(s => s.id === 'popular') ?? popularSection, clean.games).map(g => g.id));
  return { ...clean, games: clean.games.map(g => ({ ...g, isPopular: popular.has(g.id) })) };
}

export function paginateCsaCatalog(view, query) {
  const raw = query.get('offset');
  const offset = raw && /^\d{1,8}$/.test(raw) ? Number(raw) : 0;
  const end = offset + 1000;
  return { ...view, games: view.games.slice(offset, end), nextOffset: end < view.games.length ? end : null };
}

