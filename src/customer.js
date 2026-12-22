// Customer side: placing orders, sign-in (email code, Google), account data, reminders.
import { json, html, ORIGIN } from './lib/util.js';
import { listProducts, getSettings } from './lib/data.js';
import { localizeProduct } from './lib/catalog-i18n.js';
import { pickOption } from './lib/options.js';
import { LANGS, translator } from './lib/i18n.js';
import { hmac, sha256, randomToken, safeEq, secretKey } from './lib/crypto.js';
import { mailEnabled, sendMail } from './lib/mail.js';
import { orderNo, toOrder, tbilisiDate, SCRUB } from './lib/orders.js';

const COOKIE = '__Host-mf_user';
const STATE = '__Host-mf_oauth';
const DAYS = 90;
const now = () => Math.floor(Date.now() / 1000);
const bad = (error, status = 400) => json({ error }, status);
const str = (v, n) => String(v ?? '').trim().slice(0, n);
const langOf = (v) => (Object.hasOwn(LANGS, v || '') ? v : 'ka');
const cookie = (req, name) => (req.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(name + '='))?.slice(name.length + 1) || '';
const setCookie = (name, value, age) => `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
const googleOn = (env) => !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
export const signInEnabled = (env) => googleOn(env) || mailEnabled(env);
const phoneOk = (v) => String(v).replace(/\D/g, '').length >= 9;
const ipOf = (req) => req.headers.get('cf-connecting-ip') || 'local';

// Counts one attempt; false when the limit for this window is used up.
async function allow(env, key, limit, seconds) {
  const t = now();
  const r = await env.DB.prepare(
    'INSERT INTO rate_limits (key,n,reset_at) VALUES (?1,1,?2) ON CONFLICT(key) DO UPDATE SET n = CASE WHEN reset_at <= ?3 THEN 1 ELSE n + 1 END, reset_at = CASE WHEN reset_at <= ?3 THEN ?2 ELSE reset_at END RETURNING n',
  ).bind(key, t + seconds, t).first();
  return r.n <= limit;
}
const ipKey = async (env, req, what) => `${what}:${(await hmac(secretKey(env), 'ip:' + ipOf(req))).slice(0, 22)}`;

export async function currentUser(req, env) {
  const token = cookie(req, COOKIE);
  if (!token) return null;
  return env.DB.prepare('SELECT u.* FROM user_sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?1 AND s.expires_at > ?2').bind(await sha256(token), now()).first();
}

async function startSession(env, { email, sub = null, name = '', lang = 'ka' }) {
  let u = sub ? await env.DB.prepare('SELECT * FROM users WHERE google_sub = ?1').bind(sub).first() : null;
  if (!u) {
    u = await env.DB.prepare('INSERT INTO users (id,email,google_sub,name,lang) VALUES (?1,?2,?3,?4,?5) ON CONFLICT(email) DO UPDATE SET google_sub = COALESCE(users.google_sub, excluded.google_sub), name = COALESCE(NULLIF(users.name, \'\'), excluded.name) RETURNING *')
      .bind(crypto.randomUUID(), email, sub, name || null, lang).first();
  }
  const token = randomToken();
  await env.DB.prepare('DELETE FROM user_sessions WHERE expires_at <= ?1').bind(now()).run();
  await env.DB.prepare('INSERT INTO user_sessions (token_hash,user_id,expires_at) VALUES (?1,?2,?3)').bind(await sha256(token), u.id, now() + DAYS * 86400).run();
  return setCookie(COOKIE, token, DAYS * 86400);
}

// ---------- orders ----------
async function createOrder(req, env, ctx, b, user) {
  const key = str(b.key, 64);
  if (!/^[\w-]{16,64}$/.test(key)) return bad('bad key');
  const reply = (r) => json({ no: orderNo(r.id), items: JSON.parse(r.items), extras: JSON.parse(r.extras), fee: r.fee, total: r.total });
  const old = await env.DB.prepare('SELECT * FROM orders WHERE key = ?1').bind(key).first();
  if (old) return reply(old);
  if (!(await allow(env, await ipKey(env, req, 'order'), 12, 3600))) return bad('limit', 429);

  const s = await getSettings(env);
  const lang = langOf(b.lang);
  const by = Object.fromEntries((await listProducts(env)).filter((p) => p.available).map((p) => [p.slug, p]));
  const items = [];
  for (const i of (Array.isArray(b.items) ? b.items : []).slice(0, 40)) {
    const p = Object.hasOwn(by, i?.slug) ? by[i.slug] : null;
    const qty = Math.min(99, Math.max(1, Math.floor(Number(i?.qty)) || 1));
    if (!p) return bad('stock', 409);
    const l = localizeProduct(p, lang);
    const o = pickOption(l, str(i.opt, 12));
    if (!o) return bad('option', 409);
    items.push({ slug: p.slug, ...(o.id && { opt: o.id }), name: o.name_ka, shown: o.name, price: o.price, qty, img: p.images[0] || '' });
  }
  if (!items.length) return bad('empty');
  const extras = [...new Set(Array.isArray(b.extras) ? b.extras : [])].map((i) => (s.extras || [])[Number(i)]).filter(Boolean).map((x) => ({ name: x.name, price: Number(x.price) || 0 }));
  const mode = b.mode === 'pickup' ? 'pickup' : 'delivery';
  const phone = str(b.phone, 40);
  const address = mode === 'delivery' ? str(b.address, 400) : '';
  const date = str(b.date, 10);
  const time = str(b.time, 20);
  if (!phoneOk(phone)) return bad('phone');
  if (mode === 'delivery' && address.length < 4) return bad('address');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < tbilisiDate() || date > tbilisiDate(Date.now() + 366 * 864e5)) return bad('date');
  if (!/^\d{1,2}:00–\d{1,2}:00$/.test(time)) return bad('time');
  const fee = mode === 'pickup' ? 0 : Number(s.delivery_fee) || 0;
  const total = Math.round((items.reduce((a, i) => a + i.price * i.qty, 0) + extras.reduce((a, x) => a + x.price, 0) + fee) * 100) / 100;
  const name = str(b.name, 100);
  const recipient = mode === 'delivery' ? str(b.recipient, 40) : '';
  const row = await env.DB.prepare(
    'INSERT INTO orders (key,user_id,lang,name,phone,mode,address,recipient,date,time,items,extras,fee,total,card,note,history) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16,?17) ON CONFLICT(key) DO UPDATE SET key = excluded.key RETURNING *',
  ).bind(key, user?.id || null, lang, name, phone, mode, address, recipient, date, time, JSON.stringify(items), JSON.stringify(extras), fee, total, str(b.card, 600), str(b.note, 600), JSON.stringify([{ s: 'new', t: new Date().toISOString() }])).first();
  if (user) {
    await env.DB.prepare("UPDATE users SET name = COALESCE(NULLIF(name,''), ?2), phone = COALESCE(NULLIF(phone,''), ?3) WHERE id = ?1").bind(user.id, name, phone).run();
    if (b.save_address && address) await addAddress(env, user.id, { address, phone: recipient });
  }
  if (s.email && mailEnabled(env)) {
    const text = [`შეკვეთა №${orderNo(row.id)}`, ...items.map((i) => `• ${i.name} × ${i.qty}`), ...extras.map((x) => `• ${x.name}`), `სულ: ${total} ₾`, `${mode === 'pickup' ? 'გატანა' : 'მიტანა'}: ${date}, ${time}`, '', `${ORIGIN}/admin/#orders`].join('\n');
    ctx.waitUntil(sendMail(env, { to: s.email, subject: `ახალი შეკვეთა №${orderNo(row.id)}`, text }).catch((e) => console.error(e)));
  }
  return reply(row);
}

