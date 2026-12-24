import { getSettings, listProducts } from './lib/data.js';
import { localizeSettings, LANGS } from './lib/i18n.js';
import { homePage, occasionPage, rosesPage, deliveryPage, faqPage, testPage, catalogPage, productPage, cartPage, favoritesPage, blogPage, postPage, aboutPage, contactPage, notFoundPage, sitemap, productsJson } from './pages.js';
import { customerApi, signInEnabled, googleAuth, unsubscribe } from './customer.js';
import { accountPage, privacyPage } from './account.js';
import { adminApi, adminPage, photosPage } from './admin.js';

async function serveImage(req, env, key, width) {
  if (!/^products\/[\w.-]+$/.test(key)) return new Response('Not found', { status: 404 });
  // ?w=640: the light copy made by the admin panel. Without one the original is sent, and kept only for a day so that a new copy shows up.
  if (width === '640') {
    const small = await env.IMAGES.get('thumbs/' + key);
    if (small) return new Response(small.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=2592000', etag: small.httpEtag } });
  }
  const etag = req.headers.get('if-none-match');
  const obj = await env.IMAGES.get(key, etag ? { onlyIf: { etagDoesNotMatch: etag.replace(/^W\/|"/g, '') } } : undefined);
  if (!obj) return new Response('Not found', { status: 404 });
  const headers = new Headers({
    'content-type': obj.httpMetadata?.contentType || 'image/jpeg',
    'cache-control': `public, max-age=${width ? 86400 : 2592000}`,
    etag: obj.httpEtag,
  });
  if (!('body' in obj) || !obj.body) return new Response(null, { status: 304, headers });
  return new Response(obj.body, { headers });
}

// The flower-check model files (/ml/*) are large and live in an earlier deployment; serve them from there with edge caching.
const ML_ORIGIN = 'https://1da52e7f.monoflowers-cf.pages.dev';
async function serveModel(req, env, ctx, path) {
  if (!/^\/ml\/[\w./-]+$/.test(path) || path.includes('..')) return new Response('Not found', { status: 404 });
  const local = await env.ASSETS.fetch(req);
  if (local.ok) return local;
  const cache = caches.default;
  const key = new Request(new URL(path, req.url).toString());
  let res = await cache.match(key);
  if (res) return res;
  const up = await fetch((env.ML_ORIGIN || ML_ORIGIN) + path);
  if (!up.ok) return new Response('Not found', { status: 404 });
  res = new Response(up.body, { headers: { 'content-type': up.headers.get('content-type') || 'application/octet-stream', 'cache-control': 'public, max-age=2592000', 'x-robots-tag': 'noindex' } });
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}

async function handle(req, env, ctx) {
  const url = new URL(req.url);
  let path = url.pathname;

  if (url.hostname === 'www.monoflowers.ge') return Response.redirect('https://monoflowers.ge' + path + url.search, 301);

  // Test copies run with READ_ONLY set: they share the shop's database, so nothing may be written from them.
  if (env.READ_ONLY && ((req.method !== 'GET' && req.method !== 'HEAD') || path.startsWith('/auth/') || path.startsWith('/unsubscribe') || (path.startsWith('/api/') && path !== '/api/products.json')))
    return new Response('{"error":"preview"}', { status: 403, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

  // admin
  if (path === '/admin' || path === '/admin/') return adminPage();
  if (path === '/admin/photos' || path === '/admin/photos/') return photosPage();
  if (path.startsWith('/admin/api/')) {
    try {
      return await adminApi(req, env, path.slice('/admin/api/'.length));
    } catch (e) {
      return new Response(JSON.stringify({ error: 'სერვერის შეცდომა' }), { status: 500, headers: { 'content-type': 'application/json' } });
    }
  }

  if (path !== '/api/products.json' && path.startsWith('/api/')) {
    try {
      return await customerApi(req, env, ctx, path.slice(5));
    } catch (e) {
      console.error(e);
      return new Response('{"error":"server"}', { status: 500, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
    }
  }
  if (path === '/auth/google' || path === '/auth/google/callback') return googleAuth(req, env, path);
  if (path === '/unsubscribe/') return unsubscribe(req, env);
  if (path.startsWith('/img/')) return serveImage(req, env, decodeURIComponent(path.slice(5)), url.searchParams.get('w'));
  if (path.startsWith('/ml/')) return serveModel(req, env, ctx, path);
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });

  if (path === '/sitemap.xml') return sitemap(env);
  if (path === '/api/products.json') {
    const l = url.searchParams.get('lang');
    return productsJson(env, Object.hasOwn(LANGS, l || '') ? l : 'ka');
  }

  // static files (assets, logos, ml model) are served by Pages before reaching here; fall back just in case
  if (/\.[a-z0-9]{2,5}$/i.test(path)) return env.ASSETS.fetch(req);

  if (!path.endsWith('/')) return Response.redirect(url.origin + path + '/' + url.search, 301);

  let res = null;
  let m;
  let lang = 'ka';
  if ((m = path.match(/^\/(en|ru)(\/.*)$/))) {
    lang = m[1];
    path = m[2];
    if (path.startsWith('/blog/')) return Response.redirect(url.origin + path, 302); // the blog is in Georgian only
  }
  // Products and settings are read side by side: one trip to the database less before the page starts.
  if (/^\/($|catalog\/|products\/|occasions\/|roses\/)/.test(path)) env = { ...env, products: listProducts(env) };
  const s = localizeSettings(await getSettings(env), lang);
  s.accounts = signInEnabled(env); // account links stay hidden until a sign-in method is configured
  s.preview = !!env.READ_ONLY;
  if (path === '/') res = await homePage(env, s);
  else if ((m = path.match(/^\/occasions\/([\w-]+)\/$/))) res = await occasionPage(env, s, m[1]);
  else if (path === '/roses/') res = await rosesPage(env, s);
  else if (path === '/delivery/') res = deliveryPage(s);
  else if (path === '/faq/') res = faqPage(s);
  else if (path === '/test/' && s.preview) res = testPage(s, url.searchParams.get('p'));
  else if (path === '/catalog/') res = await catalogPage(env, s, '');
  else if ((m = path.match(/^\/catalog\/([\w-]+)\/$/))) res = await catalogPage(env, s, m[1]);
  else if ((m = path.match(/^\/products\/([\w-]+)\/$/))) res = await productPage(env, s, m[1], url.searchParams.get('o'));
  else if (path === '/cart/') res = cartPage(s);
  else if (path === '/account/') res = accountPage(s);
  else if (path === '/privacy/') res = privacyPage(s);
  else if (path === '/favorites/') res = favoritesPage(s);
  else if (path === '/blog/') res = await blogPage(env, s);
  else if ((m = path.match(/^\/blog\/([\w-]+)\/$/))) res = await postPage(env, s, m[1]);
  else if (path === '/about/') res = aboutPage(s);
  else if (path === '/contact/') res = contactPage(s);
  return res || notFoundPage(s);
}

export default {
  async fetch(req, env, ctx) {
    try {
      const res = await handle(req, env, ctx);
      if (!env.READ_ONLY || !(res.headers.get('content-type') || '').startsWith('text/html')) return res;
      const headers = new Headers(res.headers);
      headers.set('x-robots-tag', 'noindex'); // the test site stays out of search engines
      return new Response(res.body, { status: res.status, headers });
    } catch (e) {
      console.error(e);
      return new Response('<!doctype html><meta charset="utf-8"><title>შეცდომა</title><p style="font-family:sans-serif;padding:24px">საიტზე დროებითი შეცდომაა. სცადე ცოტა ხანში ან მოგვწერე WhatsApp-ზე: <a href="https://wa.me/995592119101">+995 592 11 91 01</a></p>', { status: 500, headers: { 'content-type': 'text/html; charset=utf-8' } });
    }
  },
};
