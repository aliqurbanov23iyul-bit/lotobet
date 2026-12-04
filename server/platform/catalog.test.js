import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogView, defaultSettings, validatedSettings, visibleCatalog, withRivoSections } from './catalog.js';
import launch from '../../api/games/launch.js';
import wallet from '../../api/wallet/session.js';
import { rivoPublicCatalog } from '../rivocode/client.js';
import { requireUser } from './session.js';

const games = [
  { id: 1, title: 'A different title', provider: 'Pragmatic', gameType: 'slot' },
  { id: 2, title: 'Sweet Bonanza 1000', provider: 'Pragmatic', gameType: 'slot' },
  { id: 6, title: 'Gates of Olympus 1000', provider: 'Pragmatic', gameType: 'slot' },
  { id: 7, title: 'Sweet Bonanza', provider: 'Pragmatic', gameType: 'slot' },
  { id: 3, title: 'Gates of Olympus', provider: 'Pragmatic', gameType: 'slot' },
  { id: 4, title: 'Crash Test', provider: 'Spribe', gameType: 'crash' },
  { id: 5, title: 'New provider title', provider: 'PGSoft', isNew: true },
  { id: 219367, title: 'Le Viking', provider: 'Hacksaw' },
];
const catalog = { games, providers: [...new Set(games.map(g => g.provider))].map(slug => ({ slug, name: slug })) };

test('home gives only requested sections and orders real Pragmatic games by title priority', () => {
  const settings = validatedSettings({ ...defaultSettings, revision: 0 });
  const home = catalogView(catalog, settings, new URLSearchParams('scope=home'));
  assert.deepEqual(home.sections.map(section => section.id), ['pragmatic', 'popular', 'pg-soft', 'crash', 'hacksaw', 'new', 'all']);
  assert.deepEqual(home.sections[0].gameIds, [3, 7, 6, 2, 1]);
  assert.equal(home.games.find(g => g.id === 219367).unavailable, true);
});

test('home caps each row while honoring reordering, pinned IDs, hiding, provider disable and cover overrides', () => {
  const [first, second] = defaultSettings.sections;
  const settings = validatedSettings({
    revision: 2,
    sections: [{ ...second, limit: 1, gameIds: [3] }, { ...first, gameIds: [1, 3], limit: 2 }],
    disabledProviders: ['Spribe'],
    gameOverrides: { 2: { hidden: true }, 1: { cover: 'https://cdn.example.test/one.webp', featured: true } },
  });
  const home = catalogView(catalog, settings, new URLSearchParams('scope=home'));
  assert.deepEqual(home.sections.map(s => s.gameIds), [[3], [1, 3]]);
  assert.deepEqual(home.games.map(g => g.id), [1, 3]);
  assert.equal(home.games[0].thumbnail, 'https://cdn.example.test/one.webp');
  assert.equal(visibleCatalog(catalog, settings).games.some(g => g.id === 4), false);
  assert.equal(catalogView(catalog, settings, new URLSearchParams('game=2')).games.length, 0);
  assert.throws(() => validatedSettings({ ...settings, gameOverrides: { 1: { cover: 'javascript:alert(1)' } } }), { status: 400 });
});

test('administrator verification uses protected metadata and requires a confirmed cookie session', async () => {
  const request = new Request('https://lotobet.test/api/admin/catalog', { headers: { cookie: '__Host-lotobet-access=verified.token.example' } });
  const verified = { id: 'account', email_confirmed_at: 'confirmed', user_metadata: { lotobet_role: 'admin' } };
  const auth = user => ({ auth: async () => ({ ok: true, data: user }) });
  await assert.rejects(requireUser(request, auth(verified), true), { status: 403 });
  await assert.rejects(requireUser(request, auth({ ...verified, email_confirmed_at: null }), true), { status: 401 });
  await assert.rejects(requireUser(new Request(request.url), auth(verified)), { status: 401 });
  assert.equal((await requireUser(request, auth({ ...verified, app_metadata: { lotobet_role: 'admin' } }), true)).id, 'account');
});

test('RivoCode home puts Pragmatic first and publishes only approved original covers', () => {
  const game = { id: 'rivo-spin', title: 'Gates of Olympus', provider: 'pragmaticplay', thumbnail: 'https://assets.example/original.webp' };
  const catalog = { games: [game], providers: [{ slug: game.provider, name: 'Pragmatic Play' }] };
  const saved = { ...defaultSettings, source: 'bigbang', sections: [...defaultSettings.sections].reverse(),
    gameOverrides: { [game.id]: { cover: 'https://assets.example/override.webp' } } };
  const view = env => catalogView(rivoPublicCatalog(catalog, env), withRivoSections(saved, catalog), new URLSearchParams('scope=home'));
  assert.equal(view({}).sections[0].id, 'pragmatic');
  assert.equal(view({}).games[0].thumbnail, null);
  assert.equal(view({ RIVOCODE_PUBLIC_IMAGES_APPROVED: 'true' }).games[0].thumbnail, game.thumbnail);
});

test('removed CSA and invalid provider IDs cannot reach the launch providers', async () => {
  const url = 'https://lotobet.test/api/games/launch';
  for (const gameId of ['bigbang-invalid', 'csa-old']) {
    const request = new Request(url, { method: 'POST', headers: { origin: new URL(url).origin,
      'content-type': 'application/json' }, body: JSON.stringify({ gameId }) });
    assert.equal((await launch.fetch(request)).status, 404);
  }
});

test('the shared wallet route preserves its methods and dispatches the sandbox API', async () => {
  const base = 'https://lotobet.test/api/wallet/session';
  const post = url => new Request(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
  assert.equal((await wallet.fetch(post(base))).status, 405);
  assert.equal((await wallet.fetch(post(base + '?scope=payments'))).status, 403);
});

