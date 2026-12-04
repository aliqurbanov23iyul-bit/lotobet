import { route, response } from '../../server/bigbang/http.js';
import { catalogView, paginateCsaCatalog, readSettings, readSiteCatalog, withCatalogSections } from '../../server/platform/catalog.js';
import { platformConfigured, platformDatabase } from '../../server/platform/database.js';

export default route('GET', async (request) => {
  const query = new URL(request.url).searchParams;
  if (query.get('scope') === 'database') {
    const db = platformDatabase();
    if (db.kind !== 'neon') return response({ ready: false }, 503);
    const [row] = await db.query('select max(version) as version from lotobet_neon.migrations');
    return response({ ready: true, database: 'neon', schemaVersion: row.version });
  }
  if (query.get('scope') === 'site') {
    const db = platformConfigured() ? platformDatabase() : null;
    return response(db?.kind === 'neon' ? await db.rpc('site_settings') : {});
  }
  const requested = query.get('source');
  const game = query.get('game') ?? '';
  if (requested === 'rivocode' || game.startsWith('rivo-') || query.get('section')?.startsWith('rivo-')) {
    return response({ error: 'catalog retired' }, 410);
  }
  const source = game.startsWith('original-') ? 'originals' : game.startsWith('apex-') ? 'licensed'
    : requested === 'bigbang' || /^\d+$/.test(game) ? 'bigbang' : undefined;
  const [settings, catalog] = await Promise.all([readSettings(), readSiteCatalog(source)]);
  const view = catalogView(catalog, withCatalogSections(settings, catalog), query);
  return response(query.get('scope') === 'home' ? view : paginateCsaCatalog(view, query), 200,
    platformConfigured() ? {} : { 'Vercel-CDN-Cache-Control': 'public, s-maxage=180, stale-while-revalidate=300' });
});

