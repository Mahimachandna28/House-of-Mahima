// POST /api/enquiries  { kind, artwork?, message }  keeps a copy of an enquiry sent on WhatsApp
// GET  /api/enquiries  the signed-in visitor's recent enquiries
import { methods, route, body, db, fail, json, currentUser, clean } from './_lib/core.js';

const KINDS = ['original', 'print', 'commission', 'shortlist', 'other'];

const POST = route(async (req) => {
  const u = await currentUser(req);
  if (!u) return fail(401, 'Please log in.');
  const b = await body(req);
  const message = clean(b.message, 4000);
  if (!message) return fail(400, 'Nothing to save.');
  const doc = {
    userId: u._id,
    name: u.name,
    email: u.email,
    kind: KINDS.includes(b.kind) ? b.kind : 'other',
    artwork: clean(b.artwork, 120),
    message,
    createdAt: new Date(),
  };
  await (await db()).collection('enquiries').insertOne(doc);
  return json({ ok: true }, 201);
});

const GET = route(async (req) => {
  const u = await currentUser(req);
  if (!u) return fail(401, 'Please log in.');
  const list = await (await db())
    .collection('enquiries')
    .find({ userId: u._id }, { projection: { _id: 0, kind: 1, artwork: 1, createdAt: 1 } })
    .sort({ createdAt: -1 })
    .limit(20)
    .toArray();
  return json({ enquiries: list });
});

export default methods({ POST, GET });
