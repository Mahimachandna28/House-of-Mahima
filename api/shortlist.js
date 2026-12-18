// PUT /api/shortlist  { ids }  saves the signed-in visitor's ♡ shortlist
import { methods, route, body, db, fail, json, currentUser, cleanIds } from './_lib/core.js';

const PUT = route(async (req) => {
  const u = await currentUser(req);
  if (!u) return fail(401, 'Please log in.');
  const shortlist = cleanIds((await body(req)).ids);
  await (await db()).collection('users').updateOne({ _id: u._id }, { $set: { shortlist } });
  return json({ shortlist });
});

export default methods({ PUT });