// ---------- account data ----------
async function addAddress(env, uid, b) {
  const address = str(b.address, 400);
  if (address.length < 4) return false;
  const have = await env.DB.prepare('SELECT count(*) n, sum(address = ?2) same FROM addresses WHERE user_id = ?1').bind(uid, address).first();
  if (have.same || have.n >= 20) return !!have.same;
  await env.DB.prepare('INSERT INTO addresses (id,user_id,label,address,phone) VALUES (?1,?2,?3,?4,?5)').bind(crypto.randomUUID(), uid, str(b.label, 60), address, str(b.phone, 40)).run();
  return true;
}
const all = async (env, sql, ...a) => (await env.DB.prepare(sql).bind(...a).all()).results;
async function profile(env, u) {
  const [orders, addresses, reminders] = await Promise.all([
    all(env, 'SELECT * FROM orders WHERE user_id = ?1 ORDER BY id DESC LIMIT 50', u.id),
    all(env, 'SELECT id,label,address,phone FROM addresses WHERE user_id = ?1 ORDER BY rowid DESC', u.id),
    all(env, 'SELECT id,title,month,day,days_before FROM reminders WHERE user_id = ?1 ORDER BY month, day', u.id),
  ]);
  return {
    user: { email: u.email, name: u.name || '', phone: u.phone || '', reminders_ok: !!u.reminders_ok_at },
    mail: mailEnabled(env),
    favs: JSON.parse(u.favs || '[]'),
    addresses, reminders,
    orders: orders.map(toOrder).map((o) => ({ no: o.no, status: o.status, mode: o.mode, date: o.date, time: o.time, total: o.total, items: o.items, created_at: o.created_at })),
  };
}
const unsubSig = (env, uid) => hmac(secretKey(env), 'unsub:' + uid);

