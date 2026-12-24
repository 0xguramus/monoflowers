import { esc, gel, discount, phoneHref, waHref, igHref, ORIGIN, CATEGORIES } from './util.js';
import { isNew } from './data.js';
import { LANGS, LANG_NAMES, OG_LOCALE, clientStrings } from './i18n.js';
import { SLOTS } from './slots.js';
import { altText } from './catalog-i18n.js';

export const ASSET_V = '14';

export const icon = {
  heart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  wa: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.8L4 20z"/><path d="M9.2 8.8c.2 2.6 2.3 4.8 5 5.1l1-1.1-1.6-.9-.8.6c-.9-.4-1.6-1.1-2-2l.6-.8-.8-1.6-1.4.7z" fill="currentColor" stroke="none"/></svg>',
  bag: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  plus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg>',
  menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>',
  back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  share: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 13v6h14v-6"/></svg>',
  truck: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
  clock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
  pin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>',
  moon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" class="i-moon"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  sun: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" class="i-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
  user: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20c.8-3.6 3.6-5.6 7.2-5.6s6.4 2 7.2 5.6"/></svg>',
  home: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z"/></svg>',
  grid: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></svg>',
  more: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18.5" cy="12" r="1.8"/></svg>',
  sliders: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
  arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  phone: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4z"/></svg>',
  chevron: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

// "from 45 ₾" when the options have different prices
export const priceText = (s, p) => (p.options?.items.some((x) => x.price !== p.price) ? s.t('{p}-დან').replace('{p}', gel(p.price)) : gel(p.price));

export const img = (p) => p.images[0] || '/logo-square.jpg';

// Small pictures for cards: /img/products/x.jpg?w=640 answers with the light copy, or with the original while there is none.
export const picture = (src, sizes, attrs = '') =>
  `<img src="${esc(src)}"${src.startsWith('/img/products/') ? ` srcset="${esc(src)}?w=640 640w, ${esc(src)} 1600w" sizes="${sizes}"` : ''} ${attrs}>`;

const CARD_SIZES = '(min-width: 960px) 220px, (min-width: 640px) 31vw, 46vw';

// Two weights in one heading, as in the logo: mono + flowers.
export const heading = (tag, [strong, light], attrs = '') => `<${tag}${attrs}><b>${esc(strong)}</b>${light ? ` <span>${esc(light)}</span>` : ''}</${tag}>`;

export function card(s, p, { eager = false, level = 3 } = {}) {
  const { t, u } = s;
  const off = discount(p);
  const href = u(`/products/${esc(p.slug)}/`);
  const badge = !p.available
    ? `<span class="badge badge-out">${t('ამოწურულია')}</span>`
    : off
      ? `<span class="badge">-${off}%</span>`
      : isNew(p)
        ? `<span class="badge badge-new">${t('ახალი')}</span>`
        : '';
  const data = `data-slug="${esc(p.slug)}" data-name="${esc([...new Set([p.name, ...p.search, p.description])].join(' ').toLowerCase())}" data-price="${p.price}" data-avail="${p.available ? 1 : 0}" data-sale="${off ? 1 : 0}" data-colors="${(p.colors || []).join(' ')}" data-created="${esc(p.created_at || '')}" data-cat="${esc(p.category)}"`;
  const add = !p.available
    ? ''
    : p.options
      ? `<a class="add-btn" href="${href}" aria-label="${t('აირჩიე ვარიანტი')}: ${esc(p.name)}">${icon.plus}</a>`
      : `<button class="add-btn" type="button" data-add="${esc(p.slug)}" data-name="${esc(p.name)}" data-ka="${esc(p.name_ka)}" data-price="${p.price}" data-img="${esc(img(p))}" aria-label="${t('კალათაში დამატება')}: ${esc(p.name)}">${icon.plus}</button>`;
  return `<article class="card${p.available ? '' : ' is-out'}" ${data}>
  <div class="card-media">
    <a href="${href}" class="card-img" tabindex="-1" aria-hidden="true">${picture(img(p), CARD_SIZES, `alt="${esc(altText(p))}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" width="400" height="400"`)}</a>
    ${badge}
    <button class="icon-btn fav-btn" type="button" data-fav="${esc(p.slug)}" aria-label="${t('რჩეულებში დამატება')}: ${esc(p.name)}" aria-pressed="false">${icon.heart}</button>
  </div>
  <div class="card-body">
    <h${level} class="card-title"><a href="${href}">${esc(p.name)}</a></h${level}>
    ${p.description ? `<p class="card-desc">${esc(p.description)}</p>` : ''}
    <div class="card-buy">
      <p class="price"><b>${priceText(s, p)}</b>${off ? `<s>${gel(p.old_price)}</s>` : ''}</p>
      ${add}
    </div>
  </div>
</article>`;
}

const navLinks = (s) => [
  ['/catalog/', s.t('კატალოგი')],
  ['/roses/', s.c.home.cta2],
  ['/delivery/', s.c.delivery.short],
  ['/faq/', s.c.faqShort],
  ['/about/', s.t('ჩვენ შესახებ')],
  ['/contact/', s.t('კონტაქტი')],
];

// Same page in the other languages. The blog exists only in Georgian, so from there we link to the home page.
const langLinks = (s, path, only) =>
  Object.keys(LANGS)
    .map((l) => `<a href="${l === 'ka' ? '' : '/' + l}${only && l !== 'ka' ? '/' : path}" lang="${l}" hreflang="${l}"${l === s.lang ? ' aria-current="true"' : ''} aria-label="${LANG_NAMES[l]}">${LANGS[l]}</a>`)
    .join('');

export function layout(s, { title, description = '', path = '/', body, image, jsonld, noindex = false, bodyClass = '', kaOnly = false, script = '', search = 'form', tab = '' }) {
  const { t, u, lang } = s;
  const langs = langLinks(s, path, kaOnly);
  const alternates = noindex || kaOnly ? '' : Object.keys(LANGS).map((l) => `<link rel="alternate" hreflang="${l}" href="${ORIGIN}${l === 'ka' ? '' : '/' + l}${esc(path)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${ORIGIN}${esc(path)}">`;
  const fullTitle = `${title || s.tagline} | ${s.name}`;
  const url = ORIGIN + u(path);
  const og = image ? (image.startsWith('http') ? image : ORIGIN + image) : ORIGIN + '/logo-square.jpg';
  const ld = (Array.isArray(jsonld) ? jsonld : jsonld ? [jsonld] : [])
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`)
    .join('');
  const link = ([h, x]) => `<a href="${u(h)}"${h === path ? ' aria-current="page"' : ''}>${esc(x)}</a>`;
  const nav = navLinks(s).map(link).join('');
  const blog = lang === 'ka' ? link(['/blog/', 'ბლოგი']) : '';
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || s.tagline)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(url)}">${alternates}`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(s.name)}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description || s.tagline)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:locale" content="${OG_LOCALE[lang]}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<script>(function(){var d=document.documentElement,t;try{t=localStorage.getItem('mf_theme')}catch(e){}if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.setAttribute('data-theme',t);})();</script>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/logo-square.jpg">
<link rel="preload" href="/assets/fonts/firago-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/firago-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${ASSET_V}">
${ld}
</head>
<body class="${esc(bodyClass)}">
<a class="skip" href="#main">${t('მთავარ შინაარსზე გადასვლა')}</a>
${s.preview ? `<div class="preview-bar">${t('სატესტო ვერსია: შეკვეთები აქედან არ იგზავნება.')} <a href="/test/">ჩასანაცვლებელი ტექსტები</a></div>` : ''}
<header class="site-header">
  <div class="wrap header-in">
    <a href="${u('/')}" class="logo"><img class="logo-d" src="/logo.png" alt="${esc(s.name)}" width="168" height="20"><img class="logo-l" src="/logo-light.png" alt="${esc(s.name)}" width="168" height="20" loading="lazy"></a>
    <nav class="desk-nav" aria-label="${t('მთავარი')}">${nav}</nav>
    <div class="header-actions">
      <nav class="langs" aria-label="${t('ენა')}">${langs}</nav>
      ${s.accounts ? `<a href="${u('/account/')}" class="icon-btn hide-sm" aria-label="${t('ჩემი ანგარიში')}">${icon.user}</a>` : ''}
      <a href="${u('/favorites/')}" class="icon-btn" aria-label="${t('რჩეულები')}">${icon.heart}<span class="count" data-fav-count hidden></span></a>
      <button type="button" class="icon-btn hide-sm" data-theme-toggle aria-label="${t('მუქი რეჟიმი')}">${icon.moon}${icon.sun}</button>
      <a href="${u('/cart/')}" class="icon-btn hide-sm" aria-label="${t('კალათა')}">${icon.bag}<span class="count" data-cart-count hidden></span></a>
    </div>
  </div>
</header>
${search
  ? `<div class="searchbar"><div class="wrap searchbar-in">
  ${search === 'live'
    ? `<label class="search">${icon.search}<input type="search" placeholder="${t('მოძებნე თაიგული ან ყვავილი')}" aria-label="${t('ძებნა')}" data-search autocomplete="off" enterkeyhint="search"></label>
  <a class="filter-btn" href="#filters" aria-label="${t('ფილტრები')}">${icon.sliders}</a>`
    : `<form class="search" action="${u('/catalog/')}" role="search">${icon.search}<input type="search" name="q" placeholder="${t('მოძებნე თაიგული ან ყვავილი')}" aria-label="${t('ძებნა')}" autocomplete="off" enterkeyhint="search"></form>
  <a class="filter-btn" href="${u('/catalog/')}#filters" aria-label="${t('ფილტრები')}">${icon.sliders}</a>`}
</div></div>`
  : ''}
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap footer-in">
    <div class="footer-brand">
      <img src="/logo-light.png" alt="${esc(s.name)}" width="168" height="20" loading="lazy">
      <p>${esc(s.tagline)}</p>
      <p>${esc(s.address)}<br>${esc(s.hours)}</p>
    </div>
    <nav aria-label="${t('კატალოგი')}">
      <h2>${t('კატალოგი')}</h2>
      ${Object.entries(CATEGORIES).map(([k, v]) => `<a href="${u(`/catalog/${k}/`)}">${t(v)}</a>`).join('')}
      <a href="${u('/roses/')}">${esc(s.c.home.cta2)}</a>
    </nav>
    <nav aria-label="${esc(s.c.who)}">
      <h2>${esc(s.c.who)}</h2>
      ${Object.entries(s.c.occasions).map(([k, x]) => `<a href="${u(`/occasions/${k}/`)}">${esc(x.label)}</a>`).join('')}
    </nav>
    <nav aria-label="${t('ინფორმაცია')}">
      <h2>${t('ინფორმაცია')}</h2>
      <a href="${u('/delivery/')}">${esc(s.c.delivery.nav)}</a>
      <a href="${u('/faq/')}">${esc(s.c.faqH.join(' '))}</a>
      <a href="${u('/about/')}">${t('ჩვენ შესახებ')}</a>
      ${blog}
      ${s.accounts ? `<a href="${u('/account/')}">${t('ჩემი ანგარიში')}</a>` : ''}
      <a href="${u('/privacy/')}">${t('კონფიდენციალურობა')}</a>
    </nav>
    <div>
      <h2>${t('კონტაქტი')}</h2>
      <a href="${esc(phoneHref(s))}">${esc(s.phone)}</a>
      <a href="${esc(waHref(s))}" rel="noopener">WhatsApp</a>
      <a href="${esc(igHref(s))}" rel="noopener">Instagram</a>
      ${s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ''}
    </div>
  </div>
  <div class="wrap footer-bottom"><span>© ${new Date().getUTCFullYear()} ${esc(s.name)}</span><span>${t('თბილისი, საქართველო')}</span></div>
</footer>
<a href="${u('/cart/')}" class="cartbar" data-cartbar hidden>
  <span class="cartbar-n" data-cart-count2>0</span>
  <span class="cartbar-t">${t('შეკვეთის გაფორმება')}</span>
  <span class="cartbar-sum" data-cart-sum></span>
</a>
<nav class="tabbar" aria-label="${t('მენიუ')}">
  <a href="${u('/')}"${tab === 'home' ? ' aria-current="page"' : ''}>${icon.home}<span>${t('მთავარი')}</span></a>
  <a href="${u('/catalog/')}"${tab === 'catalog' ? ' aria-current="page"' : ''}>${icon.grid}<span>${t('კატალოგი')}</span></a>
  <a href="${esc(waHref(s, t('გამარჯობა!')))}" class="tab-wa" rel="noopener">${icon.wa}<span>WhatsApp</span></a>
  <a href="${u('/cart/')}"${tab === 'cart' ? ' aria-current="page"' : ''}>${icon.bag}<span>${t('კალათა')}</span><i class="count" data-cart-count hidden></i></a>
  <details class="menu">
    <summary>${icon.more}<span>${t('მეტი')}</span></summary>
    <div class="menu-sheet">${nav}${blog}<a href="${u('/favorites/')}">${t('რჩეულები')}</a>${s.accounts ? `<a href="${u('/account/')}">${t('ჩემი ანგარიში')}</a>` : ''}<a href="${esc(phoneHref(s))}">${esc(s.phone)}</a><button type="button" class="menu-theme" data-theme-toggle>${icon.moon}${icon.sun}<span data-theme-label>${t('მუქი რეჟიმი')}</span></button></div>
  </details>
</nav>
<div class="toast" role="status" aria-live="polite" data-toast hidden></div>
<script>window.MF=${JSON.stringify({ preview: !!s.preview, wa: s.whatsapp, fee: Number(s.delivery_fee) || 0, extras: s.extras || [], slots: SLOTS, lang, t: clientStrings(lang) }).replace(/</g, '\\u003c')};</script>
<script src="/assets/site.js?v=${ASSET_V}" defer></script>${script ? `\n<script src="/assets/${script}?v=${ASSET_V}" defer></script>` : ''}
</body>
</html>`;
}
