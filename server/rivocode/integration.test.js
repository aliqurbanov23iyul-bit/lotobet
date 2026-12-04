import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import { readRivoCatalog, rivoClient, rivoPublicCatalog, signedHeaders } from './client.js';
import { rivoWallet } from './wallet.js';

const config = { merchant: 'CLN_TEST', secret: 'fixture-test-secret', base: 'https://api.rivocode.com/clone' };
const walletUrl = 'https://lotobet.vercel.app/api/rivocode/wallet';

test('RivoCode signs parsed values in byte order and pages only genuine catalog rows', async () => {
  const canonical = 'X-Merchant-Id=CLN_TEST&X-Nonce=fixture&X-Timestamp=1760180000&balance=150&name=a%20b!';
  const headers = signedHeaders(config, { name: 'a b!', balance: 150.00, rtp: null }, 1760180000000, 'fixture');
  assert.equal(headers['X-Sign'], createHmac('sha1', config.secret).update(canonical).digest('hex'));
  const visited = [];
  const catalog = await readRivoCatalog({
    providers: async () => ({ items: [{ code: 'pragmatic', label: 'Pragmatic Play' }] }),
    games: async page => {
      visited.push(page);
      return { _meta: { pageCount: 2 }, items: [
        { uuid: 'clone-g' + page, slug: 'g' + page, name: 'Fixture ' + page, provider: 'Pragmatic Play',
          image_portrait: page === 1 ? 'javascript:invalid' : '', image: page === 1 ? 'https://assets.rivocode.com/fixture.webp' : '',
          image_landscape: 'https://assets.rivocode.com/landscape.webp', type: 'slots' },
        { uuid: 'invalid', name: 'Invalid' },
      ] };
    },
  });
  assert.deepEqual(visited, [1, 2]);
  assert.deepEqual(catalog.games.map(game => game.id), ['rivo-g1', 'rivo-g2']);
  assert.equal(catalog.providers[0].slug, 'pragmatic');
  assert.deepEqual(catalog.games.map(game => game.thumbnail), [
    'https://assets.rivocode.com/fixture.webp', 'https://assets.rivocode.com/landscape.webp',
  ]);
});

test('RivoCode only calls the free demo route and sends no balance or signed secret', async () => {
  const client = rivoClient(config, async (url, init) => {
    assert.equal(url.pathname, '/clone/v1/native/g123/launch-demo');
    assert.equal(url.search, '?lang=en');
    assert.equal(init.headers['X-Sign'], undefined);
    return Response.json({ url: 'https://play.rivocode.com/demo/g123' });
  }, { RIVOCODE_DEMO_HOST: 'another.example, play.rivocode.com' });
  assert.equal((await client.demo('g123', 'en')).mode, 'sandbox-demo');
});

test('RivoCode refuses demo URLs outside the confirmed hostnames', async () => {
  const send = async () => Response.json({ url: 'https://other.rivocode.com/demo/game' });
  await assert.rejects(rivoClient(config, send, {}).demo('game', 'en'), { status: 503 });
  await assert.rejects(rivoClient(config, send, { RIVOCODE_DEMO_HOST: 'play.rivocode.com' }).demo('game', 'en'), { status: 502 });
});

test('wallet accepts signed form fields and rejects ambiguous or tampered callbacks', async () => {
  let writes = 0;
  const wallet = rivoWallet({ getConfig: () => config, testEnabled: () => true, configuredUrl: () => walletUrl,
    getDb: () => ({ rpc: async (name, args) => {
      writes++;
      assert.equal(name, 'rivo_test_wallet');
      assert.equal(args.p_amount, '2.5');
      return { ok: true, balance: 7.5 };
    } }),
  });
  const fields = { action: 'bet', transaction_id: 'tx1', player_id: 'rivo-test-player', session_id: 'session',
    round_id: 'round', game_uuid: 'clone-game', currency: 'AZN', amount: '2.5' };
  const form = new URLSearchParams(fields).toString();
  const request = (body, time = Date.now()) => new Request(walletUrl, { method: 'POST', body,
    headers: { ...signedHeaders(config, fields, time), 'content-type': 'application/x-www-form-urlencoded' },
  });
  assert.deepEqual(await (await wallet.fetch(request(form))).json(), { ok: true, balance: 7.5 });
  assert.equal((await wallet.fetch(request(form + '&amount=2.5'))).status, 401);
  assert.equal((await wallet.fetch(request(form.replace('2.5', '25')))).status, 401);
  assert.equal((await wallet.fetch(request(form, Date.now() - 301_000))).status, 401);
  assert.equal(writes, 1);
});

test('RivoCode only advertises approved and explicitly verified demos', () => {
  const catalog = { games: [{ id: 'rivo-spin', thumbnail: 'https://example.com/cover.jpg' },
    { id: 'rivo-live', thumbnail: 'https://example.com/live.jpg', unavailable: true }], providers: [] };
  assert.equal(rivoPublicCatalog(catalog, {}).games[0].thumbnail, null);
  assert.ok(rivoPublicCatalog(catalog, {}).games.every(game => game.unavailable));
  const env = { RIVOCODE_PUBLIC_DEMO_APPROVED: 'true', RIVOCODE_VERIFIED_DEMO_SLUGS: 'spin,live' };
  assert.equal(rivoPublicCatalog(catalog, env).games[0].unavailable, true);
  const [demo, live] = rivoPublicCatalog(catalog, { ...env, RIVOCODE_DEMO_HOST: 'play.rivocode.com' }).games;
  assert.equal(demo.unavailable, false);
  assert.equal(demo.thumbnail, null);
  assert.equal(live.unavailable, true);
  const [imageOnly, unapproved] = rivoPublicCatalog(catalog, { RIVOCODE_APPROVED_IMAGE_SLUGS: 'spin' }).games;
  assert.equal(imageOnly.thumbnail, catalog.games[0].thumbnail);
  assert.equal(imageOnly.unavailable, true);
  assert.equal(unapproved.thumbnail, null);
});