const MAIL = {
  ka: { code: 'შესვლის კოდი', body: (c) => `შენი კოდია: ${c}\n\nკოდი 10 წუთი მოქმედებს. თუ შესვლა შენ არ მოგითხოვია, ეს წერილი უგულებელყავი.\n\nmonoflowers.ge` },
  en: { code: 'Your sign-in code', body: (c) => `Your code: ${c}\n\nIt works for 10 minutes. If you did not ask to sign in, ignore this email.\n\nmonoflowers.ge` },
  ru: { code: 'Код для входа', body: (c) => `Ваш код: ${c}\n\nКод действует 10 минут. Если вы не запрашивали вход, просто проигнорируйте это письмо.\n\nmonoflowers.ge` },
};
const REMIND = {
  ka: (r, d) => [`${r.title}: ${d}`, `შეგახსენებთ: „${r.title}“ არის ${d}.\n\nაირჩიე თაიგული: ${ORIGIN}/catalog/\n\nშეხსენებების გამორთვა: `],
  en: (r, d) => [`${r.title}: ${d}`, `A reminder: “${r.title}” is on ${d}.\n\nChoose a bouquet: ${ORIGIN}/en/catalog/\n\nTurn reminders off: `],
  ru: (r, d) => [`${r.title}: ${d}`, `Напоминаем: «${r.title}» — ${d}.\n\nВыбрать букет: ${ORIGIN}/ru/catalog/\n\nОтключить напоминания: `],
};

