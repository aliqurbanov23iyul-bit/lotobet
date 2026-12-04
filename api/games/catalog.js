import { route, response } from '../../server/bigbang/http.js';
import { activeCatalogProvider, cachedCatalog, catalogView, paginateCsaCatalog, readSettings, withRivoSections } from '../../server/platform/catalog.js';
import { platformConfigured, platformDatabase } from '../../server/platform/database.js';
import { rivoClient, rivoDemoApproved } from '../../server/rivocode/client.js';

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
  if (query.get('source') === 'rivocode' && query.get('scope') === 'status') {
    const [{ games, providers }, wallet] = await Promise.all([
      cachedCatalog('rivocode'), Promise.resolve().then(() => rivoClient().wallet()).catch(() => null),
    ]);
    return response({ games: games.length, providers: providers.length,
      aznListed: Array.isArray(wallet?.clone) ? wallet.clone.some(item => item.currency === 'AZN') : null,
      publicDemoApproved: rivoDemoApproved() }, 200, { 'Vercel-CDN-Cache-Control': 'public, s-maxage=180' });
  }
  const game = query.get('game');
  const settings = await readSettings();
  const provider = query.size === 1 && /^csa-[A-Za-z0-9_-]{1,80}$/.test(game ?? '') ? 'csa' : activeCatalogProvider(settings);
  const catalog = await cachedCatalog(provider);
  const view = catalogView({ games: catalog.games, providers: catalog.providers, mode: catalog.mode ?? 'sandbox' },
    provider === 'rivocode' ? withRivoSections(settings, catalog) : settings, query);
  return response(provider !== 'bigbang' && query.get('scope') !== 'home' ? paginateCsaCatalog(view, query) : view, 200,
    platformConfigured() ? {} : { 'Vercel-CDN-Cache-Control': 'public, s-maxage=180, stale-while-revalidate=300' });
});

