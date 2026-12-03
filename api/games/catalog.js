import { route, response } from '../../server/bigbang/http.js';
import { cachedCatalog, catalogView, readSettings } from '../../server/platform/catalog.js';
import { platformConfigured } from '../../server/platform/database.js';

export default route('GET', async (request) => {
  const [catalog, settings] = await Promise.all([cachedCatalog(), readSettings()]);
  return response(catalogView(catalog, settings, new URL(request.url).searchParams), 200,
    platformConfigured() ? {} : { 'Vercel-CDN-Cache-Control': 'public, s-maxage=180, stale-while-revalidate=300' });
});

