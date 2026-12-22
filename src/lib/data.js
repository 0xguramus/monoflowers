// Reads from the D1 database (binding DB). Tables: products, posts, settings, photo_inbox.
import { parseOptions } from './options.js';

export const DEFAULT_SITE = {
  name: 'monoflowers',
  tagline: 'ცოცხალი ყვავილები სიყვარულით შეკრული',
  phone: '+995 592 11 91 01',
  whatsapp: '995592119101',
  instagram: 'monoflowers.ge',
  address: 'თბილისი, ვაკე, ი. აბაშიძის ქ. 22',
  hours: 'ყოველდღე, 12:00–23:00',
  email: '',
  about: '',
  delivery_note: '',
  delivery_fee: 15,
  extras: [],
  slides: [],
};

export async function getSettings(env) {
  try {
    const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'site'").first();
    return { ...DEFAULT_SITE, ...(row ? JSON.parse(row.value) : {}) };
  } catch {
    return { ...DEFAULT_SITE };
  }
}

const parseImages = (v) => {
  try {
    const a = JSON.parse(v || '[]');
    return Array.isArray(a) ? a.filter((x) => typeof x === 'string' && x) : [];
  } catch {
    return [];
  }
};

export const toProduct = (r) => ({
  slug: r.slug,
  name: r.name,
  price: Number(r.price),
  old_price: r.old_price == null ? null : Number(r.old_price),
  sort_order: r.sort_order == null ? null : Number(r.sort_order),
  category: r.category,
  images: parseImages(r.images),
  options: parseOptions(r.options),
  available: !!r.available,
  featured: !!r.featured,
  description: r.description || '',
  body: r.body || '',
  created_at: r.created_at,
  updated_at: r.updated_at,
});

const ORDER = 'ORDER BY available DESC, COALESCE(sort_order, 9999) ASC, featured DESC, created_at DESC, name ASC';

export async function listProducts(env, { category } = {}) {
  const sql = category
    ? `SELECT * FROM products WHERE example = 0 AND category = ?1 ${ORDER}`
    : `SELECT * FROM products WHERE example = 0 ${ORDER}`;
  const st = category ? env.DB.prepare(sql).bind(category) : env.DB.prepare(sql);
  const { results } = await st.all();
  return results.map(toProduct);
}

export async function getProduct(env, slug) {
  const r = await env.DB.prepare('SELECT * FROM products WHERE slug = ?1 AND example = 0').bind(slug).first();
  return r ? toProduct(r) : null;
}

export async function listPosts(env) {
  const { results } = await env.DB.prepare('SELECT * FROM posts WHERE draft = 0 AND example = 0 ORDER BY date DESC').all();
  return results;
}

export async function getPost(env, slug) {
  return env.DB.prepare('SELECT * FROM posts WHERE slug = ?1 AND draft = 0 AND example = 0').bind(slug).first();
}

export const isNew = (p) => {
  const t = Date.parse(String(p.created_at || '').replace(' ', 'T') + 'Z');
  return !isNaN(t) && Date.now() - t < 14 * 864e5;
};
