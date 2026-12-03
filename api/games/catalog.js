import { route, response } from '../../server/bigbang/http.js';
import { activeCatalogProvider, cachedCatalog, catalogView, paginateCsaCatalog, readSettings } from '../../server/platform/catalog.js';
import { platformConfigured } from '../../server/platform/database.js';

export default route('GET', async (request) => {
  const query = new URL(request.url).searchParams;
  const game = query.get('game');
  const provider = query.size === 1 && /^csa-[A-Za-z0-9_-]{1,80}$/.test(game ?? '') ? 'csa' : activeCatalogProvider();
  const [catalog, settings] = await Promise.all([cachedCatalog(provider), readSettings()]);
  const view = catalogView({ games: catalog.games, providers: catalog.providers, mode: catalog.mode ?? 'sandbox' }, settings, query);
  return response(provider === 'csa' && query.get('scope') !== 'home' ? paginateCsaCatalog(view, query) : view, 200,
    platformConfigured() ? {} : { 'Vercel-CDN-Cache-Control': 'public, s-maxage=180, stale-while-revalidate=300' });
});

