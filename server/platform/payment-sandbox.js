import { createHmac, timingSafeEqual } from 'node:crypto';
import { HttpError, readJson, requireSameOrigin, response, route } from '../bigbang/http.js';
import { platformDatabase } from './database.js';
import { requireUser } from './session.js';

const idPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const validAmount = cents => Number.isInteger(cents) && cents > 0 && cents <= 10000000;
const terminal = status => status === 'approved' || status === 'rejected';

export function signedPaymentEvent(headers, bytes, secret, now = Date.now()) {
  const time = headers.get('x-lotobet-test-timestamp') ?? '';
  const supplied = headers.get('x-lotobet-test-signature') ?? '';
  if (typeof secret !== 'string' || secret.length < 32 || !/^\d{10}$/.test(time) ||
    Math.abs(Math.floor(now / 1000) - Number(time)) > 300 || !/^[a-f0-9]{64}$/.test(supplied)) return false;
  const expected = createHmac('sha256', secret).update(time + '\n').update(bytes).digest();
  return timingSafeEqual(expected, Buffer.from(supplied, 'hex'));
}

function result(status) {
  if (status === 'blocked') throw new HttpError(403, status);
  if (!terminal(status) && status !== 'pending') throw new HttpError(409, status);
  return response({ status, mode: 'sandbox' });
}

export const sandboxPaymentRoute = route('POST', async request => {
  const query = new URL(request.url).searchParams;
  const callback = query.get('callback') === 'sandbox';
  if (!callback) requireSameOrigin(request);
  const { bytes, payload } = await readJson(request);
  const db = platformDatabase();
  if (db.kind !== 'neon') throw new HttpError(503, 'sandbox unavailable');
  if (callback) {
    if (!signedPaymentEvent(request.headers, bytes, process.env.LOTOBET_TEST_PAYMENT_SECRET)) {
      throw new HttpError(401, 'invalid test payment signature');
    }
    const { id, event, status, cents, currency } = payload;
    if (!idPattern.test(id ?? '') || !/^[\w-]{8,96}$/.test(event ?? '') || !terminal(status) ||
      !validAmount(cents) || currency !== 'AZN') throw new HttpError(400, 'invalid test payment data');
    return result(await db.rpc('payment_sandbox_settle', {
      p_id: id, p_event: 'adapter-' + event, p_status: status, p_cents: cents, p_currency: currency,
    }));
  }
  const user = await requireUser(request, db);
  if (payload.action === 'history') {
    const [[account], [limits], orders] = await Promise.all([
      db.query('select available,reserved from lotobet_neon.payment_sandbox_accounts where user_id=$1', [user.id]),
      db.query('select minimum,maximum from lotobet_neon.payment_sandbox_limits'),
      db.query(`select id,kind,cents,status,created_at from lotobet_neon.payment_sandbox_orders
        where user_id=$1 order by created_at desc limit 50`, [user.id]),
    ]);
    return response({ mode: 'sandbox', account: account ?? { available: 0, reserved: 0 }, limits, orders });
  }
  const { id, kind, cents } = payload;
  if (payload.action !== 'request' || !idPattern.test(id ?? '') ||
    !['deposit','withdrawal'].includes(kind) || !validAmount(cents)) throw new HttpError(400, 'invalid sandbox payment');
  return result(await db.rpc('payment_sandbox_request', { p_user: user.id, p_id: id, p_kind: kind, p_cents: cents }));
});

export async function sandboxAdminPayments(db, user, payload) {
  if (db.kind !== 'neon') throw new HttpError(503, 'sandbox unavailable');
  if (!payload) {
    const [[limits], orders] = await Promise.all([
      db.query('select minimum,maximum from lotobet_neon.payment_sandbox_limits'),
      db.query(`select o.id,o.kind,o.cents,o.status,o.created_at,u.username from lotobet_neon.payment_sandbox_orders o
        join lotobet_neon.users u on u.id=o.user_id order by o.created_at desc limit 100`),
    ]);
    return response({ limits, orders, mode: 'sandbox' });
  }
  if (payload.action === 'sandbox_payment_limits') {
    const { minimum, maximum } = payload;
    if (!validAmount(minimum) || !validAmount(maximum) || maximum < minimum) throw new HttpError(400, 'invalid limits');
    await db.query(`with changed as (
      update lotobet_neon.payment_sandbox_limits set minimum=$1,maximum=$2 returning minimum,maximum
    ) insert into lotobet_neon.audit(actor_id,action,data)
      select $3,'sandbox_payment_limits',jsonb_build_object('minimum',minimum,'maximum',maximum) from changed`,
    [minimum, maximum, user.id]);
    return response({ mode: 'sandbox', limits: { minimum, maximum } });
  }
  if (!idPattern.test(payload.id ?? '') || !validAmount(payload.cents) || !terminal(payload.status)) {
    throw new HttpError(400, 'invalid sandbox payment status');
  }
  return result(await db.rpc('payment_sandbox_settle', {
    p_id: payload.id, p_event: 'admin-' + payload.id + '-' + payload.status, p_status: payload.status,
    p_cents: payload.cents, p_currency: 'AZN', p_actor: user.id,
  }));
}
