import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hmac } from './signatures.js';
import { launchProviderGame, providerRequest, readCatalog } from './provider.js';
import { walletHandlers } from './wallet.js';

const key = 'ek_test_fixture';
const webhookKey = 'local-webhook-fixture';
const env = {
  BIGBANG_API_KEY: key,
  BIGBANG_WEBHOOK_SECRET: webhookKey,
  BIGBANG_WEBHOOK_SIGNATURE_HEADER: 'x-test-webhook-signature',
};
const player = 'lb_' + 'a'.repeat(32);
const base = 'https://lotobet.example/api';
let nonceSequence = 0;

function signedRequest(path, body, nonce = (++nonceSequence).toString(16).padStart(32, '0')) {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const raw = body ? JSON.stringify(body) : new URL(base + path).searchParams.get('username');
  const headers = {
    'x-nonce': nonce,
    'x-timestamp': timestamp,
    'x-signature': hmac(key, timestamp + '.' + nonce + '.', raw),
    ...(body && { 'content-type': 'application/json', 'x-body-signature': hmac(key, raw) }),
  };
  return new Request(base + path, { method: body ? 'POST' : 'GET', headers, ...(body && { body: raw }) });
}

function movement(overrides = {}) {
  const p = { username: player, amount: -2.5, game: 'Example', game_category: 'Core', transaction_id: 'tx-1',
    type: 'bet', round_id: 'r1', sandbox: true, round_end: false, ...overrides };
  p.signature = hmac(key, p.username + String(p.amount) + p.game + p.game_category + p.transaction_id);
  return p;
}

test('catalog uses paged Core rows and returns genuine provider metadata', async () => {
  const seen = [];
  const requestProvider = async (path) => {
    seen.push(path);
    if (path === '/categories') return { data: [
      { slug: 'Core', name: 'Core studio', tier: 'standard' },
      { slug: 'Paid', name: 'Paid', tier: 'premium' },
    ] };
    if (path.endsWith('offset=0')) return {
      data: [{ id: 1, title: 'One', category: 'Core', tier: 'standard', thumbnail: 'https://bigbangcasino.bet/one.webp' }],
      pagination: { total: 3 },
    };
    return { data: [
      { id: 2, title: 'Two', category: 'Core', tier: 'standard', game_type: 'crash' },
      { id: 3, title: 'Paid', category: 'Paid', tier: 'premium' },
    ], pagination: { total: 3 } };
  };
  const catalog = await readCatalog(requestProvider);
  assert.deepEqual(catalog.games.map((game) => game.id), [1, 2]);
  assert.equal(catalog.providers[0].name, 'Core studio');
  assert.equal(catalog.games[0].thumbnail, 'https://bigbangcasino.bet/one.webp');
  assert.equal(catalog.games[1].gameType, 'crash');
  assert.ok(seen.some((path) => path.includes('type=standard') && path.endsWith('offset=1')));
});

test('refuses live keys and accepts only authenticated provider URLs', async () => {
  await assert.rejects(providerRequest('/games', undefined, {
    env: { BIGBANG_API_KEY: 'live-example' }, fetcher: () => assert.fail('live key sent'),
  }), { status: 503 });
  const params = { gameId: 1, language: 'az', returnUrl: 'https://lotobet.example/games' };
  const launched = await launchProviderGame(params, async (path, body) => {
    assert.equal(path, '/games/launch');
    assert.equal(body.demo, true);
    assert.equal(body.user_token, undefined);
    return { demo: true, game_url: 'https://bigbangcasino.bet/demo/game?currency=EUR' };
  });
  assert.equal(launched.currency, 'EUR');
  await assert.rejects(launchProviderGame(params, async () => ({ demo: true, game_url: 'https://unrelated.test/game' })),
    { status: 502 });
});

test('wallet rejects unsigned requests and lookup replays', async () => {
  const seen = new Set();
  const store = {
    async claimNonce(nonce) { if (seen.has(nonce)) return false; seen.add(nonce); return true; },
    async lookup(id) { return id === player ? { currency: 'COIN', balance_cents: 1000 } : null; },
  };
  const { user } = walletHandlers({ env, getStore: () => store });
  const path = '/wallet/user?username=' + player;
  assert.equal((await user.fetch(new Request(base + path))).status, 401);
  const req = signedRequest(path);
  assert.deepEqual(await (await user.fetch(req)).json(), { username: player, balance: '10.00', currency: 'COIN' });
  assert.equal((await user.fetch(req)).status, 409);
});

test('balance endpoint enforces signatures and preserves zero closes and duplicates', async () => {
  const recorded = [];
  const store = {
    async claimNonce() { return true; },
    async apply(m) {
      if (m.transaction_id === 'tx-zero' && recorded.some((row) => row.transaction_id === 'tx-zero')) {
        return { status: 'ok', balance_cents: 750, duplicate: true };
      }
      recorded.push(m);
      return m.transaction_id === 'tx-too-high' ? { status: 'insufficient' } : { status: 'ok', balance_cents: 750 };
    },
  };
  const { balance } = walletHandlers({ env, getStore: () => store });
  const url = '/wallet/balance';
  assert.equal((await balance.fetch(signedRequest(url, movement({ sandbox: false })))).status, 403);
  assert.equal((await balance.fetch(signedRequest(url, { ...movement(), signature: '0'.repeat(64) }))).status, 401);
  assert.equal((await balance.fetch(signedRequest(url, movement({ amount: -0.001 })))).status, 400);
  const forged = signedRequest(url, movement());
  forged.headers.set('x-body-signature', '0'.repeat(64));
  assert.equal((await balance.fetch(forged)).status, 401);
  const first = await balance.fetch(signedRequest(url, movement()));
  assert.equal((await first.json()).balance, '7.50');
  const zero = movement({ transaction_id: 'tx-zero', type: 'win', amount: 0, round_end: true });
  assert.equal((await balance.fetch(signedRequest(url, zero))).status, 200);
  assert.deepEqual(await (await balance.fetch(signedRequest(url, zero))).json(),
    { status: 'ok', balance: '7.50', duplicate: true });
  assert.equal((await balance.fetch(signedRequest(url, movement({ transaction_id: 'tx-too-high', amount: -9000 })))).status, 400);
  assert.equal(recorded[0].amount_cents, -250);
  assert.equal(recorded[1].amount_cents, 0);
  assert.equal(recorded[1].round_end, true);
});

test('webhook verifies a separate secret and records events without affecting balance', async () => {
  const events = new Set();
  const store = { async event(id) { if (events.has(id)) return false; events.add(id); return true; } };
  const { webhook } = walletHandlers({ env, getStore: () => store });
  const send = (data, key) => {
    const body = JSON.stringify(data);
    return webhook.fetch(new Request(base + '/webhook', { method: 'POST',
      headers: { 'content-type': 'application/json', 'x-test-webhook-signature': hmac(key, body) }, body }));
  };
  const p = { event: 'session.started', sandbox: true, data: { session_id: 'session-1' } };
  assert.equal((await send(p, key)).status, 401);
  assert.equal((await send({ ...p, sandbox: false }, webhookKey)).status, 403);
  for (const event of ['session.started', 'session.ended', 'round.completed']) {
    assert.equal((await send({ ...p, event }, webhookKey)).status, 200);
  }
  assert.deepEqual(await (await send(p, webhookKey)).json(), { status: 'ok', duplicate: true });
});

