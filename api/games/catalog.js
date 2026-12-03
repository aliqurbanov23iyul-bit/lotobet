import { route, response } from '../../server/bigbang/http.js';
import { activeCatalogProvider, cachedCatalog, catalogView, paginateCsaCatalog, readSettings } from '../../server/platform/catalog.js';
import { platformConfigured } from '../../server/platform/database.js';

export default route('GET', async (request) => {
  const [catalog, settings] = await Promise.all([cachedCatalog(), readSettings()]);
  const query = new URL(request.url).searchParams;
  const view = catalogView(catalog, settings, query);
  return response(activeCatalogProvider() === 'csa' && query.get('scope') !== 'home' ? paginateCsaCatalog(view, query) : view, 200,
    platformConfigured() ? {} : { 'Vercel-CDN-Cache-Control': 'public, s-maxage=180, stale-while-revalidate=300' });
});

