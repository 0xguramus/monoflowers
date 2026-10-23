import { json, missingEnv, checkPassword, makeCookie, clearCookie, isAuthed, rateState, rateFail, rateReset, gh, serializeProduct, validate, slugify, validId, PRODUCTS_DIR, IMAGES_DIR, CATEGORIES } from './_lib.js';

const MAX_IMG = 2.5 * 1024 * 1024; // bytes after base64 decode, per image (client compresses to ~300 KB)

export async function onRequest(ctx) {
  const { request, env, params } = ctx;
  const action = (params.path || []).join('/');
  const method = request.method;
  const missing = missingEnv(env);

  if (action === 'status' && method === 'GET') {
    return json({ configured: !missing.length, missing, authed: !missing.length && (await isAuthed(request, env)) });
  }
  if (missing.length) return json({ error: 'not_configured', missing }, 503);

  // CSRF: state-changing requests must be same-origin JSON
  if (method !== 'GET') {
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin) return json({ error: 'bad_origin' }, 403);
    if (!(request.headers.get('content-type') || '').includes('application/json')) return json({ error: 'bad_content_type' }, 415);
  }

  if (action === 'login' && method === 'POST') {
    const ip = request.headers.get('cf-connecting-ip') || 'local';
    const st = await rateState(env, ip);
    if (st.blocked) return json({ error: 'rate_limited', retry: st.retry }, 429);
    let body = {}; try { body = await request.json(); } catch {}
    if (typeof body.password !== 'string' || !(await checkPassword(env, body.password))) {
      await rateFail(env, st);
      await new Promise(r => setTimeout(r, 400));
      return json({ error: 'bad_password' }, 401);
    }
    await rateReset(env, st);
    return json({ ok: true }, 200, { 'set-cookie': await makeCookie(env) });
  }
  if (action === 'logout' && method === 'POST') return json({ ok: true }, 200, { 'set-cookie': clearCookie() });

  if (!(await isAuthed(request, env))) return json({ error: 'unauthorized' }, 401);
  const G = gh(env);

  try {
    if (action === 'products' && method === 'GET') {
      const list = await G.listProducts();
      return json({ products: list.map(p => ({ id: p.id, ...p.data })), categories: CATEGORIES });
    }

    if (action === 'save' && method === 'POST') {
      const b = await request.json();
      const d = b.data || {};
      const clean = {
        name: String(d.name || '').trim(), price: num(d.price), old_price: d.old_price === '' || d.old_price == null ? null : num(d.old_price),
        order: d.order === '' || d.order == null ? null : num(d.order), category: d.category, available: !!d.available, featured: !!d.featured,
        description: String(d.description || '').trim().replace(/\s+/g, ' '), example: !!d.example, images: [],
      };
      const errs = validate(clean);
      if (errs.length) return json({ error: 'invalid', fields: errs }, 400);
      const list = await G.listProducts();
      const isNew = !b.id;
      let id = b.id;
      if (isNew) { const base = slugify(clean.name); id = base; let n = 2; while (list.some(p => p.id === id)) id = `${base}-${n++}`; }
      if (!validId(id)) return json({ error: 'bad_id' }, 400);
      const old = list.find(p => p.id === id);
      if (!isNew && !old) return json({ error: 'not_found' }, 404);
      const imgs = Array.isArray(b.images) ? b.images.slice(0, 4) : [];
      const files = []; const stamp = Date.now().toString(36);
      imgs.forEach((im, i) => {
        if (typeof im === 'string' && /^\/images\/[\w./-]+$/.test(im) && !im.includes('..')) { clean.images.push(im); return; }
        const m = typeof im === 'object' && im && /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(im.dataUrl || '');
        if (!m) throw new Error('bad image');
        if (m[2].length * 0.75 > MAX_IMG) throw new Error('image too large');
        const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
        const name = `${id}-${stamp}-${i + 1}.${ext}`;
        files.push({ path: `${IMAGES_DIR}/${name}`, base64: m[2] });
        clean.images.push(`/images/products/${name}`);
      });
      files.push({ path: `${PRODUCTS_DIR}/${id}.md`, content: serializeProduct(clean, old?.body || '') });
      const sha = await G.commit(`admin: ${isNew ? 'add' : 'update'} ${id}`, files);
      return json({ ok: true, id, commit: sha });
    }

    if (action === 'delete' && method === 'POST') {
      const { id } = await request.json();
      if (!validId(id || '')) return json({ error: 'bad_id' }, 400);
      const list = await G.listProducts();
      const p = list.find(x => x.id === id);
      if (!p) return json({ error: 'not_found' }, 404);
      // delete images only if no other product uses them (and they are in the products image folder)
      const others = new Set(list.filter(x => x.id !== id).flatMap(x => x.data.images || []));
      const files = [{ path: `${PRODUCTS_DIR}/${id}.md`, delete: true }];
      (p.data.images || []).filter(i => i.startsWith('/images/products/') && !others.has(i)).forEach(i => files.push({ path: 'public' + i, delete: true }));
      const sha = await G.commit(`admin: delete ${id}`, files);
      return json({ ok: true, commit: sha });
    }
  } catch (e) {
    return json({ error: 'server', message: String(e.message || e).slice(0, 300) }, 500);
  }
  return json({ error: 'not_found' }, 404);
}
function num(v) { const n = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : NaN; }
