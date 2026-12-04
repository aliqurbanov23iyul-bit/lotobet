import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash, createHmac } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { migrationQuery } from './neon.js';
import { neonSessionPost, neonUser, provisionNeonAdmin } from './neon-auth.js';
import { advanceOriginal, makeRound, originalView } from './originals.js';
import { signedPaymentEvent } from './payment-sandbox.js';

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
    assert.equal((await call({ ...signup, email: undefined, username: 'NoEmailPlayer' })).status, 201);
    await assert.rejects(call({ ...signup, email: undefined, username: 'noemailplayer' }), { status: 409 });
    assert.equal((await (await call({ action: 'login', username: 'NOEMAILPLAYER', password: signup.password })).json()).user.name,
      'NoEmailPlayer');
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
    const [other] = await db.query("select id from lotobet_neon.users where username = 'NoEmailPlayer'");
    const move = (id, kind, cents) => db.rpc('payment_sandbox_request', { p_user: target.id, p_id: id, p_kind: kind, p_cents: cents });
    const settle = (id, event, status, cents, currency = 'AZN') => db.rpc('payment_sandbox_settle', {
      p_id: id, p_event: event, p_status: status, p_cents: cents, p_currency: currency,
    });
    const deposit = '00000000-0000-4000-8000-000000000101';
    const withdraw = '00000000-0000-4000-8000-000000000102';
    const completed = '00000000-0000-4000-8000-000000000103';
    assert.equal(await move(deposit, 'deposit', 1700), 'pending');
    assert.equal(await settle(deposit, 'usd-event', 'approved', 1700, 'USD'), 'invalid');
    assert.equal(await settle(deposit, 'deposit-event', 'approved', 1700), 'approved');
    assert.equal(await settle(deposit, 'deposit-event', 'approved', 1700), 'approved');
    assert.equal(await settle(deposit, 'late-failure', 'rejected', 1700), 'approved');
    assert.equal(await move(withdraw, 'withdrawal', 1800), 'funds');
    assert.equal(await move(withdraw, 'withdrawal', 800), 'pending');
    assert.equal(await move(withdraw, 'withdrawal', 800), 'pending');
    assert.equal(await move(completed, 'withdrawal', 900), 'pending');
    assert.equal(await settle(withdraw, 'withdraw-reject', 'rejected', 800), 'rejected');
    assert.equal(await settle(withdraw, 'withdraw-reject', 'rejected', 800), 'rejected');
    assert.equal(await settle(completed, 'withdraw-approved', 'approved', 900), 'approved');
    const [testWallet] = await db.query('select available,reserved from lotobet_neon.payment_sandbox_accounts where user_id=$1', [target.id]);
    assert.deepEqual(testWallet, { available: 800, reserved: 0 });
    const plinko = makeRound('plinko');
    const [round] = await db.query(`insert into lotobet_neon.original_demo_rounds (user_id,kind,state)
      values ($1,'plinko',$2) returning id`, [target.id, JSON.stringify(plinko)]);
    const played = advanceOriginal(plinko, round.id, { action: 'bet', stake: 100, clientSeed: 'fixture_client' }, 0);
    const args = { p_user: target.id, p_id: round.id, p_revision: 0, p_state: JSON.stringify(played) };
    assert.equal((await db.rpc('original_demo_commit', { ...args, p_user: other.id })).error, 'conflict');
    const parallel = await Promise.all([db.rpc('original_demo_commit', args), db.rpc('original_demo_commit', args)]);
    assert.deepEqual(parallel.map(item => item.error ?? item.revision).sort(), [1, 'conflict']);
    const ledger = await db.query('select movement,cents from lotobet_neon.original_demo_ledger where round_id=$1 order by movement', [round.id]);
    assert.deepEqual(ledger, [{ movement: 'bet', cents: 100 }, { movement: 'win', cents: played.payout }]);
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
    assert.equal(await move('00000000-0000-4000-8000-000000000104', 'deposit', 100), 'blocked');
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

test('Originals commitments and deterministic outcomes are independently reproducible without exposing active seeds', () => {
  const id = '00000000-0000-4000-8000-000000000105';
  const input = { action: 'bet', stake: 500, clientSeed: 'fixture_seed' };
  for (const kind of ['crash','plinko','mines','dino']) {
    const ready = makeRound(kind);
    assert.equal(originalView(ready).seed, undefined);
    const active = advanceOriginal(ready, id, input, 1000);
    const last = kind === 'crash' ? advanceOriginal(active, id, { action: 'tick' }, 25000)
      : kind === 'plinko' ? active : advanceOriginal(active, id, { action: 'pick', pick: 0 }, 1100);
    if (kind === 'crash' || kind === 'plinko') assert.equal(last.phase, 'done');
    assert.equal(originalView(last).seed, last.phase === 'done' ? ready.seed : undefined);
    assert.equal(createHash('sha256').update(ready.seed).digest('hex'), ready.commit);
    if (last.phase === 'done') assert.equal(advanceOriginal(last, id, { action: 'cash' }, 30000), last);
    assert.deepEqual(advanceOriginal(ready, id, input, 1000), active);
  }
  const bytes = Buffer.from('{"cents":500}');
  const timestamp = '1800000000', secret = 'test-key-'.repeat(4);
  const signature = createHmac('sha256',secret).update(timestamp+'\n').update(bytes).digest('hex');
  const headers = new Headers({'x-lotobet-test-timestamp':timestamp,'x-lotobet-test-signature':signature});
  assert.equal(signedPaymentEvent(headers, bytes, secret, Number(timestamp)*1000), true);
  assert.equal(signedPaymentEvent(headers, Buffer.from('{"cents":501}'), secret, Number(timestamp)*1000), false);
  assert.equal(signedPaymentEvent(headers, bytes, secret, Number(timestamp)*1000+301000), false);
});
