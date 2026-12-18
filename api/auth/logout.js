// POST /api/auth/logout
import { methods, json, clearCookie } from '../_lib/core.js';

const POST = (req) => json({ ok: true }, 200, { 'set-cookie': clearCookie(req) });

export default methods({ POST });
