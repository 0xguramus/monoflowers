import { esc, gel, discount, waHref, phoneHref, igHref, ORIGIN, CATEGORIES, fmtDate, markdown, plain, html } from './lib/util.js';
import { listProducts, getProduct, listPosts, getPost } from './lib/data.js';
import { layout, card, icon, img, priceText } from './lib/layout.js';
import { localizeProduct, SIZES, COLORS } from './lib/catalog-i18n.js';
import { OPTION_KINDS, cheapest } from './lib/options.js';

// Colour tiles on the home page name the flowers, not just the colour.
const COLOR_TILE = { red: 'წითელი ყვავილები', pink: 'ვარდისფერი ყვავილები', white: 'თეთრი ყვავილები', yellow: 'ყვითელი ყვავილები', mixed: 'ფერადი თაიგულები' };
import { LANGS } from './lib/i18n.js';

const business = (s) => ({
  '@context': 'https://schema.org',
  '@type': 'Florist',
  name: s.name,
  url: ORIGIN + '/',
  image: ORIGIN + '/logo-square.jpg',
  telephone: s.phone,
  address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: 'Tbilisi', addressCountry: 'GE' },
  openingHours: 'Mo-Su 12:00-23:00',
  sameAs: s.instagram ? [igHref(s)] : [],
});

const byCategory = (products) => {
  const first = {};
  for (const p of products) if (p.images[0] && !first[p.category]) first[p.category] = p.images[0];
  return first;
};

function categoryNav(s, products, cat) {
  const { t, u } = s;
  const first = byCategory(products);
  const used = new Set(Object.values(first));
  const all = products.find((p) => p.images[0] && !used.has(p.images[0]));
  const cats = [['', 'ყველა', all ? all.images[0] : '/logo-square.jpg'], ...Object.entries(CATEGORIES).map(([k, v]) => [k, v, first[k] || '/logo-square.jpg'])];
  return `<nav class="cats" aria-label="${t('კატეგორიები')}">${cats
    .map(([k, v, im]) => `<a href="${u(k ? `/catalog/${k}/` : '/catalog/')}" class="cat${cat === k ? ' is-active' : ''}"${cat === k ? ' aria-current="page"' : ''}><img src="${esc(im)}" alt="" loading="lazy" width="64" height="64"><span>${esc(t(v))}</span></a>`)
    .join('')}</nav>`;
}

function outro(s) {
  const { t } = s;
  return `
<section class="wrap perks" aria-label="${t('რატომ ჩვენ')}">
  <div class="perk">${icon.heart}<div><b>${t('ხელით შეკრული')}</b><span>${t('ყოველ თაიგულს ვაკის მაღაზიაში ვკრავთ.')}</span></div></div>
  <div class="perk">${icon.truck}<div><b>${t('მიტანა')} ${gel(s.delivery_fee)}</b><span>${t('თბილისის მასშტაბით')}. ${esc(s.hours)}.</span></div></div>
  <div class="perk">${icon.wa}<div><b>${t('შეკვეთა WhatsApp-ით')}</b><span>${t('კალათიდან ერთი შეხებით.')}</span></div></div>
</section>
<section class="wrap custom">
  <div>
    <h2>${t('გინდა, შენთვის ცალკე შევკრათ?')}</h2>
    <p>${t('მოგვწერე ფერები, ყვავილები და ბიუჯეტი.')}</p>
  </div>
  <a class="btn btn-primary" href="${esc(waHref(s, t('გამარჯობა! მინდა თაიგულის შეკვეთა ინდივიდუალურად.')))}" rel="noopener">${icon.wa} ${t('მოგვწერე WhatsApp-ზე')}</a>
</section>`;
}

const promoCard = (s, x, i) => `<a class="promo${x.festive ? ' promo-festive' : ''}" href="${esc(x.button_link?.startsWith('#') ? x.button_link : s.u(x.button_link || '/catalog/'))}">
      <div class="promo-text">
        ${x.note ? `<p class="promo-note">${esc(x.note)}</p>` : ''}
        <h2>${esc(x.title)}</h2>
        ${x.subtitle ? `<p>${esc(x.subtitle)}</p>` : ''}
        <span class="promo-btn">${esc(x.button_text || s.t('ნახვა'))}</span>
      </div>
      ${x.image ? `<img src="${esc(x.image)}" alt="" ${i ? 'loading="lazy"' : ''} width="240" height="300">` : ''}
    </a>`;

