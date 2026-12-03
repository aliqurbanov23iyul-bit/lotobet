import { HttpError, readJson, response, route } from './http.js';
import { sandboxKey } from './provider.js';
import { hmac, payloadId, validDigest, verifyCallback } from './signatures.js';
import { walletStore } from './store.js';

const playerId = /^lb_[a-f0-9]{32}$/;
const eventTypes = new Set(['session.started', 'session.ended', 'round.completed']);

function field(value, max = 255) {
  return typeof value === 'string' && value.length > 0 && value.length <= max && !/[\x00-\x1f\x7f]/.test(value);
}

function cents(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || !/^-?\d+(?:\.\d{1,2})?$/.test(String(amount))) {
    throw new HttpError(400, 'invalid amount');
  }
  const converted = Math.round(amount * 100);
  if (!Number.isSafeInteger(converted) || Math.abs(converted) > 1000000000000) throw new HttpError(400, 'invalid amount');
  return converted;
}

export function displayBalance(centsValue) {
  if (!Number.isSafeInteger(centsValue) || centsValue < 0) throw new HttpError(503, 'invalid stored balance');
  return (centsValue / 100).toFixed(2);
}

export function walletHandlers({ env = process.env, getStore = () => walletStore(env) } = {}) {
  return {
    user: route('GET', async (request) => {
      const key = sandboxKey(env);
      const query = new URL(request.url).searchParams;
      const username = query.get('username');
      const currency = query.get('currency');
      if (query.getAll('username').length !== 1 || query.getAll('currency').length > 1 || !playerId.test(username ?? '')) {
        throw new HttpError(400, 'invalid username');
      }
      const db = getStore();
      await verifyCallback(request, username, key, db);
      const player = await db.lookup(username);
      if (!player || (currency && player.currency !== currency)) throw new HttpError(404, 'unknown user');
      return response({ username, balance: displayBalance(player.balance_cents), currency: player.currency });
    }),

    balance: route('POST', async (request) => {
      const key = sandboxKey(env);
      const { bytes, payload: p } = await readJson(request);
      if (p.sandbox !== true) throw new HttpError(403, 'sandbox requests only');
      if (!playerId.test(p.username ?? '') || !field(p.transaction_id) || !field(p.game) || !field(p.game_category)) {
        throw new HttpError(400, 'invalid transaction');
      }
      const amount = cents(p.amount);
      const signature = hmac(key, p.username + String(p.amount) + p.game + p.game_category + p.transaction_id);
      if (!validDigest(signature, p.signature)) throw new HttpError(401, 'invalid movement signature');
      const roundId = p.round_id ?? p.transaction_id;
      if (!field(roundId) || (p.currency != null && !/^[A-Z]{3,8}$/.test(p.currency))) {
        throw new HttpError(400, 'invalid round or currency');
      }
      const type = p.type ?? 'round';
      if (!['round', 'bet', 'win', 'refund'].includes(type) ||
        (type === 'bet' && amount >= 0) || ((type === 'win' || type === 'refund') && amount < 0)) {
        throw new HttpError(400, 'invalid movement type');
      }
      const grossBet = p.bet_amount == null ? null : cents(p.bet_amount);
      const grossWin = p.win_amount == null ? null : cents(p.win_amount);
      if (grossBet < 0 || grossWin < 0 || (grossBet !== null && grossWin !== null && grossWin - grossBet !== amount)) {
        throw new HttpError(400, 'invalid turnover');
      }

      const db = getStore();
      await verifyCallback(request, bytes, key, db);
      const result = await db.apply({
        username: p.username,
        transaction_id: p.transaction_id,
        amount_cents: amount,
        round_id: roundId,
        type,
        round_end: p.round_end === true,
        game: p.game,
        game_id: Number.isSafeInteger(p.game_id) && p.game_id > 0 ? p.game_id : null,
        provider: field(p.provider_id) ? p.provider_id : p.game_category,
        currency: p.currency ?? null,
        bet_cents: grossBet,
        win_cents: grossWin,
      });
      if (result?.status === 'unknown_user') throw new HttpError(404, 'unknown user');
      if (result?.status === 'conflict') throw new HttpError(409, 'transaction conflict');
      if (result?.status === 'insufficient') throw new HttpError(400, 'insufficient balance');
      if (result?.status !== 'ok') throw new HttpError(503, 'sandbox wallet database unavailable');
      return response({ status: 'ok', balance: displayBalance(result.balance_cents), ...(result.duplicate && { duplicate: true }) });
    }),

    webhook: route('POST', async (request) => {
      const key = env.BIGBANG_WEBHOOK_SECRET;
      if (!key || !env.BIGBANG_WEBHOOK_SIGNATURE_HEADER) throw new HttpError(503, 'sandbox webhook is not configured');
      const { bytes, payload } = await readJson(request);
      const signature = request.headers.get(env.BIGBANG_WEBHOOK_SIGNATURE_HEADER)?.replace(/^sha256=/i, '');
      if (!validDigest(hmac(key, bytes), signature)) throw new HttpError(401, 'invalid webhook signature');
      const event = payload.event ?? payload.type;
      if (!eventTypes.has(event)) throw new HttpError(400, 'unsupported webhook event');
      const data = payload.data ?? payload;
      if (payload.sandbox === false || data.sandbox === false) throw new HttpError(403, 'sandbox requests only');
      const db = getStore();
      const username = data.username ?? data.user_token;
      if (payload.sandbox !== true && data.sandbox !== true &&
        (!playerId.test(username ?? '') || !await db.lookup(username))) throw new HttpError(403, 'sandbox event not verified');
      const sessionId = field(data.session_id) ? data.session_id : null;
      const roundId = field(data.round_id) ? data.round_id : null;
      const entityId = event === 'round.completed' ? roundId : sessionId;
      const id = field(payload.event_id) ? payload.event_id : entityId ?? payloadId(bytes);
      const inserted = await db.event(event + ':' + id, { event, session_id: sessionId, round_id: roundId });
      return response({ status: 'ok', ...(!inserted && { duplicate: true }) });
    }),
  };
}

