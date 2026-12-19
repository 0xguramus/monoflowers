import { esc, gel, discount, phoneHref, waHref, igHref, ORIGIN, CATEGORIES } from './util.js';
import { isNew } from './data.js';

export const ASSET_V = '3';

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
  x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

export const img = (p) => p.images[0] || '/logo-square.jpg';

export function card(p, { eager = false } = {}) {
  const off = discount(p);
  const badge = !p.available
    ? '<span class="badge badge-out">ამოწურულია</span>'
    : off
      ? `<span class="badge">-${off}%</span>`
      : isNew(p)
        ? '<span class="badge badge-new">ახალი</span>'
        : '';
  const data = `data-slug="${esc(p.slug)}" data-name="${esc(p.name.toLowerCase())}" data-price="${p.price}" data-avail="${p.available ? 1 : 0}" data-created="${esc(p.created_at || '')}" data-cat="${esc(p.category)}"`;
  return `<article class="card${p.available ? '' : ' is-out'}" ${data}>
  <div class="card-media">
    <a href="/products/${esc(p.slug)}/" class="card-img" tabindex="-1" aria-hidden="true"><img src="${esc(img(p))}" alt="" loading="${eager ? 'eager' : 'lazy'}" decoding="async" width="400" height="500"></a>
    ${badge}
    <button class="icon-btn fav-btn" type="button" data-fav="${esc(p.slug)}" aria-label="რჩეულებში დამატება" aria-pressed="false">${icon.heart}</button>
    ${p.available ? `<button class="add-btn" type="button" data-add="${esc(p.slug)}" data-name="${esc(p.name)}" data-price="${p.price}" data-img="${esc(img(p))}" aria-label="კალათაში დამატება: ${esc(p.name)}">${icon.plus}</button>` : ''}
  </div>
  <div class="card-body">
    <p class="price"><b>${gel(p.price)}</b>${p.old_price && p.old_price > p.price ? ` <s>${gel(p.old_price)}</s>` : ''}</p>
    <h3 class="card-title"><a href="/products/${esc(p.slug)}/">${esc(p.name)}</a></h3>
  </div>
</article>`;
}

const navLinks = [
  ['/', 'კატალოგი'],
  ['/blog/', 'ბლოგი'],
  ['/about/', 'ჩვენ შესახებ'],
  ['/contact/', 'კონტაქტი'],
];

export function layout(s, { title, description = '', path = '/', body, image, jsonld, noindex = false, bodyClass = '' }) {
  const fullTitle = title ? `${title} — ${s.name}` : `${s.name} — ${s.tagline}`;
  const url = ORIGIN + path;
  const og = image ? (image.startsWith('http') ? image : ORIGIN + image) : ORIGIN + '/logo-square.jpg';
  const ld = (Array.isArray(jsonld) ? jsonld : jsonld ? [jsonld] : [])
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`)
    .join('');
  const nav = navLinks.map(([h, t]) => `<a href="${h}"${h === path ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `<!doctype html>
<html lang="ka">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || s.tagline)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(url)}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(s.name)}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description || s.tagline)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:locale" content="ka_GE">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<script>(function(){var d=document.documentElement,t;try{t=localStorage.getItem('mf_theme')}catch(e){}if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.setAttribute('data-theme',t);if(!/(^|\\.)monoflowers\\.ge$/.test(location.hostname)){var f;try{f=new URLSearchParams(location.search).get('font');if(f)localStorage.setItem('mf_font',f);f=localStorage.getItem('mf_font')}catch(e){}if(f&&f!=='firago')d.setAttribute('data-font',f)}})();</script>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/logo-square.jpg">
<link rel="preload" href="/assets/fonts/firago-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${ASSET_V}">
${ld}
</head>
<body class="${esc(bodyClass)}">
<a class="skip" href="#main">მთავარ შინაარსზე გადასვლა</a>
<div class="strip"><div class="wrap strip-in"><span>${icon.truck} მიტანა თბილისის მასშტაბით</span><span>${esc(s.hours)}</span></div></div>
<header class="site-header">
  <div class="wrap header-in">
    <details class="menu">
      <summary class="icon-btn" aria-label="მენიუ">${icon.menu}</summary>
      <nav class="menu-sheet" aria-label="მენიუ">${nav}<a href="/favorites/">რჩეულები</a><a href="/cart/">კალათა</a><button type="button" class="menu-theme" data-theme-toggle>${icon.moon}${icon.sun}<span data-theme-label>მუქი რეჟიმი</span></button></nav>
    </details>
    <a href="/" class="logo"><img class="logo-d" src="/logo.png" alt="${esc(s.name)}" width="168" height="20"><img class="logo-l" src="/logo-light.png" alt="${esc(s.name)}" width="168" height="20" loading="lazy"></a>
    <nav class="desk-nav" aria-label="მთავარი">${nav}</nav>
    <div class="header-actions">
      <a href="/favorites/" class="icon-btn" aria-label="რჩეულები">${icon.heart}<span class="count" data-fav-count hidden></span></a>
      <a href="${esc(waHref(s))}" class="icon-btn hide-sm" aria-label="WhatsApp" rel="noopener">${icon.wa}</a>
      <button type="button" class="icon-btn hide-sm" data-theme-toggle aria-label="მუქი რეჟიმი">${icon.moon}${icon.sun}</button>
      <a href="/cart/" class="icon-btn" aria-label="კალათა">${icon.bag}<span class="count" data-cart-count hidden></span></a>
    </div>
  </div>
</header>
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
      <h2>კონტაქტი</h2>
      <a href="${esc(phoneHref(s))}">${esc(s.phone)}</a>
      <a href="${esc(waHref(s))}" rel="noopener">WhatsApp</a>
      <a href="${esc(igHref(s))}" rel="noopener">Instagram</a>
      ${s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ''}
    </div>
    <div>
      <h2>მაღაზია</h2>
      <a href="/">კატალოგი</a>
      ${Object.entries(CATEGORIES).map(([k, v]) => `<a href="/catalog/${k}/">${v}</a>`).join('')}
    </div>
    <div>
      <h2>ინფორმაცია</h2>
      <a href="/blog/">ბლოგი</a>
      <a href="/about/">ჩვენ შესახებ</a>
      <a href="/contact/">კონტაქტი</a>
      <span class="muted">${esc(s.hours)}</span>
    </div>
  </div>
  <div class="wrap footer-bottom"><span>© ${new Date().getUTCFullYear()} ${esc(s.name)}</span><span>თბილისი, საქართველო</span></div>
</footer>
<a href="/cart/" class="cartbar" data-cartbar hidden>
  <span class="cartbar-n" data-cart-count2>0</span>
  <span class="cartbar-t">შეკვეთის გაფორმება</span>
  <span class="cartbar-sum" data-cart-sum></span>
</a>
<div class="toast" role="status" aria-live="polite" data-toast hidden></div>
<script>window.MF=${JSON.stringify({ wa: s.whatsapp, fee: Number(s.delivery_fee) || 0, extras: s.extras || [], hours: s.hours }).replace(/</g, '\\u003c')};</script>
<script src="/assets/site.js?v=${ASSET_V}" defer></script>
</body>
</html>`;
}
