import { esc, gel, discount, phoneHref, waHref, igHref, ORIGIN, CATEGORIES } from './util.js';
import { isNew } from './data.js';
import { LANGS, LANG_NAMES, OG_LOCALE, clientStrings } from './i18n.js';

export const ASSET_V = '11';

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
  chevron: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

// "from 45 ₾" when the options have different prices
export const priceText = (s, p) => (p.options?.items.some((x) => x.price !== p.price) ? s.t('{p}-დან').replace('{p}', gel(p.price)) : gel(p.price));

export const img = (p) => p.images[0] || '/logo-square.jpg';

export function card(s, p, { eager = false } = {}) {
  const { t, u } = s;
  const off = discount(p);
  const badge = !p.available
    ? `<span class="badge badge-out">${t('ამოწურულია')}</span>`
    : off
      ? `<span class="badge">-${off}%</span>`
      : isNew(p)
        ? `<span class="badge badge-new">${t('ახალი')}</span>`
        : '';
  const data = `data-slug="${esc(p.slug)}" data-name="${esc([...new Set([p.name, p.name_ka, p.name_admin, p.description])].join(' ').toLowerCase())}" data-price="${p.price}" data-avail="${p.available ? 1 : 0}" data-sale="${off ? 1 : 0}" data-colors="${(p.colors || []).join(' ')}" data-created="${esc(p.created_at || '')}" data-cat="${esc(p.category)}"`;
  const oldp = p.old_price && p.old_price > p.price ? ` <s>${gel(p.old_price)}</s>` : '';
  return `<article class="card${p.available ? '' : ' is-out'}" ${data}>
  <div class="card-media">
    <a href="${u(`/products/${esc(p.slug)}/`)}" class="card-img" tabindex="-1" aria-hidden="true"><img src="${esc(img(p))}" alt="" loading="${eager ? 'eager' : 'lazy'}" decoding="async" width="400" height="400"></a>
    ${badge}
    <button class="icon-btn fav-btn" type="button" data-fav="${esc(p.slug)}" aria-label="${t('რჩეულებში დამატება')}" aria-pressed="false">${icon.heart}</button>
  </div>
  <div class="card-body">
    <h3 class="card-title"><a href="${u(`/products/${esc(p.slug)}/`)}">${esc(p.name)}</a></h3>
    <p class="card-meta">${icon.truck}<span>${p.available ? t('მიტანა თბილისში') : t('ამოწურულია')}</span></p>
    <div class="card-buy">
      <p class="price"><b>${priceText(s, p)}</b>${oldp}</p>
      ${!p.available ? '' : p.options ? `<a class="add-btn" href="${u(`/products/${esc(p.slug)}/`)}" aria-label="${t('აირჩიე ვარიანტი')}: ${esc(p.name)}">${icon.plus}</a>` : `<button class="add-btn" type="button" data-add="${esc(p.slug)}" data-name="${esc(p.name)}" data-ka="${esc(p.name_ka)}" data-price="${p.price}" data-img="${esc(img(p))}" aria-label="${t('კალათაში დამატება')}: ${esc(p.name)}">${icon.plus}</button>`}
    </div>
  </div>
</article>`;
}

