import { esc, gel, discount, waHref, phoneHref, igHref, ORIGIN, CATEGORIES, fmtDate, markdown, plain, html } from './lib/util.js';
import { listProducts, listPosts, getPost } from './lib/data.js';
import { layout, card, icon, img, priceText, picture, heading } from './lib/layout.js';
import { localizeProduct, SIZES, COLORS, titleWith, altText } from './lib/catalog-i18n.js';
import { OPTION_KINDS, cheapest } from './lib/options.js';
import { LANGS } from './lib/i18n.js';
import { nearestSlot } from './lib/slots.js';
import { TRUST, REVIEWS_NEED, RATING_NEED, promise, promiseHtml, gap } from './lib/trust.js';

// ---------- structured data ----------
const business = (s) => {
  const [, opens, closes] = s.hours.match(/(\d{1,2}:\d{2})\D+(\d{1,2}:\d{2})/) || [];
  return {
    '@context': 'https://schema.org',
    '@type': 'Florist',
    '@id': ORIGIN + '/#shop',
    name: s.name,
    url: ORIGIN + '/',
    image: ORIGIN + '/logo-square.jpg',
    telephone: s.phone,
    ...(s.email && { email: s.email }),
    address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: 'Tbilisi', addressCountry: 'GE' },
    areaServed: { '@type': 'City', name: 'Tbilisi' },
    ...(opens && { openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: opens.padStart(5, '0'), closes: closes.padStart(5, '0') } }),
    sameAs: s.instagram ? [igHref(s)] : [],
  };
};
const crumbsLd = (s, list) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [[s.t('მთავარი'), '/'], ...list].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ORIGIN + s.u(path) })),
});
const listLd = (s, products) => ({ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: products.slice(0, 30).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + s.u(`/products/${p.slug}/`) })) });

// ---------- blocks shared by several pages ----------
const crumbs = (s, ...list) => `<nav class="crumbs" aria-label="${s.t('ნავიგაცია')}"><a href="${s.u('/')}">${s.t('მთავარი')}</a>${list.map(([name, path]) => ` / ${path ? `<a href="${s.u(path)}">${esc(name)}</a>` : `<span aria-current="page">${esc(name)}</span>`}`).join('')}</nav>`;

const pageHead = (s, h1, text, name = h1.join(' ')) => `<section class="wrap page-head">${crumbs(s, [name])}${heading('h1', h1)}${text ? `<p class="lead">${esc(text)}</p>` : ''}</section>`;

const askBlock = (s) => `<section class="wrap ask">
  <div>${heading('h2', s.c.ask.h)}<p>${esc(s.c.ask.p)}</p></div>
  <a class="btn btn-wa btn-lg" href="${esc(waHref(s, s.c.ask.msg))}" rel="noopener">${icon.wa} ${s.t('მოგვწერე WhatsApp-ზე')}</a>
</section>`;

const occasionLinks = (s, products, skip) => {
  const used = new Set();
  return `<div class="circles">${Object.entries(s.c.occasions)
    .filter(([k]) => k !== skip)
    .map(([k, x]) => {
      const list = OCCASIONS[k](products).filter((p) => p.images[0]);
      const p = list.find((y) => !used.has(y.slug)) || list[0];
      if (!p) return '';
      used.add(p.slug);
      return `<a class="circle" href="${s.u(`/occasions/${k}/`)}">${picture(img(p), '96px', 'alt="" loading="lazy" decoding="async" width="96" height="96"')}<span>${esc(x.label)}</span></a>`;
    })
    .join('')}</div>`;
};

const stepsBlock = (s) => `<section class="wrap block">
  ${heading('h2', s.c.steps.h)}
  <ol class="steps">${s.c.steps.list.map(([b, x]) => `<li><b>${esc(b)}</b><p>${esc(x)}</p></li>`).join('')}</ol>
</section>`;

function reviewsBlock(s) {
  const { reviews = [], rating = {} } = s.trust || {};
  const score = rating.url && rating.score ? `<a class="rating" href="${esc(rating.url)}" rel="noopener"><b>${esc(String(rating.score))} / 5</b> <span>${esc(String(rating.count))}</span></a>` : gap(s, 'rating', RATING_NEED);
  const list = reviews.length
    ? `<div class="reviews">${reviews.map((r) => `<figure class="review"><blockquote>${esc(r.text)}</blockquote><figcaption><b>${esc(r.name)}</b>${r.source ? ` <span>${esc(r.source)}</span>` : ''}</figcaption></figure>`).join('')}</div>`
    : gap(s, 'reviews', REVIEWS_NEED);
  return list || score ? `<section class="wrap block"><h2><b>${esc(s.c.reviews)}</b></h2>${score}${list}</section>` : '';
}

// Questions whose answer is still a promise the shop has not written are left out (and marked on the test site).
const answers = (s) => s.c.faq.map(([q, a, key]) => ({ q, a: [a, key ? promise(s, key) : ''].filter(Boolean).join(' '), key })).filter((x) => x.a || s.preview);
const faqHtml = (s, list) => `<div class="faq">${list
  .map((x) => `<details><summary>${esc(x.q)}</summary><div>${x.a ? `<p>${esc(x.a)}</p>` : ''}${x.key && !promise(s, x.key) ? gap(s, x.key, TRUST[x.key]) : ''}</div></details>`)
  .join('')}</div>`;

