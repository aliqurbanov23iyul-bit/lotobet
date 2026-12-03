import { createHmac, timingSafeEqual } from 'node:crypto';
import { readJson, response, route } from '../bigbang/http.js';
import { platformDatabase } from '../platform/database.js';
import { credentials } from './client.js';

export function verifiedWebhook(headers, bytes, config, now = Date.now()) {
  const ts = headers.get('x-csa-timestamp');
  const signature = headers.get('x-csa-signature');
  if (headers.get('x-csa-key-id') !== config.id || !/^\d{10}$/.test(ts ?? '') ||
    Math.abs(Math.floor(now / 1000) - Number(ts)) > 60 || !/^[a-f0-9]{64}$/.test(signature ?? '')) return false;
  const expected = createHmac('sha256', config.secret).update(ts + '.').update(bytes).digest();
  return timingSafeEqual(expected, Buffer.from(signature, 'hex'));
}

export function walletArguments(message) {
  if (!['balance', 'debit', 'credit'].includes(message.type) ||
    typeof message.player_id !== 'string' || !/^[A-Za-z0-9_.@-]{1,64}$/.test(message.player_id) ||
    typeof message.currency !== 'string' || !/^[A-Z]{3,8}$/.test(message.currency)) return null;
  const common = { p_type: message.type, p_player: message.player_id, p_currency: message.currency };
  if (message.type === 'balance') return common;
  if (typeof message.transaction_id !== 'string' || !/^[!-~]{1,128}$/.test(message.transaction_id) ||
    !Number.isSafeInteger(message.amount) || message.amount < 0 ||
    (message.rollback !== undefined && typeof message.rollback !== 'boolean')) return null;
  const field = name => typeof message[name] === 'string' && message[name].length <= 128 ? message[name] : null;
  return { ...common, p_transaction: message.transaction_id, p_amount: message.amount, p_rollback: message.rollback === true,
    p_reason: field('reason'), p_game: field('game_id'), p_round: field('round_id') };
}

export function csaWallet({ config = credentials, db = platformDatabase, enabled = () => process.env.CSA_WALLET_TEST_ENABLED === 'true' } = {}) {
  return route('POST', async request => {
    const refused = () => response({ status: 'ERROR' });
    try {
      if (!enabled()) return refused();
      const { bytes, payload } = await readJson(request);
      if (!verifiedWebhook(request.headers, bytes, config())) return refused();
      const args = walletArguments(payload);
      if (!args) return refused();
      const result = await db().rpc('csa_test_wallet', args);
      if (!['OK', 'INSUFFICIENT_FUNDS'].includes(result?.status) ||
        !Number.isSafeInteger(result.balance) || result.balance < 0) return refused();
      return response({ status: result.status, balance: result.balance });
    } catch {
      return refused();
    }
  });
}
