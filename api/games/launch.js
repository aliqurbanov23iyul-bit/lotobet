import { HttpError, readJson, requireSameOrigin, response, route } from '../../server/bigbang/http.js';
import { launchProviderGame } from '../../server/bigbang/provider.js';
import { cachedCatalog, readSettings, visibleCatalog } from '../../server/platform/catalog.js';
import originals from '../../server/platform/originals-route.js';

const launch = route('POST', async request => {
  requireSameOrigin(request);
  const { payload } = await readJson(request);
  const { gameId } = payload;
  const bigbangId = typeof gameId === 'string' && /^bigbang-\d{1,12}$/.test(gameId)
    ? Number(gameId.slice(8)) : gameId;
  if (Number.isSafeInteger(bigbangId) && bigbangId > 0) {
    const [incoming, settings] = await Promise.all([cachedCatalog('bigbang'), readSettings()]);
    const game = visibleCatalog(incoming, settings).games.find(item => item.id === bigbangId);
    if (!game || game.unavailable) throw new HttpError(404, 'BigBang demo unavailable');
    const language = ['az', 'en', 'tr', 'ru'].includes(payload.language) ? payload.language : 'az';
    return response(await launchProviderGame({ gameId: bigbangId, language, returnUrl: new URL('/games', request.url).href }));
  }
  if (typeof gameId === 'string' && gameId.startsWith('rivo-')) throw new HttpError(410, 'provider retired');
  throw new HttpError(404, 'game launch unavailable');
});

export default { fetch(request) {
  return new URL(request.url).searchParams.get('mode') === 'originals' ? originals.fetch(request) : launch.fetch(request);
} };