// Called once a day by a scheduled job with the CRON_SECRET header.
async function sendReminders(env) {
  const today = tbilisiDate();
  const t0 = Date.parse(today);
  let sent = 0;
  for (const r of await all(env, 'SELECT r.*, u.email, u.lang FROM reminders r JOIN users u ON u.id = r.user_id WHERE u.reminders_ok_at IS NOT NULL')) {
    const y = Number(today.slice(0, 4));
    const next = [y, y + 1].map((yy) => new Date(Date.UTC(yy, r.month - 1, r.day)).toISOString().slice(0, 10)).find((d) => d >= today);
    const left = Math.round((Date.parse(next) - t0) / 864e5);
    if (left > r.days_before || r.sent_for === next) continue;
    const claim = await env.DB.prepare('UPDATE reminders SET sent_for = ?2 WHERE id = ?1 AND sent_for IS NOT ?2 RETURNING id').bind(r.id, next).first();
    if (!claim) continue;
    try {
      const lang = langOf(r.lang);
      const [subject, text] = REMIND[lang](r, `${String(r.day).padStart(2, '0')}.${String(r.month).padStart(2, '0')}`);
      await sendMail(env, { to: r.email, subject, text: `${text}${ORIGIN}/unsubscribe/?u=${r.user_id}&s=${await unsubSig(env, r.user_id)}` });
      sent++;
    } catch (e) {
      console.error(e);
      await env.DB.prepare('UPDATE reminders SET sent_for = ?2 WHERE id = ?1').bind(r.id, r.sent_for).run();
    }
  }
  return sent;
}

