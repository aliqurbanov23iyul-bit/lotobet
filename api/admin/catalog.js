import { HttpError, readJson, requireSameOrigin, response, route } from '../../server/bigbang/http.js';
import { activeCatalogProvider, cachedCatalog, defaultSettings, paginateCsaCatalog, readSettings, validatedSettings, visibleCatalog } from '../../server/platform/catalog.js';
import { platformDatabase } from '../../server/platform/database.js';
import { requireUser } from '../../server/platform/session.js';

const get = route('GET', async (request) => {
  await requireUser(request, platformDatabase(), true);
  const [settings, catalog] = await Promise.all([readSettings(), cachedCatalog()]);
  const view = visibleCatalog(catalog, defaultSettings);
  return response({ settings, catalog: activeCatalogProvider() === 'csa'
    ? paginateCsaCatalog(view, new URL(request.url).searchParams) : view });
});
const put = route('PUT', async (request) => {
  requireSameOrigin(request);
  const db = platformDatabase();
  const user = await requireUser(request, db, true);
  const { payload } = await readJson(request);
  const { revision, ...settings } = validatedSettings(payload);
  const next = await db.rpc('save_catalog_settings', { p_revision: revision, p_settings: settings, p_actor: user.id });
  if (next == null) throw new HttpError(409, 'catalog revision changed');
  return response({ settings: { ...settings, revision: next } });
});
export default { fetch(request) {
  if (request.method === 'GET') return get.fetch(request);
  if (request.method === 'PUT') return put.fetch(request);
  return response({ error: 'method not allowed' }, 405, { Allow: 'GET, PUT' });
} };

