// Order rules shared by the customer API and the admin panel.
export const STATUSES = ['new', 'confirmed', 'making', 'sent', 'done', 'cancelled'];
export const orderNo = (id) => 1000 + Number(id);
const parse = (v) => { try { return JSON.parse(v) || []; } catch { return []; } };
export const toOrder = (r) => ({ ...r, no: orderNo(r.id), items: parse(r.items), extras: parse(r.extras), history: parse(r.history) });
export const tbilisiDate = (now = Date.now()) => new Date(now + 4 * 36e5).toISOString().slice(0, 10);
const FINAL = new Set(['done', 'cancelled']);
export const SCRUB = "name=NULL, phone=NULL, address=NULL, recipient=NULL, card=NULL, note=NULL, admin_note=NULL, scrub=0";

export async function setStatus(env, row, status) {
  const history = [...parse(row.history), { s: status, t: new Date().toISOString() }].slice(-30);
  await env.DB.prepare("UPDATE orders SET status=?2, history=?3, updated_at=datetime('now') WHERE id=?1").bind(row.id, status, JSON.stringify(history)).run();
  // The customer deleted the account while this order was open: personal details go once it is finished.
  if (FINAL.has(status)) await env.DB.prepare(`UPDATE orders SET ${SCRUB} WHERE id=?1 AND scrub=1`).bind(row.id).run();
}
