import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import { csaClient, credentials, officialApi, readGames, signedRequest } from './client.js';
import { csaWallet } from './wallet.js';
import { catalogView, defaultSettings, validatedSettings } from '../platform/catalog.js';

const config = { id: 'unit-key', secret: 'unit-secret', base: officialApi };
const now = 1764075600000;

test('signs the exact outbound method, path, query, and UTF-8 JSON bytes', () => {
  const [url, request] = signedRequest(config, 'POST', '/demo?language=tr', { name: 'Mərc' }, now);
  assert.equal(url.href, officialApi + '/demo?language=tr');
  assert.equal(request.body, '{"name":"Mərc"}');
  assert.equal(request.headers['X-Key-Id'], config.id);
  assert.equal(request.headers['X-Signature'], createHmac('sha256', config.secret)
    .update('1764075600\nPOST\n/v1/demo?language=tr\n{"name":"Mərc"}').digest('hex'));
  assert.throws(() => credentials({ CSA_KEY_ID: 'key', CSA_KEY_SECRET: 'secret', CSA_API_BASE_URL: 'https://example.com/v1' }));
});

test('launches demos exclusively and rejects a live-mode or foreign launch URL', async () => {
  const calls = [];
  const client = csaClient(config, async (url, init) => {
    calls.push([url.pathname, JSON.parse(init.body)]);
    return Response.json({ launch_url: officialApi.replace('/v1', '/play/s123') });
  });
  const options = { id: 'game-1', language: 'tr', device: 'mobile', returnUrl: 'https://lotobet.vercel.app/games' };
  assert.equal((await client.demo(options)).mode, 'sandbox-demo');
  assert.deepEqual(calls, [['/v1/demo', { game_id: 'game-1', lang: 'tr', device: 'mobile', return_url: options.returnUrl }]]);
  for (const payload of [{ launch_url: 'https://example.com/play/s123' }, { demo: false, launch_url: officialApi.replace('/v1', '/play/s123') }]) {
    await assert.rejects(csaClient(config, async () => Response.json(payload)).demo(options));
  }
});

test('CSA catalog retains opaque IDs and requires provider demo support even after admin edits', async () => {
  const studio = { studio: 'pragmaticplay', studio_name: 'Pragmatic Play', category: 'slots' };
  const catalog = await readGames({ games: async () => ({ games: [
    { ...studio, game_id: 'x1', name: 'Sweet Bonanza', demo: 1, images: { portrait: 'https://cdn.example.org/art' } },
    { ...studio, game_id: 'x2', name: 'Gates of Olympus', demo: false },
    { ...studio, game_id: 'x1', name: 'Duplicate' },
  ] }) });
  assert.deepEqual(catalog.demoFlags, { enabled: 1, disabled: 1, missing: 0, unrecognized: 0 });
  const settings = validatedSettings({ ...defaultSettings, revision: 0, gameOverrides: { 'csa-x2': { unavailable: false } } });
  const home = catalogView(catalog, settings, new URLSearchParams('scope=home'));
  assert.deepEqual(home.sections[0].gameIds, ['csa-x1', 'csa-x2']);
  assert.equal(home.games.find(game => game.id === 'csa-x2').unavailable, true);
  assert.equal(home.games[0].thumbnail, 'https://cdn.example.org/art');
});

test('accepts signed raw bytes and rejects bad signatures, old timestamps, and invalid money values', async () => {
  const calls = [];
  const route = csaWallet({ config: () => config, enabled: () => true, db: () => ({
    rpc: async (name, args) => { calls.push([name, args]); return { status: 'OK', balance: 1000 }; },
  }) });
  const message = { type: 'credit', transaction_id: 'tx-1', player_id: 'wallet-fixture', currency: 'JPY',
    amount: 5, rollback: true, reason: 'new reason' };
  const body = JSON.stringify(message, null, 2);
  const request = (raw, { age = 0, signed = raw } = {}) => {
    const timestamp = String(Math.floor(Date.now() / 1000) - age);
    return new Request('https://lotobet.vercel.app/api/csa/wallet', { method: 'POST', body: raw, headers: {
      'content-type': 'application/json', 'x-csa-key-id': config.id, 'x-csa-timestamp': timestamp,
      'x-csa-signature': createHmac('sha256', config.secret).update(timestamp + '.' + signed).digest('hex'),
    } });
  };
  const success = await route.fetch(request(body));
  assert.equal(success.status, 200);
  assert.deepEqual(await success.json(), { status: 'OK', balance: 1000 });
  assert.equal(calls[0][1].p_amount, 5);
  assert.equal(calls[0][1].p_rollback, true);
  for (const invalid of [request(body, { signed: body + ' ' }), request(body, { age: 61 }),
    request(JSON.stringify({ ...message, amount: 2.5 }))]) {
    assert.deepEqual(await (await route.fetch(invalid)).json(), { status: 'ERROR' });
  }
  assert.equal(calls.length, 1);
});
