import { response, route } from '../../server/bigbang/http.js';
import { csaClient } from '../../server/csa/client.js';
import { cachedCatalog } from '../../server/platform/catalog.js';

export default route('GET', async () => {
  const client = csaClient();
  const [{ games, providers, demoFlags, demoFields }, currencies, account] = await Promise.all([
    cachedCatalog('csa'), client.currencies(), client.account().catch(() => null),
  ]);
  const demos = games.filter(game => !game.unavailable);
  const demosByStudio = new Map();
  for (const demo of demos) {
    if (!demosByStudio.has(demo.provider)) demosByStudio.set(demo.provider, demo);
  }
  const samples = providers.flatMap(provider => demosByStudio.get(provider.slug) ?? []).slice(0, 8);
  return response({
    games: games.length, providers: providers.length, demos: demos.length,
    azn: Array.isArray(currencies?.currencies) ? currencies.currencies.includes('AZN') : null,
    walletRegistered: account ? account.wallet_url === process.env.CSA_WALLET_URL : null,
    demoFlags, demoFields,
    samples: samples.map(({ id, title, provider }) => ({ id, title, provider })),
  }, 200, { 'Vercel-CDN-Cache-Control': 'public, s-maxage=300' });
});
