import { createHash, createHmac, timingSafeEqual, randomUUID } from 'node:crypto';
import { HttpError } from './http.js';

export function hmac(key, ...parts) {
  const hash = createHmac('sha256', key);
  for (const part of parts) hash.update(part);
  return hash.digest('hex');
}

export function validDigest(expected, received) {
  return typeof received === 'string' && /^[a-f0-9]{64}$/i.test(received) &&
    timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(received, 'hex'));
}

export async function verifyCallback(request, payload, key, store, now = Date.now()) {
  const time = request.headers.get('x-timestamp');
  const nonce = request.headers.get('x-nonce');
  if (!time || !/^\d{10}$/.test(time) || Math.abs(now / 1000 - Number(time)) > 60 ||
    !nonce || !/^[a-f0-9]{32}$/i.test(nonce) ||
    !validDigest(hmac(key, time + '.' + nonce + '.', payload), request.headers.get('x-signature')) ||
    (typeof payload !== 'string' && !validDigest(hmac(key, payload), request.headers.get('x-body-signature')))) {
    throw new HttpError(401, 'invalid callback signature');
  }
  if (!await store.claimNonce(nonce.toLowerCase(), new Date(now + 121000).toISOString())) {
    throw new HttpError(409, 'callback replay');
  }
}

const cookieName = '__Host-lotobet-bigbang';

export function guestPlayer(request, key) {
  const cookie = request.headers.get('cookie')?.split(';').map((part) => part.trim()).find((part) => part.startsWith(cookieName + '='));
  const [id, signature] = cookie?.slice(cookieName.length + 1).split('.') ?? [];
  if (/^lb_[a-f0-9]{32}$/.test(id ?? '') && validDigest(hmac(key, 'lotobet:sandbox:session:', id), signature)) return id;
  return null;
}

export function newGuest(key) {
  const id = 'lb_' + randomUUID().replaceAll('-', '');
  return { id, cookie: cookieName + '=' + id + '.' + hmac(key, 'lotobet:sandbox:session:', id) +
    '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=86400' };
}

export function payloadId(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

