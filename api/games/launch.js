import { HttpError, readJson, requireSameOrigin, response, route } from '../../server/bigbang/http.js';
import { launchProviderGame, providerRequest, sandboxKey } from '../../server/bigbang/provider.js';
import { guestPlayer, newGuest } from '../../server/bigbang/signatures.js';
import { activeCatalogProvider, cachedCatalog, readSettings, visibleCatalog } from '../../server/platform/catalog.js';
import { walletMode, walletStore } from '../../server/bigbang/store.js';
import { csaClient } from '../../server/csa/client.js';
import { rivoClient, rivoDemoApproved, verifiedRivoGame } from '../../server/rivocode/client.js';

export default route('POST', async (request) => {
  requireSameOrigin(request);
  const { payload } = await readJson(request);
  const gameId = payload.gameId;
  const language = ['az', 'en', 'tr', 'ru'].includes(payload.language) ? payload.language : 'az';
  const returnUrl = new URL('/games', request.url).href;
  if (typeof gameId === 'string' && /^rivo-[A-Za-z0-9_-]{1,80}$/.test(gameId)) {
    if (!rivoDemoApproved() || !verifiedRivoGame(gameId)) throw new HttpError(404, 'RivoCode demo unavailable');
    const settings = await readSettings();
    const catalog = visibleCatalog(await cachedCatalog('rivocode'), settings);
    if (!catalog.games.some(game => game.id === gameId && !game.unavailable)) throw new HttpError(404, 'RivoCode demo unavailable');
    return response(await rivoClient().demo(gameId.slice(5), language === 'az' ? 'en' : language));
  }
  if (typeof gameId === 'string' && /^csa-[A-Za-z0-9_-]{1,80}$/.test(gameId)) {
    const [catalog, settings] = await Promise.all([cachedCatalog('csa'), readSettings()]);
    const game = visibleCatalog(catalog, settings).games.find(entry => entry.id === gameId);
    if (!game || game.unavailable) throw new HttpError(404, 'CSA demo unavailable');
    const device = payload.device === 'mobile' && game.mobileSupported ? 'mobile' : 'desktop';
    return response(await csaClient().demo({ id: gameId.slice(4), language: language === 'az' ? 'en' : language, device, returnUrl }));
  }
  if (!Number.isSafeInteger(gameId) || gameId < 1) throw new HttpError(400, 'invalid game ID');
  const [catalog, settings] = await Promise.all([cachedCatalog(), readSettings()]);
  const game = visibleCatalog(catalog, settings).games.find(entry => entry.id === gameId);
  if (!game || game.unavailable) throw new HttpError(404, 'sandbox launch unavailable');
  const key = sandboxKey();
  let player;
  let cookie;
  if (walletMode() === 'seamless') {
    const db = walletStore();
    const existingId = guestPlayer(request, key);
    player = existingId ? await db.lookup(existingId) : null;
    if (!player) {
      const guest = newGuest(key);
      const provision = await providerRequest('/users/create', { user_token: guest.id });
      const currency = provision.data?.currency;
      if (typeof currency !== 'string' || !/^[A-Z]{3,8}$/.test(currency)) {
        throw new HttpError(502, 'provider player currency unavailable');
      }
      player = await db.createPlayer(guest.id, currency);
      if (player?.username !== guest.id || player.currency !== currency) throw new HttpError(503, 'sandbox player unavailable');
      cookie = guest.cookie;
    }
  }

  const result = await launchProviderGame({ gameId, language, returnUrl, player });
  return response(result, 200, cookie ? { 'Set-Cookie': cookie } : {});
});