export async function unsubscribe(req, env) {
  const url = new URL(req.url);
  const uid = url.searchParams.get('u') || '';
  const ok = safeEq(url.searchParams.get('s') || '', await unsubSig(env, uid));
  const u = ok ? await env.DB.prepare('SELECT lang FROM users WHERE id = ?1').bind(uid).first() : null;
  const t = translator(langOf(u?.lang));
  const done = u && req.method === 'POST';
  if (done) await env.DB.prepare('UPDATE users SET reminders_ok_at = NULL WHERE id = ?1').bind(uid).run();
  const body = !u ? t('ბმული აღარ მოქმედებს.') : done ? t('შეხსენებები გამორთულია.') : `<form method="post"><button style="font:inherit;padding:14px 20px">${t('შეხსენებების გამორთვა')}</button></form>`;
  return html(`<!doctype html><html lang="${langOf(u?.lang)}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>monoflowers</title><body style="font:16px/1.5 system-ui;padding:32px">${body}<p><a href="/">monoflowers.ge</a></p>`, { headers: { 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });
}

// ---------- API ----------
export async function customerApi(req, env, ctx, path) {
  const method = req.method;
  if (path === 'cron/reminders' && method === 'POST') {
    const given = req.headers.get('x-cron-secret') || '';
    if (!env.CRON_SECRET || !safeEq(given, String(env.CRON_SECRET))) return bad('forbidden', 403);
    if (!mailEnabled(env)) return bad('mail is not configured', 503);
    return json({ sent: await sendReminders(env) });
  }
  let b = {};
  if (method !== 'GET') {
    const origin = req.headers.get('origin');
    if ((origin && origin !== new URL(req.url).origin) || req.headers.get('x-mf') !== '1') return bad('forbidden', 403);
    if (Number(req.headers.get('content-length')) > 40000) return bad('too big', 413);
    try { b = (await req.json()) || {}; } catch {}
  }

  if (path === 'auth/email' && method === 'POST') {
    const email = str(b.email, 200).toLowerCase();
    if (!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z0-9-]{2,}$/.test(email)) return bad('email');
    if (!mailEnabled(env)) return bad('off', 503);
    const eh = (await hmac(secretKey(env), 'email:' + email)).slice(0, 22);
    if (!(await allow(env, await ipKey(env, req, 'mail'), 10, 3600)) || !(await allow(env, 'wait:' + eh, 1, 45)) || !(await allow(env, 'mail:' + eh, 6, 3600))) return bad('limit', 429);
    // rejection sampling keeps all million codes equally likely
    let n;
    do n = crypto.getRandomValues(new Uint32Array(1))[0]; while (n >= 4294000000);
    const code = String(n % 1000000).padStart(6, '0');
    await env.DB.prepare('INSERT INTO login_codes (email,code_hash,expires_at,attempts) VALUES (?1,?2,?3,0) ON CONFLICT(email) DO UPDATE SET code_hash=excluded.code_hash, expires_at=excluded.expires_at, attempts=0')
      .bind(email, await hmac(secretKey(env), `code:${email}:${code}`), now() + 600).run();
    const m = MAIL[langOf(b.lang)];
    try { await sendMail(env, { to: email, subject: `${m.code}: ${code}`, text: m.body(code) }); } catch (e) { console.error(e); return bad('send', 502); }
    return json({ ok: true });
  }
  if (path === 'auth/verify' && method === 'POST') {
    const email = str(b.email, 200).toLowerCase();
    if (!(await allow(env, await ipKey(env, req, 'code'), 40, 3600))) return bad('limit', 429);
    const row = await env.DB.prepare('UPDATE login_codes SET attempts = attempts + 1 WHERE email = ?1 AND expires_at > ?2 AND attempts < 5 RETURNING code_hash').bind(email, now()).first();
    if (!row || !safeEq(row.code_hash, await hmac(secretKey(env), `code:${email}:${str(b.code, 12).replace(/\D/g, '')}`))) return bad('code', 401);
    // one use only, even when two requests arrive together
    const used = await env.DB.prepare('DELETE FROM login_codes WHERE email = ?1 AND code_hash = ?2 RETURNING email').bind(email, row.code_hash).first();
    if (!used) return bad('code', 401);
    return json({ ok: true }, 200, { 'set-cookie': await startSession(env, { email, lang: langOf(b.lang) }) });
  }

  const u = await currentUser(req, env);
  if (path === 'orders' && method === 'POST') return createOrder(req, env, ctx, b, u);
  if (path === 'me' && method === 'GET') return json(u ? await profile(env, u) : { user: null, google: googleOn(env), email: mailEnabled(env) });
  if (path === 'auth/logout' && method === 'POST') {
    await env.DB.prepare('DELETE FROM user_sessions WHERE token_hash = ?1').bind(await sha256(cookie(req, COOKIE))).run();
    return json({ ok: true }, 200, { 'set-cookie': setCookie(COOKIE, '', 0) });
  }
  if (!u) return bad('login', 401);

  if (path === 'me' && method === 'PUT') {
    await env.DB.prepare('UPDATE users SET name=?2, phone=?3, lang=?4 WHERE id=?1').bind(u.id, str(b.name, 100), str(b.phone, 40), langOf(b.lang)).run();
    return json({ ok: true });
  }
  if (path === 'me/favs' && method === 'PUT') {
    const favs = [...new Set((Array.isArray(b.favs) ? b.favs : []).filter((x) => /^[\w-]{1,80}$/.test(x)))].slice(0, 200);
    await env.DB.prepare('UPDATE users SET favs=?2 WHERE id=?1').bind(u.id, JSON.stringify(favs)).run();
    return json({ ok: true });
  }
  if (path === 'me/addresses' && method === 'POST') return (await addAddress(env, u.id, b)) ? json({ ok: true }) : bad('address');
  if (path === 'me/reminders' && method === 'POST') {
    const [title, month, day] = [str(b.title, 80), Number(b.month), Number(b.day)];
    const before = [1, 3, 7].includes(Number(b.days_before)) ? Number(b.days_before) : 3;
    // 2024 is a leap year, so 29 February is accepted
    const d = new Date(Date.UTC(2024, month - 1, day));
    if (!title || !Number.isInteger(month) || !Number.isInteger(day) || month < 1 || month > 12 || d.getUTCDate() !== day || d.getUTCMonth() !== month - 1) return bad('reminder');
    if (!u.reminders_ok_at && b.consent !== true) return bad('consent');
    const { n } = await env.DB.prepare('SELECT count(*) n FROM reminders WHERE user_id=?1').bind(u.id).first();
    if (n >= 30) return bad('limit', 429);
    await env.DB.prepare("UPDATE users SET reminders_ok_at = COALESCE(reminders_ok_at, datetime('now')), lang = ?2 WHERE id=?1").bind(u.id, langOf(b.lang)).run();
    await env.DB.prepare('INSERT INTO reminders (id,user_id,title,month,day,days_before) VALUES (?1,?2,?3,?4,?5,?6)').bind(crypto.randomUUID(), u.id, title, month, day, before).run();
    return json({ ok: true });
  }
  const m = path.match(/^me\/(addresses|reminders)\/([\w-]{36})$/);
  if (m && method === 'DELETE') {
    await env.DB.prepare(`DELETE FROM ${m[1]} WHERE id=?1 AND user_id=?2`).bind(m[2], u.id).run();
    return json({ ok: true });
  }
  if (path === 'me' && method === 'DELETE') {
    await env.DB.prepare(`UPDATE orders SET ${SCRUB}, user_id=NULL WHERE user_id=?1 AND status IN ('done','cancelled')`).bind(u.id).run();
    await env.DB.prepare('UPDATE orders SET scrub=1, user_id=NULL WHERE user_id=?1').bind(u.id).run();
    for (const t of ['addresses', 'reminders', 'user_sessions']) await env.DB.prepare(`DELETE FROM ${t} WHERE user_id=?1`).bind(u.id).run();
    await env.DB.prepare('DELETE FROM login_codes WHERE email=?1').bind(u.email).run();
    await env.DB.prepare('DELETE FROM users WHERE id=?1').bind(u.id).run();
    return json({ ok: true }, 200, { 'set-cookie': setCookie(COOKIE, '', 0) });
  }
  return bad('not found', 404);
}

