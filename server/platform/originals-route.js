import { HttpError, readJson, requireSameOrigin, response, route } from '../bigbang/http.js';
import { platformDatabase } from './database.js';
import { requireUser } from './session.js';
import { advanceOriginal, makeRound, originalGames, originalView } from './originals.js';

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const info = row => ({ id: row.id, revision: row.revision, ...originalView(row.state) });

export default route('POST', async request => {
  requireSameOrigin(request);
  const { payload } = await readJson(request);
  const { kind, action, id, revision } = payload;
  if (!originalGames.includes(kind)) throw new HttpError(404, 'unknown original');
  const db = platformDatabase();
  if (db.kind !== 'neon') throw new HttpError(503, 'originals unavailable');
  const user = await requireUser(request, db);
  const [balance] = await db.query('select cents from lotobet_neon.original_demo_accounts where user_id=$1', [user.id]);
  const cents = Number(balance?.cents ?? 10000);
  if (action === 'history') {
    const rows = await db.query(`select id,revision,state from lotobet_neon.original_demo_rounds
      where user_id=$1 and kind=$2 and state->>'phase'='done' order by created_at desc limit 20`, [user.id, kind]);
    return response({ history: rows.map(info), cents });
  }
  if (action === 'prepare') {
    await db.query(`insert into lotobet_neon.original_demo_rounds(user_id,kind,state)
      values($1,$2,$3) on conflict do nothing`, [user.id, kind, JSON.stringify(makeRound(kind))]);
    const [active] = await db.query(`select id,revision,state from lotobet_neon.original_demo_rounds
      where user_id=$1 and kind=$2 and state->>'phase'<>'done'`, [user.id, kind]);
    if (!active) throw new HttpError(409, 'round changed');
    return response({ round: info(active), cents });
  }
  if (!uuid.test(id ?? '') || !Number.isSafeInteger(revision)) throw new HttpError(400, 'invalid round');
  const [row] = await db.query(`select id,revision,state from lotobet_neon.original_demo_rounds
    where user_id=$1 and kind=$2 and id=$3`, [user.id, kind, id]);
  if (!row) throw new HttpError(404, 'round not found');
  if (row.revision !== revision || row.state.phase === 'done') return response({ round: info(row), cents });
  const state = advanceOriginal(row.state, id, payload, Date.now());
  if (state === row.state) return response({ round: info(row), cents });
  const result = await db.rpc('original_demo_commit', {
    p_user: user.id, p_id: id, p_revision: revision, p_state: JSON.stringify(state),
  });
  if (result.error) throw new HttpError(result.error === 'blocked' ? 403 : 409, result.error);
  return response({ round: info({ id, revision: result.revision, state }), cents: Number(result.cents) });
});
