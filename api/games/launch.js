import { HttpError, readJson, requireSameOrigin, response, route } from '../../server/bigbang/http.js';
import { launchProviderGame } from '../../server/bigbang/provider.js';
import { cachedCatalog, readSettings, visibleCatalog } from '../../server/platform/catalog.js';
import originals from '../../server/platform/originals-route.js';
import { rivoClient, rivoDemoApproved, rivoDemoHosts, verifiedRivoGame } from '../../server/rivocode/client.js';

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
  if (typeof gameId !== 'string' || !/^rivo-[A-Za-z0-9_-]{1,80}$/.test(gameId) ||
    !rivoDemoApproved() || !rivoDemoHosts().size || !verifiedRivoGame(gameId)) {
    throw new HttpError(404, 'RivoCode demo unavailable');
  }
  const [incoming, settings] = await Promise.all([cachedCatalog(), readSettings()]);
  const catalog = visibleCatalog(incoming, settings);
  if (!catalog.games.some(game => game.id === gameId && !game.unavailable)) {
    throw new HttpError(404, 'RivoCode demo unavailable');
  }
  const language = ['en', 'tr', 'ru'].includes(payload.language) ? payload.language : 'en';
  return response(await rivoClient().demo(gameId.slice(5), language));
});

export default { fetch(request) {
  return new URL(request.url).searchParams.get('mode') === 'originals' ? originals.fetch(request) : launch.fetch(request);
} };
