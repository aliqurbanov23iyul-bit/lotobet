import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { sessionPost } from './session.js';

const origin = 'https://lotobet.vercel.app';
const request = (payload, cookie = '') => new Request(origin + '/api/auth/session', {
  method: 'POST', headers: { origin, 'content-type': 'application/json', cookie }, body: JSON.stringify(payload),
});

test('recovery sends a PKCE challenge and binds the verifier to an HttpOnly cookie', async () => {
  const calls = [];
  const db = () => ({ auth: async (...args) => { calls.push(args); return { ok: true, status: 200 }; } });
  const result = await sessionPost(request({ action: 'recover', email: 'example@example.test' }), db);
  const cookie = result.headers.get('set-cookie');
  const verifier = /^__Host-lotobet-recovery=([A-Za-z0-9_-]{43});/.exec(cookie)?.[1];
  assert.ok(verifier);
  assert.match(cookie, /Secure; HttpOnly; SameSite=Lax/);
  assert.equal(result.status, 202);
  assert.equal(calls[0][0], 'recover?redirect_to=' + encodeURIComponent(origin + '/reset-password'));
  assert.deepEqual(calls[0][1].body, {
    email: 'example@example.test',
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 's256',
  });
});

test('reset requires the browser verifier and keeps the recovery access token server-side', async () => {
  const calls = [];
  const db = () => ({ auth: async (...args) => {
    calls.push(args);
    return { ok: true, status: 200, data: { access_token: 'server-fixture-token' } };
  } });
  const code = '11111111-1111-1111-1111-111111111111';
  const payload = { action: 'reset', code, password: 'Fixture only 123' };
  await assert.rejects(sessionPost(request(payload), db), { status: 400 });
  assert.equal(calls.length, 0);
  const verifier = 'x'.repeat(43);
  const result = await sessionPost(request(payload, '__Host-lotobet-recovery=' + verifier), db);
  assert.deepEqual(await result.json(), { reset: true });
  assert.deepEqual(calls.map(([path]) => path), ['token?grant_type=pkce', 'user', 'logout?scope=global']);
  assert.deepEqual(calls[0][1].body, { auth_code: code, code_verifier: verifier });
  assert.deepEqual(calls[1][1], { method: 'PUT', token: 'server-fixture-token', body: { password: payload.password } });
  assert.equal(result.headers.getSetCookie().length, 2);
  assert.ok(result.headers.getSetCookie().every(cookie => cookie.includes('Max-Age=0')));
});

test('supabase rate limits surface as 429 and an admin request cannot issue a player session', async () => {
  const limited = () => ({ auth: async () => ({ ok: false, status: 429 }) });
  await assert.rejects(sessionPost(request({ action: 'recover', email: 'example@example.test' }), limited), { status: 429 });
  const payload = { action: 'login', email: 'example@example.test', password: 'Fixture only 123', admin: true };
  const player = () => ({ auth: async () => ({ ok: true, status: 200,
    data: { access_token: 'fixture', user: { email_confirmed_at: '2026-01-01', app_metadata: { lotobet_role: 'player' } } },
  }) });
  await assert.rejects(sessionPost(request(payload), player), { status: 403 });
});
