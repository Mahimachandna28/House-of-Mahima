/**
 * Shared server code for the account API (Vercel functions in /api).
 * Files under /api/_lib are not routes.
 *
 * Needs one environment variable on Vercel: MONGODB_URI (a MongoDB Atlas
 * connection string). SESSION_SECRET is optional; without it the cookie key is
 * derived from MONGODB_URI. Without MONGODB_URI every route answers 503
 * { configured: false } and the website carries on without accounts.
 */
import { MongoClient, ObjectId } from 'mongodb';
import { createHash, createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCb);
const URI = process.env.MONGODB_URI;
const DB_NAME = process.env.MONGODB_DB || 'house-of-mahima';
const COOKIE = 'hom_session';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days, in seconds

export const configured = !!URI;

// ── database: one client per warm function instance ──────────
let dbPromise;
export function db() {
  dbPromise ??= (async () => {
    const client = new MongoClient(URI, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 });
    await client.connect();
    const d = client.db(DB_NAME);
    await d.collection('users').createIndex({ email: 1 }, { unique: true });
    await d.collection('enquiries').createIndex({ userId: 1, createdAt: -1 });
    return d;
  })().catch((e) => {
    dbPromise = undefined; // try again on the next request
    throw e;
  });
  return dbPromise;
}

// ── responses ───────────────────────────────────────────────
export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers },
  });
export const fail = (status, error) => json({ error }, status);
export const notConfigured = () => json({ configured: false, error: 'Accounts are not set up yet.' }, 503);

/** a Vercel function from per-method handlers: export default methods({ GET, POST }) */
export const methods = (handlers) => ({
  fetch: (req) => (handlers[req.method] ? handlers[req.method](req) : fail(405, 'Method not allowed.')),
});

/** wraps a handler: 503 when not configured, 500 on unexpected errors */
export const route = (fn) => async (req) => {
  if (!configured) return notConfigured();
  try {
    return await fn(req);
  } catch (e) {
    console.error(e);
    return fail(500, 'Something went wrong. Please try again.');
  }
};

/** JSON body of a request, or {} (only same-site JSON posts are accepted) */
export async function body(req) {
  if (!String(req.headers.get('content-type')).includes('application/json')) return {};
  try {
    const b = await req.json();
    return b && typeof b === 'object' ? b : {};
  } catch {
    return {};
  }
}

// ── passwords (scrypt) ───────────────────────────────────────
export async function hashPassword(pw) {
  const salt = randomBytes(16);
  const hash = await scrypt(pw, salt, 64);
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}
export async function checkPassword(pw, stored) {
  const [kind, salt, hash] = String(stored).split('$');
  if (kind !== 'scrypt' || !salt || !hash) return false;
  const want = Buffer.from(hash, 'base64');
  const got = await scrypt(pw, Buffer.from(salt, 'base64'), want.length);
  return timingSafeEqual(want, got);
}

// ── session cookie: "<userId>.<expires>.<signature>" ────────
const KEY = process.env.SESSION_SECRET || createHash('sha256').update(`hom-session:${URI || ''}`).digest('hex');
const sign = (s) => createHmac('sha256', KEY).update(s).digest('base64url');

export function sessionCookie(userId, req) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const v = `${userId}.${exp}`;
  return cookie(`${v}.${sign(v)}`, MAX_AGE, req);
}
export const clearCookie = (req) => cookie('', 0, req);
function cookie(value, maxAge, req) {
  const local = new URL(req.url).hostname === 'localhost';
  return `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${local ? '' : '; Secure'}`;
}

/** the signed-in user's document, or null */
export async function currentUser(req) {
  const raw = (req.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  if (!raw) return null;
  const [id, exp, sig] = raw.slice(COOKIE.length + 1).split('.');
  if (!id || !exp || !sig) return null;
  const want = Buffer.from(sign(`${id}.${exp}`));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  if (+exp < Date.now() / 1000 || !ObjectId.isValid(id)) return null;
  return (await db()).collection('users').findOne({ _id: new ObjectId(id) });
}

/** what the browser is allowed to see about a user */
export const publicUser = (u) => ({ name: u.name, email: u.email, phone: u.phone || '', shortlist: u.shortlist || [], createdAt: u.createdAt });

// ── input checks ─────────────────────────────────────────────
export const clean = (v, max) => String(v ?? '').trim().slice(0, max);
export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 200;
export const cleanIds = (ids) =>
  Array.isArray(ids) ? [...new Set(ids.filter((x) => typeof x === 'string' && /^[a-z0-9-]{1,60}$/.test(x)))].slice(0, 100) : [];
