import { HttpError } from './http.js';

export function walletMode(env = process.env) {
  return env.BIGBANG_WALLET_MODE === 'seamless' ? 'seamless' : 'demo';
}

export function walletStore(env = process.env, fetcher = fetch) {
  const { BIGBANG_DATABASE_URL: base, BIGBANG_DATABASE_KEY: key } = env;
  if (!base || !key || !base.startsWith('https://')) throw new HttpError(503, 'sandbox wallet database is not configured');
  const url = new URL(base);
  if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new HttpError(503, 'sandbox wallet database is not configured');
  }

  async function rpc(name, body) {
    const response = await fetcher(new URL('/rest/v1/rpc/lotobet_bigbang_' + name, url), {
      method: 'POST',
      headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      redirect: 'error',
      signal: AbortSignal.timeout(5500),
    });
    if (!response.ok) throw new HttpError(503, 'sandbox wallet database unavailable');
    return response.json();
  }

  return {
    claimNonce: (nonce, expires) => rpc('claim_nonce', { p_nonce: nonce, p_expires: expires }),
    createPlayer: (player, currency) => rpc('create_player', { p_player: player, p_currency: currency }),
    lookup: (player) => rpc('lookup_player', { p_player: player }),
    apply: (movement) => rpc('apply_movement', { movement }),
    history: (player) => rpc('history', { p_player: player }),
    event: (id, payload) => rpc('event', { p_id: id, p_payload: payload }),
  };
}

