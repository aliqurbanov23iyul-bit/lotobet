import { randomInt } from 'node:crypto';
import { HttpError, readJson, requireSameOrigin, response, route } from '../../server/bigbang/http.js';
import { platformDatabase } from '../../server/platform/database.js';
import { requireUser } from '../../server/platform/session.js';

export default route('POST', async request => {
  requireSameOrigin(request);
  const db = platformDatabase();
  const user = await requireUser(request, db);
  if (db.kind === 'neon' && (await db.rpc('site_settings'))?.wheelEnabled === false) {
    throw new HttpError(403, 'wheel unavailable');
  }
  const { payload } = await readJson(request);
  if (typeof payload.requestId !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(payload.requestId)) {
    throw new HttpError(400, 'invalid request id');
  }
  const outcome = await db.rpc('wheel_spin', { p_user: user.id, p_request: payload.requestId, p_roll: randomInt(100) });
  if (!outcome) throw new HttpError(403, 'verified AZN credit required');
  return response(outcome);
});

