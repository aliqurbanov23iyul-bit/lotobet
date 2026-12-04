import assert from 'node:assert/strict';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { migrationQuery } from './neon.js';
import { neonSessionPost, neonUser, provisionNeonAdmin } from './neon-auth.js';

test('Neon schema migrates idempotently and protects accounts, admin rotation, wheel and wallet', async () => {
  const pg = new PGlite();
  const oldPassword = process.env.ADMIN_INITIAL_PASSWORD;
  const oldEmail = process.env.ADMIN_EMAIL;
  try {
    await pg.exec(migrationQuery());
    await pg.exec(migrationQuery());
    const db = {
      query: async (query, bindings) => (await pg.query(query, bindings)).rows,
      rpc: async (fn, args) => {
        const params = Object.keys(args).map((key, i) => key + ' => $' + (i + 1)).join(', ');
        return (await pg.query('select lotobet_neon.lotobet_' + fn + '(' + params + ') as result', Object.values(args))).rows[0].result;
      },
    };
    process.env.ADMIN_INITIAL_PASSWORD = 'Temporary fixture only 123!';
    process.env.ADMIN_EMAIL = 'operator@example.test';
    const call = (payload, token = '') => neonSessionPost(new Request('https://example.test'), payload, db, {
      cookieToken: () => token, profile: async user => ({ name: user.user_metadata.username }),
    });
    const signup = { action: 'register', email: 'fixture@example.test', username: 'tester123',
      password: 'Fixture only 123!', acceptTerms: true, confirmAge18: true };
    const tokenFrom = result => result.headers.get('set-cookie').split(';')[0].split('=')[1];
    await assert.rejects(call({ ...signup, username: 'Admin' }), { status: 400 });
    await assert.rejects(call({ ...signup, email: process.env.ADMIN_EMAIL }), { status: 400 });
    assert.equal((await call(signup)).status, 201);
    const playerLogin = { action: 'login', email: signup.email, password: signup.password };
    const player = await call(playerLogin);
    assert.equal((await player.json()).user.name, 'tester123');
    const playerToken = tokenFrom(player);
    delete process.env.ADMIN_EMAIL;
    assert.equal(await provisionNeonAdmin(db, { ADMIN_INITIAL_PASSWORD: '12345678' }), false);
    const first = await call({ action: 'login', username: 'admin', password: process.env.ADMIN_INITIAL_PASSWORD, admin: true });
    const token = tokenFrom(first);
    assert.equal((await first.json()).passwordChangeRequired, true);
    assert.equal((await neonUser(db, token)).app_metadata.lotobet_password_change_required, true);
    assert.equal((await neonUser(db, token)).email, '');
    assert.match(first.headers.get('set-cookie'), /Secure; HttpOnly; SameSite=Lax; Max-Age=600/);
    await assert.rejects(call({ action: 'change-initial', password: process.env.ADMIN_INITIAL_PASSWORD }, token), { status: 422 });
    assert.equal((await call({ action: 'change-initial', password: 'Updated fixture only 123!' }, token)).status, 200);
    assert.equal(await neonUser(db, token), null);
    assert.equal((await (await call({ action: 'login', email: 'admin', password: 'Updated fixture only 123!', admin: true })).json()).user.name, 'admin');

    const [actor] = await db.query("select id from lotobet_neon.users where username = 'admin'");
    const [target] = await db.query("select id from lotobet_neon.users where username = 'tester123'");
    const adjustment = { p_actor: actor.id, p_action: 'adjust_virtual', p_target: target.id,
      p_change: 1700, p_enabled: null, p_settings: null, p_request: 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa' };
    assert.equal((await db.rpc('account_snapshot', { p_user: target.id })).virtual_cents, 0);
    assert.equal((await db.rpc('admin_mutate', adjustment)).ok, true);
    assert.equal((await db.rpc('admin_mutate', adjustment)).ok, true);
    const wallet = await db.rpc('account_snapshot', { p_user: target.id });
    assert.equal(wallet.virtual_cents, 1700);
    assert.equal(wallet.wheel_eligible, true);
    const wheel = await db.rpc('wheel_spin', { p_user: target.id, p_request: 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb', p_roll: 0 });
    assert.equal(wheel.virtual_cents, 6700);
    await assert.rejects(db.rpc('admin_overview', { p_actor: target.id, p_search: '', p_offset: 0 }), { code: '42501' });
    const blocked = await db.rpc('admin_mutate', { ...adjustment, p_action: 'block_user', p_change: null,
      p_enabled: true, p_request: 'cccccccc-cccc-4ccc-cccc-cccccccccccc' });
    assert.equal(blocked.ok, true);
    assert.equal(await neonUser(db, playerToken), null);
    await assert.rejects(call(playerLogin), { status: 403 });
    const overview = await db.rpc('admin_overview', { p_actor: actor.id, p_search: 'tester', p_offset: 0 });
    assert.equal(overview.users.length, 1);
    assert.equal(overview.audit.filter(event => event.action === 'adjust_virtual').length, 1);

    await pg.exec("insert into lotobet_rivo_test.wallets values ('rivo-test-demo','AZN',10); insert into lotobet_rivo_test.sessions values ('sess','rivo-test-demo','AZN','clone-fixture',now()+interval '1 hour');");
    const callback = (action, transaction, amount, nonce, bet = null) => db.rpc('rivo_test_wallet', {
      p_action: action, p_transaction: transaction, p_player: 'rivo-test-demo', p_session: 'sess',
      p_round: 'r1', p_game: 'clone-fixture', p_currency: 'AZN', p_amount: amount, p_bet: bet, p_nonce: nonce,
    });
    assert.deepEqual(await callback('bet', 'tx1', '2.50', 'n1'), { ok: true, balance: 7.5 });
    assert.deepEqual(await callback('bet', 'tx1', '2.50', 'n2'), { ok: true, balance: 7.5 });
    assert.deepEqual(await callback('bet', 'tx1', '2.50', 'n2'), { ok: false, error_code: 'NONCE_REUSED' });
    assert.deepEqual(await callback('win', 'tx2', '1.50', 'n3'), { ok: true, balance: 9 });
    assert.deepEqual(await callback('rollback', 'rb_tx1', '2.50', 'n4', 'tx1'), { ok: true, balance: 11.5 });
    assert.deepEqual(await callback('rollback', 'rb_tx4', '2.50', 'n5', 'tx4'), { ok: true, balance: 11.5 });
    assert.deepEqual(await callback('bet', 'tx4', '2.50', 'n6'), { ok: false, error_code: 'INVALID_TOKEN' });
    assert.deepEqual(await callback('bet', 'tx6', '30', 'n7'), { ok: false, error_code: 'INSUFFICIENT_FUNDS' });
  } finally {
    if (oldPassword === undefined) delete process.env.ADMIN_INITIAL_PASSWORD;
    else process.env.ADMIN_INITIAL_PASSWORD = oldPassword;
    if (oldEmail === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = oldEmail;
    await pg.close();
  }
});
