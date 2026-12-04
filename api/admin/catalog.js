import { HttpError, readJson, requireSameOrigin, response, route } from '../../server/bigbang/http.js';
import { activeCatalogProvider, cachedCatalog, defaultSettings, paginateCsaCatalog, readSettings, validatedSettings, visibleCatalog, withRivoSections } from '../../server/platform/catalog.js';
import { platformDatabase } from '../../server/platform/database.js';
import { requireUser } from '../../server/platform/session.js';
import { rivoDemoApproved, rivoPublicCatalog } from '../../server/rivocode/client.js';
import { adminChange } from '../../server/platform/admin.js';

const get = route('GET', async (request) => {
  const db = platformDatabase();
  const user = await requireUser(request, db, true);
  const query = new URL(request.url).searchParams;
  if (query.get('scope') === 'management') {
    if (db.kind !== 'neon') throw new HttpError(503, 'Neon administration unavailable');
    const search = (query.get('search') ?? '').trim().slice(0, 128);
    const offset = query.get('offset') ?? '0';
    if (!/^\d{1,7}$/.test(offset)) throw new HttpError(400, 'invalid page');
    return response(await db.rpc('admin_overview', { p_actor: user.id, p_search: search, p_offset: Number(offset) }));
  }
  const settings = await readSettings();
  const activeSource = activeCatalogProvider(settings);
  const source = query.get('source') === 'rivocode' ? 'rivocode' : activeSource;
  const catalog = await cachedCatalog(source);
  const view = visibleCatalog(catalog, defaultSettings);
  return response({ settings: { ...(source === 'rivocode' ? withRivoSections(settings, catalog) : settings), source: activeSource }, catalog: source !== 'bigbang'
    ? paginateCsaCatalog(view, query) : view });
});
const put = route('PUT', async (request) => {
  requireSameOrigin(request);
  const db = platformDatabase();
  const user = await requireUser(request, db, true);
  const { payload } = await readJson(request);
  if (payload.action !== undefined) return response(await adminChange(db, user.id, payload));
  const { revision, ...settings } = validatedSettings(payload);
  const previous = await readSettings();
  if (settings.source && settings.source !== activeCatalogProvider(previous)) {
    if (settings.source === 'rivocode' && !rivoDemoApproved()) throw new HttpError(409, 'RivoCode publication not approved');
    const incoming = await cachedCatalog(settings.source);
    const playable = settings.source === 'rivocode' ? rivoPublicCatalog(incoming) : incoming;
    if (!visibleCatalog(playable, settings).games.some(game => !game.unavailable)) throw new HttpError(409, 'provider has no playable games');
  }
  const next = await db.rpc('save_catalog_settings', { p_revision: revision, p_settings: settings, p_actor: user.id });
  if (next == null) throw new HttpError(409, 'catalog revision changed');
  return response({ settings: { ...settings, revision: next } });
});
export default { fetch(request) {
  if (request.method === 'GET') return get.fetch(request);
  if (request.method === 'PUT') return put.fetch(request);
  return response({ error: 'method not allowed' }, 405, { Allow: 'GET, PUT' });
} };

