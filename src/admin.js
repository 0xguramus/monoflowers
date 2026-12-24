// Admin: password login (ADMIN_PASSWORD), signed cookie (SESSION_SECRET), JSON API on D1 + R2.
import { json, slugify, CATEGORIES, esc } from './lib/util.js';
import { toProduct, getSettings, DEFAULT_SITE } from './lib/data.js';
import { cleanOptions, cheapest } from './lib/options.js';
import { cleanTrust, TRUST, REVIEWS_NEED, RATING_NEED } from './lib/trust.js';
import { hmac, safeEq, secretKey } from './lib/crypto.js';
import { STATUSES, toOrder, setStatus, tbilisiDate } from './lib/orders.js';

const COOKIE = 'mf_admin';
const MAX_AGE = 30 * 24 * 3600;
export const adminEnabled = (env) => !!env.ADMIN_PASSWORD;
const key = secretKey;

async function checkPassword(env, pw) {
  const [a, b] = await Promise.all([hmac(key(env), 'pw:' + pw), hmac(key(env), 'pw:' + env.ADMIN_PASSWORD)]);
  return safeEq(a, b);
}
async function makeCookie(env) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  return `${COOKIE}=${exp}.${await hmac(key(env), 'session:' + exp)}; Path=/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${MAX_AGE}`;
}
const clearCookie = () => `${COOKIE}=; Path=/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
export async function isAuthed(req, env) {
  if (!adminEnabled(env)) return false;
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)mf_admin=([^;]+)/);
  if (!m) return false;
  const [exp, sig] = m[1].split('.');
  if (!exp || !sig || +exp < Date.now() / 1000) return false;
  return safeEq(sig, await hmac(key(env), 'session:' + exp));
}

// login rate limit: 5 failures per 15 minutes per IP (KV ADMIN_KV)
const WINDOW = 15 * 60;
const LIMIT = 5;
async function rate(env, ip) {
  const key = 'fail:' + ip;
  const now = Date.now() / 1000;
  let s = null;
  try { s = JSON.parse((await env.ADMIN_KV?.get(key)) || 'null'); } catch {}
  if (!s || now - s.t > WINDOW) s = { n: 0, t: now };
  return {
    blocked: s.n >= LIMIT,
    retry: Math.ceil(WINDOW - (now - s.t)),
    fail: async () => { s.n++; try { await env.ADMIN_KV?.put(key, JSON.stringify(s), { expirationTtl: WINDOW + 60 }); } catch {} },
    reset: async () => { try { await env.ADMIN_KV?.delete(key); } catch {} },
  };
}

// ---------- pages ----------
const shell = (title, script) => `<!doctype html>
<html lang="ka"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow"><title>${esc(title)} · monoflowers</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Georgian:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/assets/admin.css?v=5"></head>
<body><div id="app"><p class="loading">იტვირთება…</p></div>
<script type="module" src="/assets/${script}?v=5"></script></body></html>`;

const pageHeaders = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'x-frame-options': 'DENY', 'referrer-policy': 'same-origin' };
export const adminPage = () => new Response(shell('მართვის პანელი', 'admin.js'), { headers: pageHeaders });
export const photosPage = () => new Response(shell('ფოტოების საცავი', 'photos.js'), { headers: pageHeaders });

// ---------- helpers ----------
const bad = (msg, status = 400) => json({ error: msg }, status);
const num = (v) => (v === '' || v == null || isNaN(Number(v)) ? null : Number(v));
const rand = () => Math.random().toString(36).slice(2, 10);
const IMG_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

function cleanProduct(b, existing = {}) {
  const name = String(b.name ?? existing.name ?? '').trim();
  // an admin page opened before options existed does not send them: keep what is saved
  const options = b.options === undefined ? existing.options || null : cleanOptions(b.options);
  // with options, the product's own price is the cheapest one: cards, sorting and filters use it
  const base = options ? cheapest(options) : b;
  const price = num(base.price ?? existing.price);
  const category = String(b.category ?? existing.category ?? '');
  if (!name) throw new Error('სახელი აუცილებელია');
  if (price == null || price < 0) throw new Error('ფასი არასწორია');
  if (!CATEGORIES[category]) throw new Error('კატეგორია არასწორია');
  const images = Array.isArray(b.images) ? b.images.filter((x) => typeof x === 'string' && /^\/img\/products\/[\w.-]+$/.test(x)).slice(0, 8) : existing.images || [];
  const old = num(base.old_price);
  return {
    name,
    price,
    old_price: old && old > 0 ? old : null,
    sort_order: num(b.sort_order),
    category,
    images: JSON.stringify(images),
    options: options ? JSON.stringify(options) : '',
    available: b.available === false || b.available === 0 ? 0 : 1,
    featured: b.featured ? 1 : 0,
    description: String(b.description ?? '').trim().slice(0, 600),
    body: String(b.body ?? '').slice(0, 20000),
  };
}

async function uniqueSlug(env, base, table) {
  let s = base || 'item-' + rand();
  for (let i = 2; await env.DB.prepare(`SELECT 1 FROM ${table} WHERE slug = ?1`).bind(s).first(); i++) s = `${base}-${i}`;
  return s;
}

function cleanSettings(b) {
  const cur = { ...DEFAULT_SITE };
  const str = (k, n = 300) => String(b[k] ?? cur[k] ?? '').trim().slice(0, n);
  return {
    name: str('name', 60) || 'monoflowers',
    tagline: str('tagline', 200),
    phone: str('phone', 40),
    whatsapp: String(b.whatsapp ?? '').replace(/\D/g, '').slice(0, 20),
    instagram: str('instagram', 60).replace(/^@/, ''),
    address: str('address', 200),
    hours: str('hours', 100),
    email: str('email', 120),
    about: str('about', 3000),
    delivery_note: str('delivery_note', 300),
    delivery_fee: Math.max(0, num(b.delivery_fee) ?? 0),
    extras: (Array.isArray(b.extras) ? b.extras : [])
      .map((x) => ({ name: String(x?.name || '').trim().slice(0, 60), price: Math.max(0, num(x?.price) ?? 0) }))
      .filter((x) => x.name)
      .slice(0, 12),
    slides: (Array.isArray(b.slides) ? b.slides : [])
      .map((x) => ({
        image: /^\/img\/[\w./-]+$/.test(x?.image || '') ? x.image : '',
        title: String(x?.title || '').trim().slice(0, 120),
        subtitle: String(x?.subtitle || '').trim().slice(0, 240),
        note: String(x?.note || '').trim().slice(0, 120),
        button_text: String(x?.button_text || '').trim().slice(0, 40),
        button_link: /^\/[\w./-]*$/.test(x?.button_link || '') ? x.button_link : '/',
      }))
      .filter((x) => x.title)
      .slice(0, 6),
    trust: cleanTrust(b.trust),
  };
}

async function readBody(req) {
  try { return await req.json(); } catch { return {}; }
}

// ---------- API ----------
export async function adminApi(req, env, path) {
  const method = req.method;
  if (!adminEnabled(env)) return bad('ადმინი ამ მისამართზე გამორთულია', 503);

  // CSRF: every write must come from this origin with our header
  if (method !== 'GET') {
    const origin = req.headers.get('origin');
    if ((origin && origin !== new URL(req.url).origin) || req.headers.get('x-admin') !== '1') return bad('forbidden', 403);
  }

  if (path === 'login' && method === 'POST') {
    const ip = req.headers.get('cf-connecting-ip') || 'x';
    const r = await rate(env, ip);
    if (r.blocked) return bad(`ბევრი მცდელობა. სცადე ${Math.ceil(r.retry / 60)} წუთში.`, 429);
    const { password = '' } = await readBody(req);
    if (!(await checkPassword(env, String(password)))) {
      await r.fail();
      return bad('პაროლი არასწორია', 401);
    }
    await r.reset();
    return json({ ok: true }, 200, { 'set-cookie': await makeCookie(env) });
  }
  if (path === 'logout' && method === 'POST') return json({ ok: true }, 200, { 'set-cookie': clearCookie() });

  if (!(await isAuthed(req, env))) return bad('შესვლა საჭიროა', 401);
  if (path === 'me') return json({ ok: true });

  let m;
  // orders
  if (path === 'orders' && method === 'GET') {
    const f = new URL(req.url).searchParams.get('f') || 'open';
    const where = { open: "status NOT IN ('done','cancelled')", new: "status = 'new'", today: 'date = ?1', done: "status IN ('done','cancelled')" }[f] || '1';
    const st = env.DB.prepare(`SELECT * FROM orders WHERE ${where} ORDER BY ${f === 'done' || f === 'all' ? 'id DESC' : 'date, time, id'} LIMIT 200`);
    const [{ results }, sum] = await Promise.all([
      (f === 'today' ? st.bind(tbilisiDate()) : st).all(),
      env.DB.prepare("SELECT sum(status='new') fresh, sum(status NOT IN ('done','cancelled')) open, sum(date=?1 AND status<>'cancelled') today, sum(CASE WHEN date=?1 AND status<>'cancelled' THEN total ELSE 0 END) today_sum FROM orders").bind(tbilisiDate()).first(),
    ]);
    return json({ orders: results.map(toOrder), sum });
  }
  if ((m = path.match(/^orders\/(\d+)$/))) {
    const find = () => env.DB.prepare('SELECT * FROM orders WHERE id=?1').bind(Number(m[1])).first();
    const row = await find();
    if (!row) return bad('შეკვეთა ვერ მოიძებნა', 404);
    if (method === 'PATCH') {
      const b = await readBody(req);
      if (b.status !== undefined) {
        if (!STATUSES.includes(b.status)) return bad('სტატუსი არასწორია');
        if (b.status !== row.status) await setStatus(env, row, b.status);
      }
      if (b.admin_note !== undefined) await env.DB.prepare("UPDATE orders SET admin_note=?2, updated_at=datetime('now') WHERE id=?1").bind(row.id, String(b.admin_note).trim().slice(0, 1000)).run();
    }
    return json(toOrder(await find()));
  }
  // products
  if (path === 'products' && method === 'GET') {
    const { results } = await env.DB.prepare('SELECT * FROM products ORDER BY available DESC, COALESCE(sort_order, 9999), created_at DESC').all();
    return json(results.map(toProduct));
  }
  if (path === 'products' && method === 'POST') {
    const b = await readBody(req);
    let p;
    try { p = cleanProduct(b); } catch (e) { return bad(e.message); }
    const slug = await uniqueSlug(env, slugify(b.slug || b.name), 'products');
    await env.DB.prepare('INSERT INTO products (slug,name,price,old_price,sort_order,category,images,available,featured,description,body,options) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12)')
      .bind(slug, p.name, p.price, p.old_price, p.sort_order, p.category, p.images, p.available, p.featured, p.description, p.body, p.options)
      .run();
    return json(toProduct(await env.DB.prepare('SELECT * FROM products WHERE slug=?1').bind(slug).first()));
  }
  if ((m = path.match(/^products\/([\w-]+)$/))) {
    const row = await env.DB.prepare('SELECT * FROM products WHERE slug=?1').bind(m[1]).first();
    if (!row) return bad('ვერ მოიძებნა', 404);
    if (method === 'DELETE') {
      await env.DB.prepare('DELETE FROM products WHERE slug=?1').bind(m[1]).run();
      await env.DB.prepare('UPDATE photo_inbox SET product_id=NULL WHERE product_id=?1').bind(m[1]).run();
      return json({ ok: true });
    }
    if (method === 'PUT' || method === 'PATCH') {
      const b = await readBody(req);
      const cur = toProduct(row);
      let p;
      try { p = cleanProduct(method === 'PATCH' ? { ...cur, ...b } : b, cur); } catch (e) { return bad(e.message); }
      await env.DB.prepare("UPDATE products SET name=?2,price=?3,old_price=?4,sort_order=?5,category=?6,images=?7,available=?8,featured=?9,description=?10,body=?11,options=?12,updated_at=datetime('now') WHERE slug=?1")
        .bind(m[1], p.name, p.price, p.old_price, p.sort_order, p.category, p.images, p.available, p.featured, p.description, p.body, p.options)
        .run();
      return json(toProduct(await env.DB.prepare('SELECT * FROM products WHERE slug=?1').bind(m[1]).first()));
    }
  }

  // posts
  if (path === 'posts' && method === 'GET') {
    const { results } = await env.DB.prepare('SELECT * FROM posts ORDER BY date DESC').all();
    return json(results);
  }
  const cleanPost = (b) => {
    const title = String(b.title || '').trim().slice(0, 200);
    if (!title) throw new Error('სათაური აუცილებელია');
    const date = /^\d{4}-\d{2}-\d{2}$/.test(b.date || '') ? b.date : new Date().toISOString().slice(0, 10);
    const cover = /^\/img\/[\w./-]+$/.test(b.cover || '') ? b.cover : null;
    return { title, date, cover, excerpt: String(b.excerpt || '').trim().slice(0, 400), body: String(b.body || '').slice(0, 60000), draft: b.draft ? 1 : 0 };
  };
  if (path === 'posts' && method === 'POST') {
    const b = await readBody(req);
    let p;
    try { p = cleanPost(b); } catch (e) { return bad(e.message); }
    const slug = await uniqueSlug(env, `${p.date}-${slugify(b.slug || p.title)}`.replace(/-+$/, ''), 'posts');
    await env.DB.prepare('INSERT INTO posts (slug,title,date,cover,excerpt,body,draft) VALUES (?1,?2,?3,?4,?5,?6,?7)').bind(slug, p.title, p.date, p.cover, p.excerpt, p.body, p.draft).run();
    return json(await env.DB.prepare('SELECT * FROM posts WHERE slug=?1').bind(slug).first());
  }
  if ((m = path.match(/^posts\/([\w-]+)$/))) {
    if (method === 'DELETE') {
      await env.DB.prepare('DELETE FROM posts WHERE slug=?1').bind(m[1]).run();
      return json({ ok: true });
    }
    if (method === 'PUT') {
      let p;
      try { p = cleanPost(await readBody(req)); } catch (e) { return bad(e.message); }
      await env.DB.prepare("UPDATE posts SET title=?2,date=?3,cover=?4,excerpt=?5,body=?6,draft=?7,example=0,updated_at=datetime('now') WHERE slug=?1").bind(m[1], p.title, p.date, p.cover, p.excerpt, p.body, p.draft).run();
      return json(await env.DB.prepare('SELECT * FROM posts WHERE slug=?1').bind(m[1]).first());
    }
  }

  // settings
  if (path === 'settings' && method === 'GET') return json({ ...(await getSettings(env)), trust_help: { ...TRUST, reviews: REVIEWS_NEED, rating: RATING_NEED } });
  if (path === 'settings' && method === 'PUT') {
    const s = cleanSettings({ ...(await getSettings(env)), ...(await readBody(req)) });
    await env.DB.prepare("INSERT INTO settings (key,value,updated_at) VALUES ('site',?1,datetime('now')) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at").bind(JSON.stringify(s)).run();
    return json(s);
  }

  // image upload for products / posts / slides
  if (path === 'upload' && method === 'POST') {
    const type = (req.headers.get('content-type') || '').split(';')[0];
    if (!IMG_TYPES[type]) return bad('მხოლოდ JPG, PNG ან WebP');
    const buf = await req.arrayBuffer();
    if (buf.byteLength > 8 * 1024 * 1024) return bad('ფაილი ძალიან დიდია');
    const base = slugify(new URL(req.url).searchParams.get('name') || '') || 'photo';
    const key = `products/${base}-${rand()}.${IMG_TYPES[type]}`;
    await env.IMAGES.put(key, buf, { httpMetadata: { contentType: type, cacheControl: 'public, max-age=31536000, immutable' } });
    return json({ path: '/img/' + key });
  }

  // light copies of product photos for cards: thumbs/products/<same name>, made in the admin's browser
  if (path === 'thumbs' && method === 'GET') {
    const list = async (prefix) => {
      const out = [];
      let cursor;
      do {
        const r = await env.IMAGES.list({ prefix, cursor });
        out.push(...r.objects);
        cursor = r.truncated ? r.cursor : undefined;
      } while (cursor);
      return out;
    };
    const have = new Set((await list('thumbs/products/')).map((o) => o.key.slice('thumbs/'.length)));
    const { results } = await env.DB.prepare('SELECT images FROM products').all();
    const inUse = new Set(results.flatMap((r) => toProduct(r).images));
    return json({ missing: (await list('products/')).filter((o) => o.size > 60000 && !have.has(o.key) && inUse.has('/img/' + o.key)).map((o) => '/img/' + o.key) });
  }
  if (path === 'thumbs' && method === 'POST') {
    const key = new URL(req.url).searchParams.get('path')?.replace(/^\/img\//, '') || '';
    if (!/^products\/[\w.-]+$/.test(key) || !(await env.IMAGES.head(key))) return bad('ფოტო ვერ მოიძებნა', 404);
    const buf = await req.arrayBuffer();
    if ((req.headers.get('content-type') || '') !== 'image/jpeg' || !buf.byteLength || buf.byteLength > 1024 * 1024) return bad('ფაილი არასწორია');
    await env.IMAGES.put('thumbs/' + key, buf, { httpMetadata: { contentType: 'image/jpeg' } });
    return json({ ok: true });
  }

  // photo storage (inbox/ in R2 + photo_inbox table)
  if (path === 'photos' && method === 'GET') {
    const u = new URL(req.url);
    const status = u.searchParams.get('status');
    const before = u.searchParams.get('before');
    const limit = Math.min(200, Number(u.searchParams.get('limit')) || 60);
    const where = [];
    const args = [];
    if (['new', 'keep', 'reject'].includes(status)) { where.push(`status = ?${args.length + 1}`); args.push(status); }
    if (before) { where.push(`created_at < ?${args.length + 1}`); args.push(before); }
    const sql = `SELECT * FROM photo_inbox ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT ${limit}`;
    const { results } = await env.DB.prepare(sql).bind(...args).all();
    const { results: counts } = await env.DB.prepare('SELECT status, count(*) n FROM photo_inbox GROUP BY status').all();
    return json({ items: results, counts: Object.fromEntries(counts.map((c) => [c.status, c.n])) });
  }
  if (path === 'photos/exists' && method === 'POST') {
    // duplicate check before upload: [{name,size,mtime}] -> indexes already stored
    const { files = [] } = await readBody(req);
    const out = [];
    for (let i = 0; i < Math.min(files.length, 1000); i++) {
      const f = files[i];
      const hit = await env.DB.prepare('SELECT 1 FROM photo_inbox WHERE original_name=?1 AND orig_size=?2 AND (orig_mtime=?3 OR orig_mtime IS NULL)').bind(String(f.name || ''), Number(f.size) || 0, Number(f.mtime) || 0).first();
      if (hit) out.push(i);
    }
    return json({ existing: out });
  }
  if (path === 'photos' && method === 'POST') {
    const type = (req.headers.get('content-type') || '').split(';')[0];
    if (!IMG_TYPES[type]) return bad('მხოლოდ JPG, PNG ან WebP');
    const buf = await req.arrayBuffer();
    if (buf.byteLength > 12 * 1024 * 1024) return bad('ფაილი ძალიან დიდია');
    const h = (k) => req.headers.get(k);
    const name = decodeURIComponent(h('x-name') || '').slice(0, 200);
    const origSize = Number(h('x-orig-size')) || null;
    const origMtime = Number(h('x-orig-mtime')) || null;
    if (name && origSize) {
      const dup = await env.DB.prepare('SELECT id FROM photo_inbox WHERE original_name=?1 AND orig_size=?2').bind(name, origSize).first();
      if (dup) return json({ id: dup.id, duplicate: true });
    }
    const id = crypto.randomUUID();
    const key = `inbox/${id}.${IMG_TYPES[type]}`;
    await env.IMAGES.put(key, buf, { httpMetadata: { contentType: type } });
    await env.DB.prepare('INSERT INTO photo_inbox (id,r2_key,original_name,width,height,size,orig_size,orig_mtime,note) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)')
      .bind(id, key, name || null, Number(h('x-width')) || null, Number(h('x-height')) || null, buf.byteLength, origSize, origMtime, (h('x-note') || '').slice(0, 200) || null)
      .run();
    return json({ id });
  }
  if (path === 'photos' && method === 'PATCH') {
    const { ids = [], status } = await readBody(req);
    if (!['new', 'keep', 'reject'].includes(status)) return bad('სტატუსი არასწორია');
    for (const id of ids.slice(0, 500)) await env.DB.prepare('UPDATE photo_inbox SET status=?2 WHERE id=?1').bind(String(id), status).run();
    return json({ ok: true });
  }
  if (path === 'photos/delete' && method === 'POST') {
    const { ids = [] } = await readBody(req);
    for (const id of ids.slice(0, 500)) {
      const row = await env.DB.prepare('SELECT r2_key FROM photo_inbox WHERE id=?1').bind(String(id)).first();
      if (!row) continue;
      if (String(row.r2_key).startsWith('inbox/')) await env.IMAGES.delete(row.r2_key);
      await env.DB.prepare('DELETE FROM photo_inbox WHERE id=?1').bind(String(id)).run();
    }
    return json({ ok: true });
  }
  if (path === 'photos/attach' && method === 'POST') {
    // copy inbox photos into products/ and add them to a product's images
    const { ids = [], slug } = await readBody(req);
    const row = await env.DB.prepare('SELECT * FROM products WHERE slug=?1').bind(String(slug)).first();
    if (!row) return bad('პროდუქტი ვერ მოიძებნა', 404);
    const p = toProduct(row);
    const added = [];
    for (const id of ids.slice(0, 8)) {
      const ph = await env.DB.prepare('SELECT * FROM photo_inbox WHERE id=?1').bind(String(id)).first();
      if (!ph) continue;
      const obj = await env.IMAGES.get(ph.r2_key);
      if (!obj) continue;
      const ext = ph.r2_key.split('.').pop();
      const key = `products/${p.slug}-${rand()}.${ext}`;
      await env.IMAGES.put(key, obj.body, { httpMetadata: { contentType: obj.httpMetadata?.contentType || 'image/jpeg', cacheControl: 'public, max-age=31536000, immutable' } });
      added.push('/img/' + key);
      await env.DB.prepare("UPDATE photo_inbox SET status='keep', product_id=?2 WHERE id=?1").bind(String(id), p.slug).run();
    }
    const images = [...p.images, ...added].slice(0, 8);
    await env.DB.prepare("UPDATE products SET images=?2, updated_at=datetime('now') WHERE slug=?1").bind(p.slug, JSON.stringify(images)).run();
    return json({ ok: true, added, images });
  }
  if ((m = path.match(/^photos\/([\w-]+)\/img$/)) && method === 'GET') {
    const row = await env.DB.prepare('SELECT r2_key FROM photo_inbox WHERE id=?1').bind(m[1]).first();
    if (!row) return bad('ვერ მოიძებნა', 404);
    const obj = await env.IMAGES.get(row.r2_key);
    if (!obj) return bad('ვერ მოიძებნა', 404);
    return new Response(obj.body, { headers: { 'content-type': obj.httpMetadata?.contentType || 'image/jpeg', 'cache-control': 'private, max-age=86400', 'x-robots-tag': 'noindex' } });
  }

  return bad('not found', 404);
}