// The New Year banner and block show by themselves from 15 December to 14 January (Tbilisi time).
const FESTIVE = ['rose-symphony', 'classic-red-15', 'snow-white', 'raffaello', 'you-are-my-love', 'classic-red-20', 'peachy', 'pure-red'];
export function isFestive(now = new Date()) {
  const d = new Date(now.getTime() + 4 * 36e5);
  const m = d.getUTCMonth();
  return (m === 11 && d.getUTCDate() >= 15) || (m === 0 && d.getUTCDate() <= 14);
}

export async function homePage(env, s) {
  const { t, u } = s;
  const products = (await listProducts(env)).map((p) => localizeProduct(p, s.lang));
  const stock = products.filter((p) => p.available);
  const festive = isFestive() ? FESTIVE.map((slug) => stock.find((p) => p.slug === slug)).filter(Boolean) : [];
  const slides = (s.slides || []).filter((x) => x && x.title);
  const tbilisi = new Date(Date.now() + 4 * 36e5);
  const beforeHoliday = tbilisi.getUTCMonth() === 11 || (tbilisi.getUTCMonth() === 0 && tbilisi.getUTCDate() === 1);
  const newYearCame = tbilisi.getUTCMonth() === 0;
  const clock = (s.hours.match(/\d{1,2}:\d{2}.*$/) || [''])[0];
  const festiveText = beforeHoliday ? `${t('31 დეკემბერსა და 1 იანვარსაც ვმუშაობთ')}${clock ? ', ' + clock : ''}.` : t('აჩუქე საყვარელ ადამიანს ხელით შეკრული თაიგული.');
  if (festive.length)
    slides.unshift({ festive: true, note: t(newYearCame ? 'გილოცავთ ახალ წელს' : 'გილოცავთ დამდეგს'), title: t('ახალი წელი ყვავილებით'), subtitle: festiveText, button_text: t('ნახვა'), button_link: '#new-year', image: img(festive[0]) });

  // Each block prefers bouquets that have not been shown higher on the page.
  const seen = new Set(festive.map((p) => p.slug));
  const take = (list, n = 8) => {
    const out = [...list.filter((p) => !seen.has(p.slug)), ...list.filter((p) => seen.has(p.slug))].slice(0, n);
    out.forEach((p) => seen.add(p.slug));
    return out;
  };
  // Pictures for tiles and circles: a photo of a matching bouquet, a different one each time where possible.
  const usedImg = new Set();
  const pic = (list) => {
    const withImg = list.filter((p) => p.images[0]);
    const p = withImg.find((x) => !usedImg.has(x.images[0])) || withImg[0];
    if (p) usedImg.add(p.images[0]);
    return p ? p.images[0] : '/logo-square.jpg';
  };
  const tiles = [
    ...(festive.length ? [['#new-year', t('ახალი წელი'), pic(festive), ' tile-festive']] : []),
    ...Object.entries(CATEGORIES).map(([k, v]) => [u(`/catalog/${k}/`), t(v), pic(stock.filter((p) => p.category === k)), '']).filter(([, , im]) => im !== '/logo-square.jpg'),
    ...(stock.some((p) => discount(p)) ? [[u('/catalog/?f=sale'), t('ფასდაკლება'), pic(stock.filter((p) => discount(p))), ' tile-sale']] : []),
    ...Object.entries(COLORS).map(([k, v]) => [u(`/catalog/?color=${k}`), t(COLOR_TILE[k]), pic(stock.filter((p) => p.colors.includes(k))), '', stock.some((p) => p.colors.includes(k))]).filter((x) => x[4]),
  ];
  const budgets = [
    [50, t('{n} ₾-მდე').replace('{n}', 50), (p) => p.price <= 50, 'max=50'],
    [100, t('{n} ₾-მდე').replace('{n}', 100), (p) => p.price > 50 && p.price <= 100, 'max=100'],
    [150, t('{n} ₾-მდე').replace('{n}', 150), (p) => p.price > 100 && p.price <= 150, 'max=150'],
    [200, t('{n} ₾-მდე').replace('{n}', 200), (p) => p.price > 150 && p.price <= 200, 'max=200'],
    [201, t('{n} ₾-დან').replace('{n}', 200), (p) => p.price > 200, 'min=200'],
  ].filter(([, , f]) => stock.some(f));
  const sale = stock.filter((p) => discount(p)).sort((x, y) => discount(y) - discount(x));
  const rows = [
    ['new-year', 'საახალწლო თაიგულები', festive, ''],
    ['sale', 'ფასდაკლებით', take(sale), '/catalog/?f=sale'],
    ['red', 'წითელი ვარდები', take(stock.filter((p) => p.category === 'red-roses')), '/catalog/red-roses/'],
    ['spray', 'სპრეი ვარდები', take(stock.filter((p) => p.category === 'spray-roses')), '/catalog/spray-roses/'],
    ['mixed', 'შერეული ყვავილები', take(stock.filter((p) => p.category === 'mixed-flowers')), '/catalog/mixed-flowers/'],
  ].filter((r) => r[2].length);
  const featured = stock.filter((p) => p.featured);
  const recommended = take(featured.length >= 4 ? featured : stock, 6);
  const rowHtml = ([id, title, list, more], n) => `<section class="wrap row${id === 'new-year' ? ' row-festive' : ''}" id="${id}" aria-labelledby="h-${id}">
  <div class="row-head"><h2 id="h-${id}">${t(title)}</h2>${more ? `<a class="row-more" href="${u(more)}" aria-label="${t('ყველას ნახვა')}: ${t(title)}">${icon.arrow}</a>` : ''}</div>
  <div class="grid grid-scroll">${list.map((p, i) => card(s, p, { eager: !n && i < 2 })).join('')}</div>
</section>`;

  const body = `<h1 class="sr">${t('ცოცხალი ყვავილები და თაიგულები თბილისში')}</h1>
<section class="wrap tiles-wrap" aria-label="${t('კატეგორიები')}">
  <div class="tiles">${tiles.map(([href, label, im, cls]) => `<a class="tile${cls}" href="${esc(href)}"><span>${esc(label)}</span><img src="${esc(im)}" alt="" width="120" height="120"></a>`).join('')}</div>
</section>
<div class="wrap"><a class="info-strip" href="${u('/contact/')}"><span class="info-ico">${icon.truck}</span><span>${t('მიტანა თბილისში')} — ${gel(s.delivery_fee)} · ${esc(s.hours)}</span>${icon.chevron}</a></div>
${slides.length ? `<section class="wrap promos" aria-label="${t('შეთავაზებები')}"><div class="promo-track">${slides.map((x, i) => promoCard(s, x, i)).join('')}</div></section>` : ''}
${budgets.length > 1 ? `<section class="wrap circles-wrap" aria-labelledby="h-budget">
  <div class="row-head"><h2 id="h-budget">${t('ბიუჯეტის მიხედვით')}</h2></div>
  <div class="circles">${budgets.map(([, label, f, q]) => `<a class="circle" href="${u('/catalog/?' + q)}"><img src="${esc(pic(stock.filter(f)))}" alt="" loading="lazy" width="80" height="80"><span>${label}</span></a>`).join('')}</div>
</section>` : ''}
${rows.map(rowHtml).join('')}
${recommended.length ? `<section class="recommend" aria-labelledby="h-rec"><div class="wrap">
  <div class="row-head"><h2 id="h-rec">${t('გირჩევთ')}</h2><a class="row-more" href="${u('/catalog/')}" aria-label="${t('ყველას ნახვა')}: ${t('გირჩევთ')}">${icon.arrow}</a></div>
  <div class="grid">${recommended.map((p) => card(s, p)).join('')}</div>
</div></section>` : ''}
<div class="wrap row-all"><a class="btn btn-ghost btn-lg" href="${u('/catalog/')}">${t('ყველა თაიგულის ნახვა')} (${stock.length})</a></div>
${outro(s)}`;
  return html(
    layout(s, {
      path: '/',
      tab: 'home',
      description: `${s.tagline}. ${t('თაიგულები ვაკის მაღაზიიდან, მიტანა თბილისში, შეკვეთა WhatsApp-ით.')}`,
      body,
      jsonld: [
        business(s),
        { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: stock.slice(0, 30).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${ORIGIN}${u(`/products/${p.slug}/`)}` })) },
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
  const name = t(cat ? CATEGORIES[cat] : 'ყველა თაიგული');
  const path = cat ? `/catalog/${cat}/` : '/catalog/';
  const body = `<section class="wrap intro"><nav class="crumbs" aria-label="${t('ნავიგაცია')}"><a href="${u('/')}">${t('მთავარი')}</a> / <span>${esc(name)}</span></nav><h1>${esc(name)}</h1></section>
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
  <div class="grid" data-grid>${stock.map((p, i) => card(s, p, { eager: i < 4 })).join('')}</div>
  <div class="empty" data-empty hidden>
    <p>${t('ასეთი თაიგული ვერ ვიპოვეთ.')}</p>
    <a class="btn btn-ghost" href="${esc(waHref(s, t('გამარჯობა! მინდა თაიგულის შეკვეთა ინდივიდუალურად.')))}" rel="noopener">${icon.wa} ${t('მოგვწერე, შეგიკრავთ')}</a>
  </div>
  ${gone.length ? `<details class="soldout-block" data-out>
    <summary><span><b>${t('ახლა ამოწურულია')} (<span data-out-n>${gone.length}</span>)</b><small>${t('მოგვწერე და მსგავსს შეგიკრავთ.')}</small></span></summary>
    <div class="grid" data-grid>${gone.map((p) => card(s, p)).join('')}</div>
  </details>` : ''}
</section>
${outro(s)}`;
  return html(
    layout(s, {
      title: name,
      path,
      search: 'live',
      tab: 'catalog',
      description: `${name}. ${t('მიტანა თბილისში, შეკვეთა WhatsApp-ით.')}`,
      body,
      image: products[0] ? img(products[0]) : undefined,
      jsonld: {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t('მთავარი'), item: ORIGIN + u('/') },
          { '@type': 'ListItem', position: 2, name, item: ORIGIN + u(path) },
        ],
      },
    }),
  );
}

export async function productPage(env, s, slug, wanted) {
  const { t, u } = s;
  const raw = await getProduct(env, slug);
  if (!raw) return null;
  const p = localizeProduct(raw, s.lang);
  const opts = p.options?.items;
  // the option shown first: the one in the link (from the cart), otherwise the first in the shop's order
  const o = opts ? opts.find((x) => x.id === wanted) || opts[0] : p;
  const all = (await listProducts(env, { category: p.category })).map((x) => localizeProduct(x, s.lang));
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
  const url = ORIGIN + u(`/products/${p.slug}/`);
  const both = p.name === p.name_ka ? `„${p.name}“` : `„${p.name}“ / „${p.name_ka}“`;
  const imgs = p.images.length ? p.images : ['/logo-square.jpg'];
  const gallery = imgs.map((src, i) => `<img src="${esc(src)}" alt="${esc(p.name)}${imgs.length > 1 ? ` — ${t('ფოტო')} ${i + 1}` : ''}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} width="1000" height="1000">`).join('');
  const dots = imgs.length > 1 ? `<div class="dots" aria-hidden="true">${imgs.map((_, i) => `<span${i ? '' : ' class="on"'}></span>`).join('')}</div>` : '';
  const body = `
<div class="wrap">
  <nav class="crumbs" aria-label="${t('ნავიგაცია')}"><a href="${u('/')}">${t('მთავარი')}</a> / <a href="${u(`/catalog/${esc(p.category)}/`)}">${esc(t(CATEGORIES[p.category] || 'კატალოგი'))}</a> / <span>${esc(p.name)}</span></nav>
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
      ${p.description ? `<p class="pdp-desc">${esc(p.description)}</p>` : ''}
      ${sizePicker}
      ${p.available
        ? `<div class="qty-row"><span>${t('რაოდენობა')}</span><div class="qty" role="group" aria-label="${t('რაოდენობა')}"><button type="button" data-qty="-1" aria-label="${t('შემცირება')}">${icon.minus}</button><output data-qty-val>1</output><button type="button" data-qty="1" aria-label="${t('გაზრდა')}">${icon.plus}</button></div></div>
      <div class="pdp-actions">
        <button class="btn btn-primary btn-lg" type="button" ${buy} data-with-qty>${icon.bag} ${t('კალათაში დამატება')}</button>
        <a class="btn btn-ghost btn-lg" href="${u('/cart/')}" ${buy} data-with-qty data-order-now>${icon.wa} ${t('შეკვეთა WhatsApp-ით')}</a>
      </div>`
        : `<div class="soldout"><p>${t('ეს თაიგული ახლა ამოწურულია. მოგვწერე და მსგავსს შეგიკრავთ.')}</p><a class="btn btn-primary btn-lg" href="${esc(waHref(s, `${t('გამარჯობა! მაინტერესებს მსგავსი თაიგული:')} ${both}. ${url}`))}" rel="noopener">${icon.wa} ${t('მოგვწერე WhatsApp-ზე')}</a></div>`}
      <ul class="pdp-facts">
        <li>${icon.truck}<span>${t('მიტანა თბილისში')} — ${gel(s.delivery_fee)}${s.delivery_note ? `. ${esc(s.delivery_note)}` : ''}</span></li>
        <li>${icon.clock}<span>${esc(s.hours)}</span></li>
        <li>${icon.pin}<span>${t('გატანა მაღაზიიდან')}: ${esc(s.address)}</span></li>
      </ul>
      ${p.body ? `<div class="prose">${markdown(p.body)}</div>` : ''}
    </div>
  </div>
  ${p.available ? `<div class="buybar" data-buybar hidden><div><b data-bar-price>${gel(o.price)}</b><span data-bar-name>${esc(o.name)}</span></div><button class="btn btn-primary" type="button" ${buy} data-with-qty>${icon.bag} ${t('კალათაში დამატება')}</button></div>` : ''}
  ${related.length ? `<section class="related" aria-labelledby="rel-h"><h2 id="rel-h">${t('შეიძლება მოგეწონოს')}</h2><div class="grid grid-scroll">${related.map((x) => card(s, x)).join('')}</div></section>` : ''}
</div>`;
  return html(
    layout(s, {
      title: p.name,
      path: `/products/${p.slug}/`,
      description: `${p.name} — ` + plain(`${priceText(s, p)}. ${p.description || ''} ${t('მიტანა თბილისში')}.`),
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
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: t('მთავარი'), item: ORIGIN + u('/') },
            { '@type': 'ListItem', position: 2, name: t(CATEGORIES[p.category] || 'კატალოგი'), item: ORIGIN + u(`/catalog/${p.category}/`) },
            { '@type': 'ListItem', position: 3, name: p.name, item: url },
          ],
        },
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
        <legend>${t('შენი მონაცემები')}</legend>
        <label class="field"><span>${t('სახელი')}</span><input name="name" autocomplete="name"></label>
        <label class="field"><span>${t('ტელეფონის ნომერი *')}</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="5XX XX XX XX" required></label>
      </fieldset>
      <fieldset>
        <legend>${t('მიტანა თუ გატანა')}</legend>
        <div class="seg">
          <label><input type="radio" name="mode" value="delivery" checked><span>${t('მიტანა')} — ${gel(s.delivery_fee)}</span></label>
          <label><input type="radio" name="mode" value="pickup"><span>${t('მაღაზიიდან გატანა')}</span></label>
        </div>
        <div class="saved" data-saved hidden></div>
        <label class="field" data-addr><span>${t('მიტანის მისამართი *')}</span><textarea name="address" rows="2" autocomplete="street-address" required></textarea></label>
        <label class="check" data-save-addr hidden><input type="checkbox" name="save_address"><span>${t('მისამართის შენახვა ანგარიშში')}</span></label>
        <label class="field" data-recipient><span>${t('მიმღების ტელეფონი (თუ სხვაა)')}</span><input name="recipient" type="tel" inputmode="tel"></label>
        <p class="muted small" data-pickup hidden>${icon.pin} ${esc(s.address)}</p>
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
        <button class="btn btn-primary btn-lg btn-block" type="submit">${icon.wa} ${t('შეკვეთა WhatsApp-ით')}</button>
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

export function aboutPage(s) {
  const { t, u } = s;
  const body = `<div class="wrap narrow">
  <h1 class="page-h">${t('ჩვენ შესახებ')}</h1>
  <div class="prose"><p>${esc(s.about || s.tagline)}</p></div>
  <div class="perks perks-col">
    <div class="perk">${icon.heart}<div><b>${t('ხელით შეკრული')}</b><span>${t('ყოველ თაიგულს ახალი ყვავილებისგან ვკრავთ.')}</span></div></div>
    <div class="perk">${icon.truck}<div><b>${t('მიტანა თბილისში')}</b><span>${gel(s.delivery_fee)}, ${esc(s.hours)}.</span></div></div>
    <div class="perk">${icon.pin}<div><b>${t('მაღაზია')}</b><span>${esc(s.address)}</span></div></div>
  </div>
  <a href="${u('/catalog/')}" class="btn btn-primary">${t('კატალოგის ნახვა')}</a>
</div>`;
  return html(layout(s, { title: t('ჩვენ შესახებ'), path: '/about/', description: plain(s.about || s.tagline), body, jsonld: business(s) }));
}

export function contactPage(s) {
  const { t } = s;
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`;
  const body = `<div class="wrap narrow">
  <h1 class="page-h">${t('კონტაქტი')}</h1>
  <div class="contact-list">
    <a class="contact" href="${esc(waHref(s, t('გამარჯობა!')))}" rel="noopener">${icon.wa}<div><b>WhatsApp</b><span>${t('ყველაზე სწრაფი გზა შეკვეთისთვის')}</span></div></a>
    <a class="contact" href="${esc(phoneHref(s))}">${icon.clock}<div><b>${esc(s.phone)}</b><span>${esc(s.hours)}</span></div></a>
    <a class="contact" href="${esc(igHref(s))}" rel="noopener">${icon.heart}<div><b>Instagram</b><span>@${esc(s.instagram)}</span></div></a>
    <a class="contact" href="${esc(map)}" rel="noopener">${icon.pin}<div><b>${t('მისამართი')}</b><span>${esc(s.address)}</span></div></a>
    ${s.email ? `<a class="contact" href="mailto:${esc(s.email)}">${icon.share}<div><b>${t('ელფოსტა')}</b><span>${esc(s.email)}</span></div></a>` : ''}
  </div>
</div>`;
  return html(layout(s, { title: t('კონტაქტი'), path: '/contact/', description: `${s.address}. ${s.phone}. ${s.hours}.`, body, jsonld: business(s) }));
}

export function notFoundPage(s) {
  const { t, u } = s;
  const body = `<div class="wrap narrow empty-box"><h1>${t('გვერდი ვერ მოიძებნა')}</h1><p>${t('შეიძლება ბმული შეიცვალა ან თაიგული აღარ არის კატალოგში.')}</p><a href="${u('/catalog/')}" class="btn btn-primary">${t('კატალოგის ნახვა')}</a></div>`;
  return html(layout(s, { title: t('გვერდი ვერ მოიძებნა'), path: '/404', body, noindex: true }), { status: 404 });
}

export async function sitemap(env) {
  const [products, posts] = await Promise.all([listProducts(env), listPosts(env)]);
  const shared = ['/', '/catalog/', '/about/', '/contact/', '/privacy/', ...Object.keys(CATEGORIES).map((c) => `/catalog/${c}/`), ...products.map((p) => `/products/${p.slug}/`)];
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
  const data = products.map((p) => ({ slug: p.slug, name: p.name, ka: p.name_ka, price: p.price, old_price: p.old_price, img: img(p), available: p.available, category: p.category, created_at: p.created_at, ...(p.options && { options: p.options.items.map((x) => ({ id: x.id, name: x.name, ka: x.name_ka, price: x.price })) }) }));
  return new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' } });
}
