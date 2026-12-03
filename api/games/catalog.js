import { route, response } from '../../server/bigbang/http.js';
import { readCatalog } from '../../server/bigbang/provider.js';

export default route('GET', async () => response(await readCatalog(), 200, {
  'Cache-Control': 'public, max-age=60',
  'Vercel-CDN-Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600',
}));

