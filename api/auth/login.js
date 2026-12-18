// POST /api/auth/login  { email, password, shortlist? }
// The visitor's local shortlist is merged into their account.
import { methods, route, body, db, fail, json, checkPassword, sessionCookie, publicUser, clean, cleanIds } from '../_lib/core.js';

const MAX_TRIES = 8; // wrong passwords in a row before a pause
const PAUSE = 15 * 60 * 1000;

const POST = route(async (req) => {
  const b = await body(req);
  const email = clean(b.email, 200).toLowerCase();
  const password = String(b.password ?? '');
  const wrong = () => fail(401, 'That email and password don’t match. Please try again.');
  if (!email || !password) return wrong();

  const users = (await db()).collection('users');
  const u = await users.findOne({ email });
  if (!u) return wrong();
  if (u.lockedUntil && u.lockedUntil > new Date()) return fail(429, 'Too many tries. Please wait 15 minutes and try again.');

  if (!(await checkPassword(password, u.passwordHash))) {
    const tries = (u.failedLogins || 0) + 1;
    await users.updateOne(
      { _id: u._id },
      tries >= MAX_TRIES ? { $set: { failedLogins: 0, lockedUntil: new Date(Date.now() + PAUSE) } } : { $set: { failedLogins: tries } }
    );
    return wrong();
  }

  const shortlist = cleanIds([...(u.shortlist || []), ...cleanIds(b.shortlist)]);
  await users.updateOne({ _id: u._id }, { $set: { shortlist, lastLoginAt: new Date(), failedLogins: 0 }, $unset: { lockedUntil: '' } });
  return json({ user: publicUser({ ...u, shortlist }) }, 200, { 'set-cookie': sessionCookie(u._id.toString(), req) });
});

export default methods({ POST });
