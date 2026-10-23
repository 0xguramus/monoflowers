import yaml from 'js-yaml';

export const REPO = { owner: '0xguramus', repo: 'monoflowers', branch: 'main' };
export const PRODUCTS_DIR = 'src/content/products';
export const IMAGES_DIR = 'public/images/products';
export const CATEGORIES = ['red-roses', 'spray-roses', 'roses', 'mixed-flowers'];
const COOKIE = 'mf_admin';
const MAX_AGE = 7 * 24 * 3600;

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', ...headers } });

export function missingEnv(env) {
  return ['ADMIN_PASSWORD', 'SESSION_SECRET', 'GITHUB_TOKEN'].filter(k => !env[k] || String(env[k]).length < (k === 'SESSION_SECRET' ? 32 : 1));
}

const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}
function safeEq(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }

export async function checkPassword(env, pw) {
  // compare HMACs so timing does not depend on the password contents
  const [a, b] = await Promise.all([hmac(env.SESSION_SECRET, 'pw:' + pw), hmac(env.SESSION_SECRET, 'pw:' + env.ADMIN_PASSWORD)]);
  return safeEq(a, b);
}
export async function makeCookie(env) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const v = `${exp}.${await hmac(env.SESSION_SECRET, 'session:' + exp)}`;
  return `${COOKIE}=${v}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${MAX_AGE}`;
}
export const clearCookie = () => `${COOKIE}=; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
export async function isAuthed(request, env) {
  const m = (request.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, sig] = m[1].split('.');
  if (!exp || !sig || +exp < Date.now() / 1000) return false;
  return safeEq(sig, await hmac(env.SESSION_SECRET, 'session:' + exp));
}

// best-effort login rate limit: per isolate memory, plus optional KV binding ADMIN_KV for persistence
const mem = new Map();
const WINDOW = 15 * 60, LIMIT = 5;
export async function rateState(env, ip) {
  const key = 'fail:' + ip, now = Date.now() / 1000;
  let s = mem.get(key);
  if (!s && env.ADMIN_KV) { try { s = JSON.parse((await env.ADMIN_KV.get(key)) || 'null'); } catch {} }
  if (!s || now - s.t > WINDOW) s = { n: 0, t: now };
  return { key, s, blocked: s.n >= LIMIT, retry: Math.ceil(WINDOW - (now - s.t)) };
}
export async function rateFail(env, st) {
  st.s.n++; mem.set(st.key, st.s);
  if (env.ADMIN_KV) { try { await env.ADMIN_KV.put(st.key, JSON.stringify(st.s), { expirationTtl: WINDOW }); } catch {} }
}
export async function rateReset(env, st) { mem.delete(st.key); if (env.ADMIN_KV) { try { await env.ADMIN_KV.delete(st.key); } catch {} } }

// ---------- product file format (identical to existing content files) ----------
export function parseProduct(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error('bad frontmatter');
  return { data: yaml.load(m[1]) || {}, body: m[2] || '' };
}
const q = s => JSON.stringify(String(s));
export function serializeProduct(d, body = '') {
  const L = ['---', `name: ${q(d.name)}`, `price: ${d.price}`];
  if (d.old_price != null && d.old_price !== '') L.push(`old_price: ${d.old_price}`);
  if (d.order != null && d.order !== '') L.push(`order: ${d.order}`);
  L.push(`category: ${d.category}`);
  if (d.images.length) { L.push('images:'); d.images.forEach(i => L.push(`  - ${i}`)); } else L.push('images: []');
  L.push(`available: ${!!d.available}`, `featured: ${!!d.featured}`, `description: ${q(d.description)}`, `example: ${!!d.example}`, '---', '');
  return L.join('\n') + (body ? body.replace(/^\n+/, '') : '');
}
export function validate(d) {
  const e = [];
  const num = v => typeof v === 'number' && isFinite(v) && v >= 0;
  if (!d || typeof d !== 'object') return ['bad data'];
  if (!d.name || !String(d.name).trim()) e.push('name');
  if (!num(d.price)) e.push('price');
  if (d.old_price != null && !num(d.old_price)) e.push('old_price');
  if (d.order != null && !num(d.order)) e.push('order');
  if (!CATEGORIES.includes(d.category)) e.push('category');
  if (!d.description || !String(d.description).trim()) e.push('description');
  return e;
}

const GE = { 'ა':'a','ბ':'b','გ':'g','დ':'d','ე':'e','ვ':'v','ზ':'z','თ':'t','ი':'i','კ':'k','ლ':'l','მ':'m','ნ':'n','ო':'o','პ':'p','ჟ':'zh','რ':'r','ს':'s','ტ':'t','უ':'u','ფ':'p','ქ':'k','ღ':'gh','ყ':'q','შ':'sh','ჩ':'ch','ც':'ts','ძ':'dz','წ':'ts','ჭ':'ch','ხ':'kh','ჯ':'j','ჰ':'h' };
export const slugify = s => String(s).toLowerCase().replace(/[ა-ჰ]/g, c => GE[c] || '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'product';
export const validId = id => /^[a-z0-9][a-z0-9-]{0,80}$/.test(id);

// ---------- GitHub ----------
export function gh(env) {
  const base = `https://api.github.com/repos/${REPO.owner}/${REPO.repo}`;
  const call = async (path, init = {}) => {
    const r = await fetch(path.startsWith('http') ? path : base + path, { ...init, headers: { authorization: `Bearer ${env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'monoflowers-admin', 'x-github-api-version': '2022-11-28', ...(init.body ? { 'content-type': 'application/json' } : {}) } });
    if (!r.ok) { const t = await r.text(); throw new Error(`GitHub ${r.status}: ${t.slice(0, 200)}`); }
    return r.status === 204 ? null : r.json();
  };
  return {
    async listProducts() {
      const query = `query($o:String!,$n:String!,$e:String!){repository(owner:$o,name:$n){object(expression:$e){... on Tree{entries{name object{... on Blob{text}}}}}}}`;
      const r = await call('https://api.github.com/graphql', { method: 'POST', body: JSON.stringify({ query, variables: { o: REPO.owner, n: REPO.repo, e: `${REPO.branch}:${PRODUCTS_DIR}` } }) });
      if (r.errors) throw new Error('GitHub GraphQL: ' + JSON.stringify(r.errors).slice(0, 200));
      const entries = r.data?.repository?.object?.entries || [];
      return entries.filter(x => x.name.endsWith('.md') && x.object?.text != null).map(x => {
        const { data, body } = parseProduct(x.object.text);
        return { id: x.name.replace(/\.md$/, ''), data, body };
      });
    },
    // files: [{path, content (utf8) | base64, delete}]
    async commit(message, files) {
      const ref = await call(`/git/ref/heads/${REPO.branch}`);
      const head = ref.object.sha;
      const c = await call(`/git/commits/${head}`);
      const tree = [];
      for (const f of files) {
        if (f.delete) { tree.push({ path: f.path, mode: '100644', type: 'blob', sha: null }); continue; }
        const blob = await call('/git/blobs', { method: 'POST', body: JSON.stringify(f.base64 != null ? { content: f.base64, encoding: 'base64' } : { content: f.content, encoding: 'utf-8' }) });
        tree.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
      }
      const t = await call('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: c.tree.sha, tree }) });
      const nc = await call('/git/commits', { method: 'POST', body: JSON.stringify({ message, tree: t.sha, parents: [head] }) });
      await call(`/git/refs/heads/${REPO.branch}`, { method: 'PATCH', body: JSON.stringify({ sha: nc.sha }) });
      return nc.sha;
    },
  };
}