const navLinks = [
  ['/catalog/', 'კატალოგი'],
  ['/blog/', 'ბლოგი'],
  ['/about/', 'ჩვენ შესახებ'],
  ['/contact/', 'კონტაქტი'],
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
  const fullTitle = title ? `${title} — ${s.name}` : `${s.name} — ${s.tagline}`;
  const url = ORIGIN + u(path);
  const og = image ? (image.startsWith('http') ? image : ORIGIN + image) : ORIGIN + '/logo-square.jpg';
  const ld = (Array.isArray(jsonld) ? jsonld : jsonld ? [jsonld] : [])
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`)
    .join('');
  const nav = navLinks.filter(([h]) => lang === 'ka' || h !== '/blog/').map(([h, x]) => `<a href="${u(h)}"${h === path ? ' aria-current="page"' : ''}>${t(x)}</a>`).join('');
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
<link rel="stylesheet" href="/assets/site.css?v=${ASSET_V}">
${ld}
</head>
<body class="${esc(bodyClass)}">
<a class="skip" href="#main">${t('მთავარ შინაარსზე გადასვლა')}</a>
${s.preview ? `<div class="preview-bar">${t('სატესტო ვერსია: შეკვეთები აქედან არ იგზავნება.')}</div>` : ''}
<header class="site-header">
  <div class="wrap header-in">
    <a href="${u('/')}" class="logo"><img class="logo-d" src="/logo.png" alt="${esc(s.name)}" width="168" height="20"><img class="logo-l" src="/logo-light.png" alt="${esc(s.name)}" width="168" height="20" loading="lazy"></a>
    <nav class="desk-nav" aria-label="${t('მთავარი')}">${nav}</nav>
    <div class="header-actions">
      <nav class="langs" aria-label="${t('ენა')}">${langs}</nav>
      ${s.accounts ? `<a href="${u('/account/')}" class="icon-btn hide-sm" aria-label="${t('ჩემი ანგარიში')}">${icon.user}</a>` : ''}
      <a href="${u('/favorites/')}" class="icon-btn hide-sm" aria-label="${t('რჩეულები')}">${icon.heart}<span class="count" data-fav-count hidden></span></a>
      <a href="${esc(waHref(s))}" class="icon-btn hide-sm" aria-label="WhatsApp" rel="noopener">${icon.wa}</a>
      <button type="button" class="icon-btn" data-theme-toggle aria-label="${t('მუქი რეჟიმი')}">${icon.moon}${icon.sun}</button>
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
    <div>
      <img class="logo-d" src="/logo.png" alt="${esc(s.name)}" width="168" height="20" loading="lazy"><img class="logo-l" src="/logo-light.png" alt="${esc(s.name)}" width="168" height="20" loading="lazy">
      <p>${esc(s.tagline)}.</p>
      <p>${icon.pin} ${esc(s.address)}</p>
    </div>
    <div>
      <h2>${t('კონტაქტი')}</h2>
      <a href="${esc(phoneHref(s))}">${esc(s.phone)}</a>
      <a href="${esc(waHref(s))}" rel="noopener">WhatsApp</a>
      <a href="${esc(igHref(s))}" rel="noopener">Instagram</a>
      ${s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ''}
    </div>
    <div>
      <h2>${t('მაღაზია')}</h2>
      <a href="${u('/catalog/')}">${t('კატალოგი')}</a>
      ${Object.entries(CATEGORIES).map(([k, v]) => `<a href="${u(`/catalog/${k}/`)}">${t(v)}</a>`).join('')}
    </div>
    <div>
      <h2>${t('ინფორმაცია')}</h2>
      ${lang === 'ka' ? '<a href="/blog/">ბლოგი</a>' : ''}
      <a href="${u('/about/')}">${t('ჩვენ შესახებ')}</a>
      <a href="${u('/contact/')}">${t('კონტაქტი')}</a>
      ${s.accounts ? `<a href="${u('/account/')}">${t('ჩემი ანგარიში')}</a>` : ''}
      <a href="${u('/privacy/')}">${t('კონფიდენციალურობა')}</a>
      <span class="muted">${esc(s.hours)}</span>
    </div>
  </div>
  <div class="wrap footer-bottom"><span>© ${new Date().getUTCFullYear()} ${esc(s.name)}</span><span>${t('თბილისი, საქართველო')}</span></div>
</footer>
<a href="${u('/cart/')}" class="cartbar" data-cartbar hidden>
  <span class="cartbar-n" data-cart-count2>0</span>
  <span class="cartbar-t">${t('შეკვეთის გაფორმება')}</span>
  <span class="cartbar-sum" data-cart-sum></span>
</a>
<nav class="tabbar" aria-label="${t('მთავარი')}">
  <a href="${u('/')}"${tab === 'home' ? ' aria-current="page"' : ''}>${icon.home}<span>${t('მთავარი')}</span></a>
  <a href="${u('/catalog/')}"${tab === 'catalog' ? ' aria-current="page"' : ''}>${icon.grid}<span>${t('კატალოგი')}</span></a>
  <a href="${u('/favorites/')}"${tab === 'favs' ? ' aria-current="page"' : ''}>${icon.heart}<span>${t('რჩეულები')}</span><i class="count" data-fav-count hidden></i></a>
  <a href="${u('/cart/')}"${tab === 'cart' ? ' aria-current="page"' : ''}>${icon.bag}<span>${t('კალათა')}</span><i class="count" data-cart-count hidden></i></a>
  <details class="menu">
    <summary>${icon.more}<span>${t('მეტი')}</span></summary>
    <nav class="menu-sheet" aria-label="${t('მენიუ')}">${nav}${s.accounts ? `<a href="${u('/account/')}">${t('ჩემი ანგარიში')}</a>` : ''}<a href="${esc(waHref(s))}" rel="noopener">WhatsApp</a><a href="${esc(phoneHref(s))}">${esc(s.phone)}</a><button type="button" class="menu-theme" data-theme-toggle>${icon.moon}${icon.sun}<span data-theme-label>${t('მუქი რეჟიმი')}</span></button></nav>
  </details>
</nav>
<div class="toast" role="status" aria-live="polite" data-toast hidden></div>
<script>window.MF=${JSON.stringify({ preview: !!s.preview, wa: s.whatsapp, fee: Number(s.delivery_fee) || 0, extras: s.extras || [], hours: s.hours, lang, t: clientStrings(lang) }).replace(/</g, '\\u003c')};</script>
<script src="/assets/site.js?v=${ASSET_V}" defer></script>${script ? `\n<script src="/assets/${script}?v=${ASSET_V}" defer></script>` : ''}
</body>
</html>`;
}
