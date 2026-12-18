// POST /api/auth/signup  { name, email, phone?, password, shortlist? }
import { methods, route, body, db, fail, json, hashPassword, sessionCookie, publicUser, clean, validEmail, cleanIds } from '../_lib/core.js';

const POST = route(async (req) => {
  const b = await body(req);
  const name = clean(b.name, 80);
  const email = clean(b.email, 200).toLowerCase();
  const phone = clean(b.phone, 30);
  const password = String(b.password ?? '');
  if (!name) return fail(400, 'Please enter your name.');
  if (!validEmail(email)) return fail(400, 'Please enter a valid email address.');
  if (password.length < 8) return fail(400, 'Please choose a password of at least 8 characters.');
  if (password.length > 200) return fail(400, 'That password is too long.');

  const users = (await db()).collection('users');
  const now = new Date();
  const doc = { name, email, phone, passwordHash: await hashPassword(password), shortlist: cleanIds(b.shortlist), createdAt: now, lastLoginAt: now };
  try {
    const { insertedId } = await users.insertOne(doc);
    return json({ user: publicUser(doc) }, 201, { 'set-cookie': sessionCookie(insertedId.toString(), req) });
  } catch (e) {
    if (e?.code === 11000) return fail(409, 'An account with this email already exists. Please log in instead.');
    throw e;
  }
});

export default methods({ POST });