// ---------- Google sign-in (authorization code + PKCE) ----------
export async function googleAuth(req, env, path) {
  const url = new URL(req.url);
  const go = (to, ...cookies) => {
    const h = new Headers({ location: to, 'cache-control': 'no-store' });
    cookies.forEach((c) => h.append('set-cookie', c));
    return new Response(null, { status: 302, headers: h });
  };
  if (!googleOn(env)) return go('/account/');
  const redirect = url.origin + '/auth/google/callback';
  if (path === '/auth/google') {
    const [state, nonce, verifier] = [randomToken(16), randomToken(16), randomToken(32)];
    const lang = langOf(url.searchParams.get('lang'));
    const q = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: redirect, response_type: 'code', scope: 'openid email profile', state, nonce, code_challenge: await sha256(verifier), code_challenge_method: 'S256', prompt: 'select_account', hl: lang });
    return go('https://accounts.google.com/o/oauth2/v2/auth?' + q, setCookie(STATE, [state, nonce, verifier, lang].join('.'), 600));
  }
  const [state = '', nonce = '', verifier = '', l] = cookie(req, STATE).split('.');
  const lang = langOf(l);
  const home = (lang === 'ka' ? '' : '/' + lang) + '/account/';
  const fail = () => go(home + '?e=google', setCookie(STATE, '', 0));
  const code = url.searchParams.get('code');
  if (!state || !code || !safeEq(state, url.searchParams.get('state') || '')) return fail();
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: redirect, grant_type: 'authorization_code', code_verifier: verifier }) });
  if (!r.ok) return fail();
  // The token comes straight from Google over TLS, so its claims are checked but the signature need not be.
  let c;
  try {
    const part = (await r.json()).id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    c = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(part), (x) => x.charCodeAt(0))));
  } catch { return fail(); }
  if (c.aud !== env.GOOGLE_CLIENT_ID || !['https://accounts.google.com', 'accounts.google.com'].includes(c.iss) || c.exp < now() || c.nonce !== nonce || !c.sub || !c.email || c.email_verified !== true) return fail();
  return go(home, await startSession(env, { email: String(c.email).toLowerCase(), sub: c.sub, name: str(c.name, 100), lang }), setCookie(STATE, '', 0));
}
