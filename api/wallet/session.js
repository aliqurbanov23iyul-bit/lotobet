import { HttpError, response, route } from '../../server/bigbang/http.js';
import { sandboxKey } from '../../server/bigbang/provider.js';
import { guestPlayer } from '../../server/bigbang/signatures.js';
import { walletMode, walletStore } from '../../server/bigbang/store.js';
import { displayBalance } from '../../server/bigbang/wallet.js';
import { vendorRoute } from '../../server/platform/vendor-route.js';
import { sandboxPaymentRoute } from '../../server/platform/payment-sandbox.js';

const bigbangWallet = vendorRoute('bigbang', route('GET', async (request) => {
  if (walletMode() !== 'seamless') throw new HttpError(404, 'sandbox wallet is not active');
  const username = guestPlayer(request, sandboxKey());
  if (!username) throw new HttpError(401, 'sandbox guest session required');
  const db = walletStore();
  const history = await db.history(username);
  if (!history) throw new HttpError(404, 'unknown user');
  return response({ balance: displayBalance(history.balance_cents), currency: history.currency, movements: history.movements });
}));

export default { fetch(request) {
  return new URL(request.url).searchParams.get('scope') === 'payments'
    ? sandboxPaymentRoute.fetch(request) : bigbangWallet.fetch(request);
} };

