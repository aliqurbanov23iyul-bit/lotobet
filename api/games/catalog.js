import { route, response } from '../../server/bigbang/http.js';
import { cachedCatalog, catalogView, paginateCsaCatalog, readSettings, readSiteCatalog, withRivoSections } from '../../server/platform/catalog.js';
import { platformConfigured, platformDatabase } from '../../server/platform/database.js';
import { rivoClient, rivoDemoApproved, rivoDemoHosts, rivoImagesApproved, rivoPublicCatalog, rivoWalletTestEnabled } from '../../server/rivocode/client.js';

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
    const [catalog, wallet, database] = await Promise.all([
      cachedCatalog('rivocode'), Promise.resolve().then(() => rivoClient().wallet()).catch(() => null),
      Promise.resolve().then(async () => {
        const db = platformDatabase();
        if (db.kind !== 'neon') return false;
        const [row] = await db.query("select exists(select 1 from pg_proc where pronamespace = 'lotobet_neon'::regnamespace and proname = 'lotobet_rivo_test_wallet') as ready");
        return row?.ready === true;
      }).catch(() => false),
    ]);
    const publicCatalog = rivoPublicCatalog(catalog);
    return response({ games: catalog.games.length, providers: catalog.providers.length,
      aznListed: Array.isArray(wallet?.clone) ? wallet.clone.some(item => item.currency === 'AZN') : null,
      demoGames: publicCatalog.games.filter(game => !game.unavailable).length,
      demoHostConfigured: rivoDemoHosts().size > 0,
      imageUrls: catalog.games.filter(game => game.thumbnail).length,
      publishedImages: publicCatalog.games.filter(game => game.thumbnail).length,
      walletTestEnabled: rivoWalletTestEnabled(), walletDatabaseReady: database,
      publicDemoApproved: rivoDemoApproved(), publicImagesApproved: rivoImagesApproved() }, 200,
    { 'Vercel-CDN-Cache-Control': 'public, s-maxage=180' });
  }
  const requested = query.get('source');
  const game = query.get('game') ?? '';
  const source = requested === 'rivocode' || game.startsWith('rivo-') ? 'rivocode'
    : requested === 'bigbang' || /^\d+$/.test(game) ? 'bigbang' : undefined;
  const [settings, catalog] = await Promise.all([readSettings(), readSiteCatalog(source)]);
  const view = catalogView(catalog, withRivoSections(settings, catalog), query);
  return response(query.get('scope') === 'home' ? view : paginateCsaCatalog(view, query), 200,
    platformConfigured() ? {} : { 'Vercel-CDN-Cache-Control': 'public, s-maxage=180, stale-while-revalidate=300' });
});

