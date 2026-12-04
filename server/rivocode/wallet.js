import { timingSafeEqual } from 'node:crypto';
import { response, route } from '../bigbang/http.js';
import { platformDatabase } from '../platform/database.js';
import { rivoConfig, rivoWalletTestEnabled, signFields } from './client.js';

const maxBody = 16_384;
const safeId = /^[A-Za-z0-9_.:@-]{1,160}$/;
const headers = ['X-Merchant-Id', 'X-Timestamp', 'X-Nonce'];

export function callbackFields(request, body, config, now = Date.now()) {
  const signed = Object.fromEntries(headers.map(key => [key, request.headers.get(key)]));
  const timestamp = signed['X-Timestamp'];
  const nonce = signed['X-Nonce'];
  const signature = request.headers.get('X-Sign');
  if (signed['X-Merchant-Id'] !== config.merchant || !/^\d{10}$/.test(timestamp ?? '') ||
    Math.abs(Math.floor(now / 1000) - Number(timestamp)) > 300 || !safeId.test(nonce ?? '') ||
    !/^[0-9a-f]{40}$/.test(signature ?? '')) return null;
  const fields = Object.create(null);
  for (const [key, value] of [...new URL(request.url).searchParams, ...new URLSearchParams(body)]) {
    if (!/^[a-z][a-z0-9_]{0,79}$/.test(key) || Object.hasOwn(fields, key) || value.length > 1024) return null;
    fields[key] = value;
  }
  const expected = signFields(config.secret, { ...fields, ...signed });
  if (!timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expected, 'hex'))) return null;
  return { ...fields, nonce };
}

export function walletArgs(f) {
  if (!['bet', 'win', 'rollback'].includes(f.action) || !/^rivo-test-/.test(f.player_id ?? '') ||
    ![f.transaction_id, f.player_id, f.session_id, f.round_id, f.game_uuid].every(value => typeof value === 'string' && safeId.test(value)) ||
    !/^clone-[A-Za-z0-9_-]{1,80}$/.test(f.game_uuid) || !/^[A-Z]{3}$/.test(f.currency ?? '') ||
    !/^\d{1,12}(?:\.\d{1,4})?$/.test(f.amount ?? '') ||
    (f.action === 'rollback' && (!safeId.test(f.bet_transaction_id ?? '') || f.transaction_id !== 'rb_' + f.bet_transaction_id))) return null;
  return {
    p_action: f.action, p_transaction: f.transaction_id, p_player: f.player_id, p_session: f.session_id,
    p_round: f.round_id, p_game: f.game_uuid, p_currency: f.currency, p_amount: f.amount,
    p_bet: f.action === 'rollback' ? f.bet_transaction_id : null, p_nonce: f.nonce,
  };
}

async function formBody(request, signal) {
  if (!request.body || Number(request.headers.get('content-length')) > maxBody) return null;
  const reader = request.body.getReader();
  const abort = () => reader.cancel().catch(() => {});
  signal.addEventListener('abort', abort, { once: true });
  try {
    const chunks = [];
    let length = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBody) { void abort(); return null; }
      chunks.push(value);
    }
    return signal.aborted ? null : new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks));
  } finally {
    signal.removeEventListener('abort', abort);
  }
}

export function rivoWallet({ getConfig = rivoConfig, getDb = platformDatabase,
  testEnabled = rivoWalletTestEnabled,
  configuredUrl = () => process.env.RIVOCODE_WALLET_URL } = {}) {
  const fail = (status, error_code) => response({ ok: false, error_code }, status);
  return route('POST', async request => {
    if (!testEnabled()) return fail(503, 'WALLET_UNAVAILABLE');
    const url = new URL(request.url);
    if (configuredUrl() !== url.origin + url.pathname) return fail(503, 'WALLET_UNAVAILABLE');
    const deadline = performance.now() + 1650;
    if (request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/x-www-form-urlencoded') {
      return fail(415, 'BAD_REQUEST');
    }
    try {
      const signal = AbortSignal.timeout(1400);
      const body = await formBody(request, signal);
      if (body === null) return fail(signal.aborted ? 503 : 400, 'BAD_REQUEST');
      const fields = callbackFields(request, body, getConfig());
      if (!fields) return fail(401, 'BAD_SIGNATURE');
      const args = walletArgs(fields);
      if (!args) return fail(400, 'BAD_REQUEST');
      const remaining = Math.floor(deadline - performance.now());
      if (remaining < 100) return fail(503, 'WALLET_UNAVAILABLE');
      let timer;
      const result = await Promise.race([
        getDb().rpc('rivo_test_wallet', args, remaining),
        new Promise(resolve => { timer = setTimeout(resolve, remaining, null); }),
      ]).finally(() => clearTimeout(timer));
      if (result?.ok === true && Number.isFinite(Number(result.balance)) && result.balance != null) {
        return response({ ok: true, balance: Number(result.balance) });
      }
      const code = result?.error_code ?? 'WALLET_UNAVAILABLE';
      return fail(args.p_action === 'bet' && ['INSUFFICIENT_FUNDS', 'PLAYER_NOT_FOUND', 'INVALID_TOKEN', 'NONCE_REUSED'].includes(code) ? 200 : 503, code);
    } catch {
      return fail(503, 'WALLET_UNAVAILABLE');
    }
  });
}