// ---------- roses by the stem ----------
const COUNTS = [5, 10, 15, 20, 30, 50, 101];
const SWATCH = { red: 'red', white: 'white', pink: 'pink', spray: 'spray', mixed: 'mixed' };
function rosesForm(s, products) {
  const r = s.c.roses;
  // Red roses in these numbers are ready products with a price; any other choice is a question to the shop.
  const ready = Object.fromEntries(
    SIZES[0].items.map(([slug, n]) => [n, products.find((p) => p.slug === slug && p.available)]).filter(([, p]) => p).map(([n, p]) => [n, { name: p.name, price: gel(p.price), url: s.u(`/products/${p.slug}/`) }]),
  );
  const start = ready[20] ? 20 : 15;
  const data = { ready: { red: ready }, colors: r.colors, msg: r.msg, msgOther: r.msgOther, picked: r.picked, pickedOther: r.pickedOther, ask: r.ask, buy: r.buy };
  const wa = waHref(s, r.msg.replace('{n}', start).replace('{c}', r.colors.red.toLowerCase()));
  return `<form class="roses-form" data-roses="${esc(JSON.stringify(data))}">
    <fieldset><legend>${esc(r.count)}</legend><div class="picks">${[...COUNTS, 0].map((n) => `<label><input type="radio" name="n" value="${n || ''}"${n === start ? ' checked' : ''}><span>${n || esc(r.other)}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>${esc(r.color)}</legend><div class="picks">${Object.entries(r.colors).map(([k, v], i) => `<label><input type="radio" name="c" value="${k}"${i ? '' : ' checked'}><span><i class="dot dot-${SWATCH[k]}"></i>${esc(v)}</span></label>`).join('')}</div></fieldset>
    <p class="roses-out" aria-live="polite" data-roses-out></p>
    <a class="btn btn-wa btn-lg btn-block" href="${esc(wa)}" rel="noopener" data-roses-go>${icon.wa}<span>${esc(r.ask)}</span></a>
  </form>`;
}

// ---------- occasions ----------
// Which bouquets suit an occasion is worked out from colour, category and price, so new products appear by themselves.
const has = (p, ...c) => c.some((x) => p.colors.includes(x));
export const OCCASIONS = {
  love: (list) => list.filter((p) => p.category === 'red-roses' || (has(p, 'red') && !has(p, 'yellow', 'mixed'))),
  mum: (list) => list.filter((p) => p.category !== 'red-roses' && has(p, 'pink', 'white') && !has(p, 'red', 'yellow', 'mixed')),
  birthday: (list) => list.filter((p) => has(p, 'mixed', 'yellow') || p.category === 'mixed-flowers'),
  thanks: (list) => list.filter((p) => p.price <= 75).sort((a, b) => a.price - b.price),
};

export async function occasionPage(env, s, key) {
  if (!Object.hasOwn(OCCASIONS, key)) return null;
  const x = s.c.occasions[key];
  const stock = (await listProducts(env)).filter((p) => p.available).map((p) => localizeProduct(p, s.lang));
  const list = OCCASIONS[key](stock);
  const path = `/occasions/${key}/`;
  const body = `${pageHead(s, x.h1, x.text, x.label)}
<section class="wrap"><div class="grid">${list.map((p, i) => card(s, p, { eager: i < 4, level: 2 })).join('')}</div></section>
<section class="wrap block"><h2><b>${esc(s.c.occasionMore)}</b></h2>${occasionLinks(s, stock, key)}</section>
${askBlock(s)}`;
  return html(layout(s, { title: x.title, path, tab: 'catalog', description: x.text, body, image: list[0] && img(list[0]), jsonld: [crumbsLd(s, [[x.label, path]]), listLd(s, list)] }));
}

export async function rosesPage(env, s) {
  const r = s.c.roses;
  const products = (await listProducts(env)).map((p) => localizeProduct(p, s.lang));
  const ready = SIZES[0].items.map(([slug]) => products.find((p) => p.slug === slug && p.available)).filter(Boolean);
  const body = `${pageHead(s, r.h1, r.text, s.c.home.cta2)}
<section class="wrap"><div class="roses-box">${rosesForm(s, products)}</div></section>
${ready.length ? `<section class="wrap block"><h2><b>${esc(r.ready)}</b></h2><div class="grid">${ready.map((p) => card(s, p)).join('')}</div></section>` : ''}
${stepsBlock(s)}
${askBlock(s)}`;
  return html(layout(s, { title: r.title, path: '/roses/', tab: 'catalog', description: r.desc, body, image: ready[0] && img(ready[0]), jsonld: [crumbsLd(s, [[s.c.home.cta2, '/roses/']]), ...(ready.length ? [listLd(s, ready)] : [])] }));
}

export function deliveryPage(s) {
  const d = s.c.delivery;
  const near = nearestSlot();
  const blocks = d.blocks
    .map(([h, x, key]) => {
      const own = key ? promiseHtml(s, key) : '';
      return x || own ? `<section><h2>${esc(h)}</h2>${x ? `<p>${esc(x)}</p>` : ''}${own}</section>` : '';
    })
    .join('');
  const body = `${pageHead(s, d.h1, '')}
<div class="wrap narrow">
  <p class="nearest">${icon.clock}<span>${esc(s.c.nearest)}: <b>${esc(near.today ? s.c.today : s.c.tomorrow)}, ${near.text}</b></span></p>
  <div class="facts-list">${blocks}</div>
  ${s.delivery_note ? `<p>${esc(s.delivery_note)}</p>` : ''}
</div>
${stepsBlock(s)}
${askBlock(s)}`;
  return html(layout(s, { title: d.title, path: '/delivery/', description: d.desc, body, jsonld: [business(s), crumbsLd(s, [[d.nav, '/delivery/']])] }));
}

export function faqPage(s) {
  const list = answers(s);
  const name = s.c.faqH.join(' ');
  const body = `${pageHead(s, s.c.faqH, '')}<div class="wrap narrow">${faqHtml(s, list)}</div>${askBlock(s)}`;
  const known = list.filter((x) => x.a);
  return html(
    layout(s, {
      title: s.c.faqTitle, path: '/faq/', description: s.c.faqDesc, body,
      jsonld: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: known.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) }, crumbsLd(s, [[name, '/faq/']])],
    }),
  );
}

// Test site only: every text the shop still has to give, and the pages at phone width.
export function testPage(s, frame) {
  const where = { payment: '/delivery/', photo: '/delivery/', fresh: '/delivery/', refund: '/delivery/', team: '/about/', reviews: '/', rating: '/' };
  const done = (k) => (k === 'reviews' ? s.trust?.reviews?.length : k === 'rating' ? s.trust?.rating?.url : promise(s, k));
  const rows = Object.entries({ ...TRUST, reviews: REVIEWS_NEED, rating: RATING_NEED }).map(([k, [name, need]]) => `<li><b>${esc(name)}</b> ${done(k) ? '(შევსებულია)' : ''}<br>${esc(need)} <a href="${where[k]}">გვერდი</a></li>`).join('');
  const path = /^\/[\w/?=&-]*$/.test(frame || '') && !frame.startsWith('//') ? frame : '/';
  const body = `<div class="wrap page-head"><h1><b>სატესტო გვერდი</b></h1><p class="lead">ცოცხალ საიტზე ეს გვერდი არ არსებობს.</p></div>
<div class="wrap narrow prose"><h2>ჩასანაცვლებელი ტექსტები</h2><p>ივსება ადმინში: პარამეტრები, „ნდობა“. სანამ ცარიელია, ცოცხალ საიტზე ეს ადგილი საერთოდ არ ჩანს.</p><ul>${rows}</ul><h2>ტელეფონის ზომები</h2></div>
<form class="wrap" action="/test/"><label class="field"><span>გვერდის მისამართი</span><input name="p" value="${esc(path)}"></label></form>
<div class="wrap frames">${[360, 390].map((w) => `<iframe src="${esc(path)}" width="${w}" height="800" title="${w} px"></iframe>`).join('')}</div>`;
  return html(layout(s, { title: 'სატესტო გვერდი', path: '/test/', body, noindex: true, search: false }));
}

// ---------- home and catalogue ----------
function categoryNav(s, products, cat) {
  const { t, u } = s;
  const first = {};
  for (const p of products) if (p.images[0] && !first[p.category]) first[p.category] = p.images[0];
  const used = new Set(Object.values(first));
  const all = products.find((p) => p.images[0] && !used.has(p.images[0]));
  const cats = [['', 'ყველა', all ? all.images[0] : '/logo-square.jpg'], ...Object.entries(CATEGORIES).map(([k, v]) => [k, v, first[k] || '/logo-square.jpg'])];
  return `<nav class="cats" aria-label="${t('კატეგორიები')}">${cats
    .map(([k, v, im]) => `<a href="${u(k ? `/catalog/${k}/` : '/catalog/')}" class="cat"${cat === k ? ' aria-current="page"' : ''}>${picture(im, '64px', 'alt="" loading="lazy" decoding="async" width="64" height="64"')}<span>${esc(t(v))}</span></a>`)
    .join('')}</nav>`;
}

const promoCard = (s, x) => `<a class="promo" href="${esc(s.u(x.button_link || '/catalog/'))}">
      <div class="promo-text">
        ${x.note ? `<p class="promo-note">${esc(x.note)}</p>` : ''}
        <h3>${esc(x.title)}</h3>
        ${x.subtitle ? `<p>${esc(x.subtitle)}</p>` : ''}
        <span class="promo-btn">${esc(x.button_text || s.t('ნახვა'))}</span>
      </div>
      ${x.image ? picture(x.image, '150px', 'alt="" loading="lazy" decoding="async" width="240" height="300"') : ''}
    </a>`;

// Sold most often on Wolt, October to December 2026 (FlowApp). Bouquets that are sold out are skipped.
const OFTEN = ['small-size-spray', 'you-are-best', 'medium-size-spray', 'classic-red-5', 'large-size-spray', 'for-her', 'you-are-special', 'classic-red-10', 'peony-spray-roses'];

// The New Year banner and block show by themselves from 15 December to 14 January (Tbilisi time).
const FESTIVE = ['rose-symphony', 'classic-red-15', 'snow-white', 'raffaello', 'you-are-my-love', 'classic-red-20', 'peachy', 'pure-red'];
export function isFestive(now = new Date()) {
  const d = new Date(now.getTime() + 4 * 36e5);
  const m = d.getUTCMonth();
  return (m === 11 && d.getUTCDate() >= 15) || (m === 0 && d.getUTCDate() <= 14);
}

export async function homePage(env, s) {
  const { t, u, c } = s;
  const products = (await listProducts(env)).map((p) => localizeProduct(p, s.lang));
  const stock = products.filter((p) => p.available);
  const bySlug = (list) => list.map((slug) => stock.find((p) => p.slug === slug)).filter(Boolean);
  const festive = isFestive() ? bySlug(FESTIVE) : [];
  const often = bySlug(OFTEN).slice(0, 8);
  const shown = new Set([...festive, ...often].map((p) => p.slug));
  const sale = stock.filter((p) => discount(p)).sort((x, y) => discount(y) - discount(x));
  const saleRow = [...sale.filter((p) => !shown.has(p.slug)), ...sale.filter((p) => shown.has(p.slug))].slice(0, 8);
  const hero = stock.find((p) => p.featured && p.images[0]) || stock.find((p) => p.images[0]);
  const near = nearestSlot();

  const month = new Date(Date.now() + 4 * 36e5).getUTCMonth();
  const beforeHoliday = month === 11;
  const clock = (s.hours.match(/\d{1,2}:\d{2}.*$/) || [''])[0];
  const festiveNote = beforeHoliday ? `${t('31 დეკემბერსა და 1 იანვარსაც ვმუშაობთ')}${clock ? ', ' + clock : ''}.` : t('აჩუქე საყვარელ ადამიანს ხელით შეკრული თაიგული.');

  // Category tiles take a photo from a matching bouquet, a different one each time where possible.
  const used = new Set(hero ? [hero.images[0]] : []);
  const pic = (list) => {
    const p = list.find((x) => x.images[0] && !used.has(x.images[0])) || list.find((x) => x.images[0]);
    if (p) used.add(p.images[0]);
    return p?.images[0];
  };
  const tiles = [
    ...Object.entries(CATEGORIES).map(([k, v]) => [`/catalog/${k}/`, t(v), pic(stock.filter((p) => p.category === k))]),
    ['/roses/', c.home.cta2, pic(stock.filter((p) => p.category === 'red-roses'))],
    ...(sale.length ? [['/catalog/?f=sale', t('ფასდაკლება'), pic(sale)]] : []),
  ].filter((x) => x[2]);
  const budgets = [
    [t('{n} ₾-მდე').replace('{n}', 50), (p) => p.price <= 50, 'max=50'],
    [t('{n} ₾-მდე').replace('{n}', 100), (p) => p.price <= 100, 'max=100'],
    [t('{n} ₾-მდე').replace('{n}', 150), (p) => p.price <= 150, 'max=150'],
    [t('{n} ₾-მდე').replace('{n}', 200), (p) => p.price <= 200, 'max=200'],
    [t('{n} ₾-დან').replace('{n}', 200), (p) => p.price > 200, 'min=200'],
  ].filter(([, f]) => stock.some(f));
  const row = (id, title, list, { more = '', note = '', cls = '' } = {}) =>
    list.length
      ? `<section class="wrap row${cls}" id="${id}" aria-labelledby="h-${id}">
  <div class="row-head"><div><h2 id="h-${id}"><b>${esc(title)}</b></h2>${note ? `<p>${esc(note)}</p>` : ''}</div>${more ? `<a class="row-more" href="${u(more)}" aria-label="${t('ყველას ნახვა')}: ${esc(title)}">${icon.arrow}</a>` : ''}</div>
  <div class="grid grid-scroll">${list.map((p) => card(s, p)).join('')}</div>
</section>`
      : '';
  const slides = (s.slides || []).filter((x) => x && x.title);

  const body = `<section class="wrap"><div class="hero">
  <div class="hero-text">
    ${heading('h1', c.home.h1)}
    <p>${esc(c.home.sub)}</p>
    <div class="hero-actions"><a class="btn btn-cream btn-lg" href="${u('/catalog/')}">${esc(c.home.cta)}</a><a class="btn btn-line btn-lg" href="${u('/roses/')}">${esc(c.home.cta2)}</a></div>
    <p class="hero-near">${icon.clock}<span>${esc(c.nearest)}: <b>${esc(near.today ? c.today : c.tomorrow)}, ${near.text}</b></span></p>
  </div>
  ${hero ? `<a class="hero-pic" href="${u(`/products/${hero.slug}/`)}">${picture(img(hero), '(min-width: 960px) 520px, 100vw', `alt="${esc(altText(hero))}" fetchpriority="high" width="640" height="640"`)}<span class="hero-tag"><b>${esc(hero.name)}</b> ${priceText(s, hero)}</span></a>` : ''}
</div></section>
<section class="wrap"><ul class="facts">
  <li>${icon.truck}<span>${esc(c.facts[0])}</span><b>${gel(s.delivery_fee)}</b></li>
  <li>${icon.clock}<span>${esc(c.facts[1])}</span><b>${esc(s.hours)}</b></li>
  <li>${icon.pin}<span>${esc(c.facts[2])}</span><b>${esc(s.address)}</b></li>
</ul></section>
<section class="wrap row" aria-labelledby="h-who"><div class="row-head"><h2 id="h-who"><b>${esc(c.who)}</b></h2></div>${occasionLinks(s, stock)}</section>
${row('new-year', t('საახალწლო თაიგულები'), festive, { note: festiveNote, cls: ' row-festive' })}
${row('often', c.often, often, { more: '/catalog/' })}
<section class="wrap block" aria-labelledby="h-roses"><div class="roses-box roses-home">
  <div>${heading('h2', c.roses.h1, ' id="h-roses"')}<p>${esc(c.roses.text)}</p></div>
  ${rosesForm(s, products)}
</div></section>
<section class="wrap block" aria-labelledby="h-cat">
  <h2 id="h-cat"><b>${esc(c.catalogue)}</b></h2>
  <div class="tiles">${tiles.map(([href, label, im]) => `<a class="tile" href="${esc(u(href))}"><span>${esc(label)}</span>${picture(im, '110px', 'alt="" loading="lazy" decoding="async" width="120" height="120"')}</a>`).join('')}</div>
  <nav class="budget" aria-label="${esc(c.budget)}"><span>${esc(c.budget)}</span>${budgets.map(([label, , q]) => `<a class="chip" href="${u('/catalog/?' + q)}">${label}</a>`).join('')}</nav>
</section>
${row('sale', t('ფასდაკლებით'), saleRow, { more: '/catalog/?f=sale' })}
${stepsBlock(s)}
<section class="wrap block">
  ${heading('h2', c.why.h)}
  <div class="why">${c.why.list.map(([b, x]) => `<div><h3>${esc(b)}</h3><p>${esc(x)}</p></div>`).join('')}</div>
</section>
${reviewsBlock(s)}
${slides.length ? `<section class="wrap block" aria-label="${t('შეთავაზებები')}"><div class="promo-track">${slides.map((x) => promoCard(s, x)).join('')}</div></section>` : ''}
<section class="wrap block narrow-in">
  ${heading('h2', c.faqH)}
  ${faqHtml(s, answers(s).filter((x) => x.a).slice(0, 5))}
  <a class="btn btn-ghost" href="${u('/faq/')}">${esc(c.faqAll)}</a>
</section>
${askBlock(s)}`;
  return html(
    layout(s, {
      title: c.home.title,
      path: '/',
      tab: 'home',
      description: c.home.desc,
      body,
      image: hero && img(hero),
      jsonld: [
        business(s),
        { '@context': 'https://schema.org', '@type': 'WebSite', name: s.name, url: ORIGIN + u('/'), inLanguage: s.lang, potentialAction: { '@type': 'SearchAction', target: `${ORIGIN}${u('/catalog/')}?q={search_term_string}`, 'query-input': 'required name=search_term_string' } },
        listLd(s, stock),
      ],
    }),
  );
}

export async function catalogPage(env, s, cat) {
  if (cat && !Object.hasOwn(CATEGORIES, cat)) return null;
  const { t, u } = s;
  const everything = (await listProducts(env)).map((p) => localizeProduct(p, s.lang));
  const products = cat ? everything.filter((p) => p.category === cat) : everything;
  const stock = products.filter((p) => p.available);
  const gone = products.filter((p) => !p.available);
  const colors = Object.keys(COLORS).filter((c) => stock.some((p) => p.colors.includes(c)));
  const [title, name, intro] = s.c.cat[cat];
  const path = cat ? `/catalog/${cat}/` : '/catalog/';
  const body = `${pageHead(s, [name, ''], intro, name)}
<section class="wrap catalog" id="catalog">
  ${categoryNav(s, everything, cat || '')}
  <div class="chips" id="filters" role="group" aria-label="${t('ფილტრები')}">
    <button type="button" class="chip" data-filter="sale" aria-pressed="false">${t('ფასდაკლება')}</button>
    <button type="button" class="chip" data-filter="u100" aria-pressed="false">${t('100 ₾-მდე')}</button>
    <label class="chip chip-select"><span class="sr">${t('დალაგება')}</span><select data-sort aria-label="${t('დალაგება')}">
      <option value="">${t('რეკომენდებული')}</option>
      <option value="cheap">${t('ჯერ იაფი')}</option>
      <option value="exp">${t('ჯერ ძვირი')}</option>
      <option value="new">${t('ჯერ ახალი')}</option>
    </select></label>
  </div>
  ${colors.length > 1 ? `<div class="chips chips-color" role="group" aria-label="${t('ფერი')}">${colors.map((c) => `<button type="button" class="chip" data-color="${c}" aria-pressed="false"><i class="dot dot-${c}"></i>${t(COLORS[c])}</button>`).join('')}</div>` : ''}
  <p class="muted count-line">${t('მარაგშია')}: <span data-shown>${stock.length}</span></p>
  <div class="grid" data-grid>${stock.map((p, i) => card(s, p, { eager: i < 4, level: 2 })).join('')}</div>
  <div class="empty" data-empty hidden>
    <p>${t('ასეთი თაიგული ვერ ვიპოვეთ.')}</p>
    <a class="btn btn-ghost" href="${esc(waHref(s, t('გამარჯობა! მინდა თაიგულის შეკვეთა ინდივიდუალურად.')))}" rel="noopener">${icon.wa} ${t('მოგვწერე, შეგიკრავთ')}</a>
  </div>
  ${gone.length ? `<details class="soldout-block" data-out>
    <summary><span><b>${t('ახლა ამოწურულია')} (<span data-out-n>${gone.length}</span>)</b><small>${t('მოგვწერე და მსგავსს შეგიკრავთ.')}</small></span></summary>
    <div class="grid" data-grid>${gone.map((p) => card(s, p)).join('')}</div>
  </details>` : ''}
</section>
${askBlock(s)}`;
  return html(
    layout(s, {
      title,
      path,
      search: 'live',
      tab: 'catalog',
      description: `${intro} ${t('მიტანა თბილისში, შეკვეთა WhatsApp-ით.')}`,
      body,
      image: products[0] ? img(products[0]) : undefined,
      jsonld: [crumbsLd(s, [[name, path]]), listLd(s, stock)],
    }),
  );
}

export async function productPage(env, s, slug, wanted) {
  const { t, u } = s;
  const everything = await listProducts(env);
  const raw = everything.find((x) => x.slug === slug);
  if (!raw) return null;
  const p = localizeProduct(raw, s.lang);
  const opts = p.options?.items;
  // the option shown first: the one in the link (from the cart), otherwise the first in the shop's order
  const o = opts ? opts.find((x) => x.id === wanted) || opts[0] : p;
  const all = everything.filter((x) => x.category === p.category).map((x) => localizeProduct(x, s.lang));
  const related = all.filter((x) => x.slug !== p.slug && x.available).slice(0, 8);
  const group = SIZES.find((g) => g.items.some(([x]) => x === p.slug));
  const sizes = group ? group.items.map(([x, label]) => [all.find((y) => y.slug === x), label]).filter(([x]) => x) : [];
  const priceHtml = (x) => { const d = discount(x); return `<b>${gel(x.price)}</b>${d ? ` <s>${gel(x.old_price)}</s> <span class="save">-${d}%</span>` : ''}`; };
  const buy = `data-add="${esc(p.slug)}" data-opt="${opts ? esc(o.id) : ''}" data-name="${esc(o.name)}" data-ka="${esc(o.name_ka)}" data-price="${o.price}" data-img="${esc(img(p))}"`;
  const sizePicker = opts
    ? `<div class="sizes" role="group" aria-label="${t(OPTION_KINDS[p.options.kind])}" data-options><span>${t(OPTION_KINDS[p.options.kind])}</span><div>${opts
        .map((x) => `<button type="button" class="size" data-pick="${esc(x.id)}" data-name="${esc(x.name)}" data-ka="${esc(x.name_ka)}" data-price="${x.price}" data-old="${x.old_price || ''}" aria-pressed="${x === o}"><b>${esc(x.label)}</b><small>${gel(x.price)}</small></button>`)
        .join('')}</div></div>`
    : sizes.length > 1
      ? `<nav class="sizes" aria-label="${t(group.label)}"><span>${t(group.label)}</span><div>${sizes
          .map(([x, label]) => `<a href="${u(`/products/${x.slug}/`)}" class="size${x.available ? '' : ' is-out'}"${x.slug === p.slug ? ' aria-current="page"' : ''}><b>${label}</b><small>${x.available ? gel(x.price) : t('ამოწურულია')}</small></a>`)
          .join('')}</div></nav>`
      : '';
  const off = discount(o);
  const near = nearestSlot();
  const withTotal = (price) => esc(s.c.product.total).replace('{p}', `<b data-total>${gel(price + s.delivery_fee)}</b>`);
  const url = ORIGIN + u(`/products/${p.slug}/`);
  const both = p.name === p.name_ka ? `„${p.name}“` : `„${p.name}“ / „${p.name_ka}“`;
  const imgs = p.images.length ? p.images : ['/logo-square.jpg'];
  const gallery = imgs.map((src, i) => `<img src="${esc(src)}" alt="${esc(altText(p))}${imgs.length > 1 ? ` — ${t('ფოტო')} ${i + 1}` : ''}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" width="1000" height="1000">`).join('');
  const dots = imgs.length > 1 ? `<div class="dots" aria-hidden="true">${imgs.map((_, i) => `<span${i ? '' : ' class="on"'}></span>`).join('')}</div>` : '';
  const body = `
<div class="wrap">
  ${crumbs(s, [t(CATEGORIES[p.category] || 'კატალოგი'), `/catalog/${p.category}/`], [p.name])}
  <div class="pdp">
    <div class="pdp-media">
      <div class="gallery" data-gallery>${gallery}</div>${dots}
      ${!p.available ? `<span class="badge badge-out">${t('ამოწურულია')}</span>` : off || opts ? `<span class="badge" data-off${off ? '' : ' hidden'}>-${off}%</span>` : ''}
    </div>
    <div class="pdp-info">
      <div class="pdp-head">
        <h1>${esc(p.name)}</h1>
        <div class="pdp-icons">
          <button class="icon-btn fav-btn" type="button" data-fav="${esc(p.slug)}" aria-label="${t('რჩეულებში დამატება')}" aria-pressed="false">${icon.heart}</button>
          <button class="icon-btn" type="button" data-share data-title="${esc(p.name)}" aria-label="${t('გაზიარება')}">${icon.share}</button>
        </div>
      </div>
      <p class="pdp-price" data-price-now aria-live="polite">${priceHtml(o)}</p>
      ${p.available ? `<p class="pdp-total">${withTotal(o.price)}</p>` : ''}
      ${p.description ? `<p class="pdp-desc">${esc(p.description)}</p>` : ''}
      ${sizePicker}
      ${p.available
        ? `<div class="qty-row"><span>${t('რაოდენობა')}</span><div class="qty" role="group" aria-label="${t('რაოდენობა')}"><button type="button" data-qty="-1" aria-label="${t('შემცირება')}">${icon.minus}</button><output data-qty-val>1</output><button type="button" data-qty="1" aria-label="${t('გაზრდა')}">${icon.plus}</button></div></div>
      <div class="pdp-actions">
        <a class="btn btn-primary btn-lg" href="${u('/cart/')}" ${buy} data-with-qty data-order-now>${esc(s.c.product.order)}</a>
        <button class="btn btn-ghost btn-lg" type="button" ${buy} data-with-qty>${icon.bag} ${t('კალათაში დამატება')}</button>
      </div>`
        : `<div class="soldout"><p>${t('ეს თაიგული ახლა ამოწურულია. მოგვწერე და მსგავსს შეგიკრავთ.')}</p><a class="btn btn-wa btn-lg" href="${esc(waHref(s, `${t('გამარჯობა! მაინტერესებს მსგავსი თაიგული:')} ${both}. ${url}`))}" rel="noopener">${icon.wa} ${t('მოგვწერე WhatsApp-ზე')}</a></div>`}
      <ul class="pdp-facts">
        <li>${icon.clock}<span>${esc(s.c.nearest)}: <b>${esc(near.today ? s.c.today : s.c.tomorrow)}, ${near.text}</b></span></li>
        <li>${icon.truck}<span>${t('მიტანა თბილისში')}: ${gel(s.delivery_fee)}${s.delivery_note ? `. ${esc(s.delivery_note)}` : ''}</span></li>
        <li>${icon.pin}<span>${t('გატანა მაღაზიიდან')}: ${esc(s.address)}</span></li>
      </ul>
      <a class="ask-link" href="${esc(waHref(s, `${s.c.product.askMsg} ${both}. ${url}`))}" rel="noopener">${icon.wa} ${esc(s.c.product.ask)}</a>
      ${p.body ? `<div class="prose">${markdown(p.body)}</div>` : ''}
      ${faqHtml(s, answers(s).filter((x) => ['payment', 'photo', 'fresh'].includes(x.key)))}
    </div>
  </div>
  ${p.available ? `<div class="buybar" data-buybar hidden><div><b data-bar-price>${gel(o.price)}</b><span data-bar-name>${esc(o.name)}</span></div><a class="btn btn-primary" href="${u('/cart/')}" ${buy} data-with-qty data-order-now>${esc(s.c.product.order)}</a></div>` : ''}
  ${related.length ? `<section class="related" aria-labelledby="rel-h"><h2 id="rel-h"><b>${t('შეიძლება მოგეწონოს')}</b></h2><div class="grid grid-scroll">${related.map((x) => card(s, x)).join('')}</div></section>` : ''}
</div>`;
  return html(
    layout(s, {
      title: s.c.product.title.replace('{x}', () => titleWith(p, s.lang)),
      path: `/products/${p.slug}/`,
      description: plain(`${p.name}: ${p.description || ''} ${priceText(s, p)}. ${t('მიტანა თბილისში')} ${gel(s.delivery_fee)}, ${s.hours}.`),
      image: img(p),
      body,
      bodyClass: 'has-actionbar',
      jsonld: [
        {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: p.name,
          image: imgs.map((x) => (x.startsWith('http') ? x : ORIGIN + x)),
          description: p.description || p.name,
          category: t(CATEGORIES[p.category] || ''),
          brand: { '@type': 'Brand', name: s.name },
          offers: {
            ...(opts ? { '@type': 'AggregateOffer', lowPrice: cheapest(p.options).price, highPrice: Math.max(...opts.map((x) => x.price)), offerCount: opts.length } : { '@type': 'Offer', price: p.price }),
            url,
            priceCurrency: 'GEL',
            availability: p.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            seller: { '@type': 'Organization', name: s.name },
          },
        },
        crumbsLd(s, [[t(CATEGORIES[p.category] || 'კატალოგი'), `/catalog/${p.category}/`], [p.name, `/products/${p.slug}/`]]),
      ],
    }),
  );
}

export function cartPage(s) {
  const { t, u } = s;
  const extras = (s.extras || [])
    .map((x, i) => `<label class="check"><input type="checkbox" name="extra" value="${i}"><span>${esc(x.name)} — ${gel(x.price)}</span></label>`)
    .join('');
  const body = `
<div class="wrap narrow">
  <a href="${u('/catalog/')}" class="back">${icon.back} ${t('ყიდვების გაგრძელება')}</a>
  <h1>${t('შეკვეთის გაფორმება')}</h1>
  <div data-cart-empty hidden class="empty-box">
    <p>${t('კალათა ცარიელია.')}</p>
    <a href="${u('/catalog/')}" class="btn btn-primary">${t('კატალოგის ნახვა')}</a>
  </div>
  <div data-cart-full hidden>
    <ul class="cart-list" data-cart-list></ul>
    <form class="order" data-order novalidate>
      <fieldset>
        <legend>${esc(s.c.cart.who)}</legend>
        <label class="field"><span>${t('ტელეფონის ნომერი *')}</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="5XX XX XX XX" required></label>
        <label class="field"><span>${t('სახელი')}</span><input name="name" autocomplete="name"></label>
      </fieldset>
      <fieldset>
        <legend>${esc(s.c.cart.where)}</legend>
        <div class="seg" role="radiogroup" aria-label="${t('მიტანა თუ გატანა')}">
          <label><input type="radio" name="mode" value="delivery" checked><span>${t('მიტანა')} — ${gel(s.delivery_fee)}</span></label>
          <label><input type="radio" name="mode" value="pickup"><span>${t('მაღაზიიდან გატანა')}</span></label>
        </div>
        <div class="saved" data-saved hidden></div>
        <label class="field" data-addr><span>${t('მიტანის მისამართი *')}</span><textarea name="address" rows="2" autocomplete="street-address" required aria-describedby="addr-hint"></textarea><small id="addr-hint">${esc(s.c.cart.addrHint)}</small></label>
        <label class="check" data-save-addr hidden><input type="checkbox" name="save_address"><span>${t('მისამართის შენახვა ანგარიშში')}</span></label>
        <label class="field" data-recipient><span>${t('მიმღების ტელეფონი (თუ სხვაა)')}</span><input name="recipient" type="tel" inputmode="tel"></label>
        <p class="muted small" data-pickup hidden>${icon.pin} ${esc(s.address)}</p>
        <div class="days"><button type="button" class="chip" data-day="0" aria-pressed="false">${esc(s.c.today)}</button><button type="button" class="chip" data-day="1" aria-pressed="false">${esc(s.c.tomorrow)}</button></div>
        <div class="two">
          <label class="field"><span>${t('თარიღი *')}</span><input name="date" type="date" required></label>
          <label class="field"><span>${t('დრო *')}</span><select name="time" required data-slots><option value="">${t('აირჩიე დრო')}</option></select></label>
        </div>
      </fieldset>
      ${extras ? `<fieldset><legend>${t('დაამატე საჩუქარი')}</legend><div class="checks">${extras}</div></fieldset>` : ''}
      <fieldset>
        <legend>${t('დამატებით')}</legend>
        <label class="field"><span>${t('ბარათის ტექსტი (არასავალდებულო)')}</span><textarea name="card" rows="2"></textarea></label>
        <label class="field"><span>${t('შენიშვნა (არასავალდებულო)')}</span><textarea name="note" rows="2"></textarea></label>
      </fieldset>
      <section class="summary" aria-labelledby="sum-h">
        <h2 id="sum-h">${t('შენი შეკვეთა')}</h2>
        <div data-summary></div>
        <p class="error" data-error role="alert" hidden></p>
        <p class="no-pay">${esc(s.c.cart.noPay)}</p>
        <button class="btn btn-primary btn-lg btn-block" type="submit">${esc(s.c.cart.send)}</button>
        <p class="muted small">${t('შეკვეთა WhatsApp-ში მზა შეტყობინების სახით გაიხსნება. მარაგსა და გადახდას იქ დაგიდასტურებთ.')} <a href="${u('/privacy/')}">${t('კონფიდენციალურობა')}</a></p>
        <button class="link-btn" type="button" data-clear>${t('კალათის გასუფთავება')}</button>
      </section>
    </form>
  </div>
  <div data-cart-done hidden class="empty-box done">
    <h2>${t('შეკვეთა WhatsApp-ში გაიხსნა')}</h2>
    <p data-order-no hidden></p>
    <p>${t('გაგზავნე შეტყობინება და მალე დაგიკავშირდებით. თუ WhatsApp არ გაიხსნა, დაგვირეკე:')} <a href="${esc(phoneHref(s))}">${esc(s.phone)}</a>.</p>
    <a href="#" class="btn btn-ghost" data-reopen rel="noopener">${icon.wa} ${t('WhatsApp-ის ხელახლა გახსნა')}</a>
    <button class="btn btn-primary" type="button" data-finish>${t('კალათის გასუფთავება')}</button>
  </div>
</div>`;
  return html(layout(s, { title: t('კალათა და შეკვეთა'), path: '/cart/', body, noindex: true, bodyClass: 'page-cart', search: false, tab: 'cart' }));
}

export function favoritesPage(s) {
  const { t, u } = s;
  const body = `
<div class="wrap">
  <h1 class="page-h">${t('რჩეულები')}</h1>
  <div class="grid" data-fav-grid></div>
  <div class="empty-box" data-fav-empty hidden>
    <p>${t('რჩეულები ჯერ ცარიელია. გულის ნიშანზე შეხებით შეინახე თაიგულები, რომლებიც მოგეწონა.')}</p>
    <a href="${u('/catalog/')}" class="btn btn-primary">${t('კატალოგის ნახვა')}</a>
  </div>
</div>`;
  return html(layout(s, { title: t('რჩეულები'), path: '/favorites/', body, noindex: true, tab: 'favs' }));
}

export async function blogPage(env, s) {
  const posts = await listPosts(env);
  const items = posts
    .map(
      (p) => `<article class="post-card">
  <a href="/blog/${esc(p.slug)}/" class="post-img" tabindex="-1" aria-hidden="true">${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy" width="600" height="400">` : ''}</a>
  <div><p class="muted small">${esc(fmtDate(p.date))}</p><h2><a href="/blog/${esc(p.slug)}/">${esc(p.title)}</a></h2><p>${esc(p.excerpt)}</p></div>
</article>`,
    )
    .join('');
  const body = `<div class="wrap"><h1 class="page-h">ბლოგი</h1><p class="lead">რჩევები ყვავილების მოვლასა და თაიგულის არჩევაზე.</p><div class="posts">${items || '<p class="muted">სტატიები მალე დაემატება.</p>'}</div></div>`;
  return html(layout(s, { title: 'ბლოგი', path: '/blog/', kaOnly: true, description: 'რჩევები ყვავილების მოვლასა და თაიგულის არჩევაზე.', body }));
}

export async function postPage(env, s, slug) {
  const p = await getPost(env, slug);
  if (!p) return null;
  const body = `<article class="wrap narrow article">
  <a href="/blog/" class="back">${icon.back} ბლოგი</a>
  <p class="muted small">${esc(fmtDate(p.date))}</p>
  <h1>${esc(p.title)}</h1>
  ${p.cover ? `<img class="article-cover" src="${esc(p.cover)}" alt="" width="900" height="600">` : ''}
  <div class="prose">${markdown(p.body)}</div>
  <div class="custom"><div><h2>მოგეწონა?</h2><p>ნახე ჩვენი თაიგულები.</p></div><a href="/catalog/" class="btn btn-primary">კატალოგი</a></div>
</article>`;
  return html(
    layout(s, {
      title: p.title,
      path: `/blog/${p.slug}/`,
      kaOnly: true,
      description: plain(p.excerpt || p.body),
      image: p.cover || undefined,
      body,
      jsonld: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, datePublished: p.date, image: p.cover ? ORIGIN + p.cover : undefined, author: { '@type': 'Organization', name: s.name } },
    }),
  );
}

const mapHref = (s) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`;

export function aboutPage(s) {
  const { t, u, c } = s;
  const team = promiseHtml(s, 'team');
  const body = `${pageHead(s, [t('ჩვენ შესახებ'), ''], '')}
<div class="wrap narrow prose">
  <p class="lead">${esc(s.about || s.tagline)}</p>
  ${team ? `<h2>${esc(c.about.team)}</h2>${team}` : ''}
  <h2>${esc(c.about.visit)}</h2>
  <p>${esc(s.address)}<br>${esc(s.hours)}<br><a href="${esc(phoneHref(s))}">${esc(s.phone)}</a></p>
  <p class="actions"><a href="${u('/catalog/')}" class="btn btn-primary">${t('კატალოგის ნახვა')}</a> <a href="${esc(mapHref(s))}" class="btn btn-ghost" rel="noopener">${icon.pin} ${esc(c.about.map)}</a></p>
</div>
<section class="wrap block">
  ${heading('h2', c.why.h)}
  <div class="why">${c.why.list.map(([b, x]) => `<div><h3>${esc(b)}</h3><p>${esc(x)}</p></div>`).join('')}</div>
</section>`;
  return html(layout(s, { title: c.about.title, path: '/about/', description: plain(s.about || s.tagline), body, jsonld: [business(s), crumbsLd(s, [[t('ჩვენ შესახებ'), '/about/']])] }));
}

export function contactPage(s) {
  const { t } = s;
  const body = `<div class="wrap narrow">
  <h1 class="page-h">${t('კონტაქტი')}</h1>
  <div class="contact-list">
    <a class="contact" href="${esc(waHref(s, t('გამარჯობა!')))}" rel="noopener">${icon.wa}<div><b>WhatsApp</b><span>${t('ყველაზე სწრაფი გზა შეკვეთისთვის')}</span></div></a>
    <a class="contact" href="${esc(phoneHref(s))}">${icon.phone}<div><b>${esc(s.phone)}</b><span>${esc(s.hours)}</span></div></a>
    <a class="contact" href="${esc(igHref(s))}" rel="noopener">${icon.heart}<div><b>Instagram</b><span>@${esc(s.instagram)}</span></div></a>
    <a class="contact" href="${esc(mapHref(s))}" rel="noopener">${icon.pin}<div><b>${t('მისამართი')}</b><span>${esc(s.address)}</span></div></a>
    ${s.email ? `<a class="contact" href="mailto:${esc(s.email)}">${icon.share}<div><b>${t('ელფოსტა')}</b><span>${esc(s.email)}</span></div></a>` : ''}
  </div>
</div>`;
  return html(layout(s, { title: s.c.contactTitle, path: '/contact/', description: `${s.address}. ${s.phone}. ${s.hours}.`, body, jsonld: business(s) }));
}

export function notFoundPage(s) {
  const { t, u } = s;
  const body = `<div class="wrap narrow empty-box"><h1>${t('გვერდი ვერ მოიძებნა')}</h1><p>${t('შეიძლება ბმული შეიცვალა ან თაიგული აღარ არის კატალოგში.')}</p><a href="${u('/catalog/')}" class="btn btn-primary">${t('კატალოგის ნახვა')}</a></div>`;
  return html(layout(s, { title: t('გვერდი ვერ მოიძებნა'), path: '/404', body, noindex: true }), { status: 404 });
}

export async function sitemap(env) {
  const [products, posts] = await Promise.all([listProducts(env), listPosts(env)]);
  const shared = ['/', '/catalog/', '/roses/', ...Object.keys(OCCASIONS).map((k) => `/occasions/${k}/`), '/delivery/', '/faq/', '/about/', '/contact/', '/privacy/', ...Object.keys(CATEGORIES).map((c) => `/catalog/${c}/`), ...products.map((p) => `/products/${p.slug}/`)];
  const lastmod = Object.fromEntries(products.map((p) => [`/products/${p.slug}/`, String(p.updated_at || '').slice(0, 10)]));
  const loc = (l, u) => `${ORIGIN}${l === 'ka' ? '' : '/' + l}${u}`;
  const urls = [
    ...shared.flatMap((u) => {
      const alt = Object.keys(LANGS).map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${loc(l, u)}"/>`).join('');
      return Object.keys(LANGS).map((l) => `<url><loc>${loc(l, u)}</loc>${lastmod[u] ? `<lastmod>${lastmod[u]}</lastmod>` : ''}${alt}</url>`);
    }),
    ...['/blog/', ...posts.map((p) => `/blog/${p.slug}/`)].map((u) => `<url><loc>${ORIGIN}${u}</loc></url>`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>`;
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}

export async function productsJson(env, lang) {
  const products = (await listProducts(env)).map((p) => localizeProduct(p, lang));
  const data = products.map((p) => ({ slug: p.slug, name: p.name, ka: p.name_ka, price: p.price, old_price: p.old_price, img: img(p), text: p.description, available: p.available, category: p.category, created_at: p.created_at, ...(p.options && { options: p.options.items.map((x) => ({ id: x.id, name: x.name, ka: x.name_ka, price: x.price })) }) }));
  return new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' } });
}
