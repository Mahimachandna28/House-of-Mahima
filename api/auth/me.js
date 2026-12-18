// GET /api/auth/me → { user } or { user: null }; 503 { configured: false } when accounts aren't set up
import { methods, route, json, currentUser, publicUser } from '../_lib/core.js';

const GET = route(async (req) => {
  const u = await currentUser(req);
  return json({ configured: true, user: u ? publicUser(u) : null });
});

export default methods({ GET });
