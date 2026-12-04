import { platformDatabase } from './database.js';
import { provisionNeonAdmin } from './neon-auth.js';

async function createInitialAdmin() {
  const { ADMIN_EMAIL: email, ADMIN_INITIAL_PASSWORD: password } = process.env;
  const db = platformDatabase();
  if (db.kind === 'neon') {
    if (!await provisionNeonAdmin(db)) throw new Error('Strong initial password required');
    console.log('Neon administrator is provisioned.');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email ?? '') ||
    typeof password !== 'string' || [...password].length < 14 || Buffer.byteLength(password) > 72) {
    throw new Error('Admin email and a strong initial password are required');
  }
  const result = await db.authAdmin('users', { method: 'POST', body: {
    email, password, email_confirm: true,
    user_metadata: { username: 'admin' },
    app_metadata: { lotobet_role: 'admin', lotobet_password_change_required: true },
  } });
  if (!result.ok) throw new Error('Supabase refused admin provisioning');
  console.log('Initial administrator created. The account requires password recovery before access.');
}

createInitialAdmin().catch(() => {
  console.error('Administrator provisioning did not complete. Check secure configuration and whether the email is already in use.');
  process.exitCode = 1;
});
