// Options of a product: quantity ("count": 5, 10, 15 flowers) or size ("size": S, M, L), each with its own price.
// Stored in products.options as {"kind":"count","items":[{"id","label","price","old_price"}]}.
// The id never changes, so a cart keeps working after the shop edits a label or a price.
import { translator } from './i18n.js';

export const OPTION_KINDS = { count: 'ყვავილების რაოდენობა', size: 'ზომა' };
const MAX = 12;

export function parseOptions(v) {
  try {
    const o = JSON.parse(v || 'null');
    return o && Object.hasOwn(OPTION_KINDS, o.kind) && Array.isArray(o.items) && o.items.length ? o : null;
  } catch {
    return null;
  }
}

const money = (v) => (v === '' || v == null || !Number.isFinite(Number(v)) ? null : Math.round(Number(v) * 100) / 100);

// Checks what the admin form sent. Returns null when the product has no options; throws a message for the shop.
export function cleanOptions(o) {
  if (!o || !Object.hasOwn(OPTION_KINDS, o.kind)) return null;
  const rows = (Array.isArray(o.items) ? o.items : [])
    .map((x) => ({ id: String(x?.id || ''), label: String(x?.label ?? '').trim(), price: money(x?.price), old_price: money(x?.old_price) }))
    .filter((x) => x.label || x.price != null || x.old_price != null);
  if (!rows.length) throw new Error('დაამატე ერთი ვარიანტი მაინც ან აირჩიე „არ აქვს“');
  if (rows.length > MAX) throw new Error(`მაქსიმუმ ${MAX} ვარიანტი`);
  const seen = new Set();
  const ids = new Set();
  const items = rows.map((x) => {
    if (!x.label) throw new Error(o.kind === 'count' ? 'მიუთითე ყვავილების რაოდენობა ყველა ვარიანტში' : 'მიუთითე ზომა ყველა ვარიანტში');
    if (o.kind === 'count' && !/^[1-9]\d{0,3}$/.test(x.label)) throw new Error(`რაოდენობა მთელი რიცხვი უნდა იყოს: „${x.label}“`);
    if (x.label.length > 16) throw new Error(`ზომის სახელი ძალიან გრძელია: „${x.label}“`);
    if (x.price == null || x.price <= 0) throw new Error(`მიუთითე ფასი ვარიანტისთვის „${x.label}“`);
    if (seen.has(x.label.toLowerCase())) throw new Error(`ვარიანტი „${x.label}“ ორჯერ წერია`);
    seen.add(x.label.toLowerCase());
    let id = /^[a-z0-9]{4,12}$/.test(x.id) && !ids.has(x.id) ? x.id : '';
    while (!id || ids.has(id)) id = crypto.randomUUID().replace(/-/g, '').slice(0, 8);
    ids.add(id);
    return { id, label: x.label, price: x.price, old_price: x.old_price > 0 ? x.old_price : null };
  });
  return { kind: o.kind, items };
}

export const cheapest = (o) => o.items.reduce((a, x) => (x.price < a.price ? x : a));

const RU = { one: 'цветок', few: 'цветка', many: 'цветов', other: 'цветов' };
const plural = new Intl.PluralRules('ru');
function optionText(kind, label, lang) {
  if (kind === 'count') {
    const n = Number(label);
    return lang === 'en' ? `${n} flower${n === 1 ? '' : 's'}` : lang === 'ru' ? `${n} ${RU[plural.select(n)]}` : `${n} ყვავილი`;
  }
  return `${{ en: 'size', ru: 'размер' }[lang] || 'ზომა'} ${translator(lang)(label)}`;
}

// name / name_ka are the full names used in the cart, the order and the WhatsApp message: "Rose Symphony · 10 flowers".
// Only the option is translated, so name_ka (for the shop) differs from name just in that part.
export const localizeOptions = (o, p, lang) =>
  o && {
    kind: o.kind,
    items: o.items.map((x) => ({ ...x, label: o.kind === 'size' ? translator(lang)(x.label) : x.label, name: `${p.name} · ${optionText(o.kind, x.label, lang)}`, name_ka: `${p.name_ka} · ${optionText(o.kind, x.label, 'ka')}` })),
  };

// What the customer is buying: the chosen option, or the product itself when it has none.
// null when the choice and the product no longer match, so the customer has to choose again.
export function pickOption(p, id) {
  if (!p.options) return id ? null : { name: p.name, name_ka: p.name_ka, price: p.price };
  return p.options.items.find((x) => x.id === id) || null;
}
