import { esc, gel, discount, waHref, phoneHref, igHref, ORIGIN, CATEGORIES, fmtDate, markdown, plain, html } from './lib/util.js';
import { listProducts, getProduct, listPosts, getPost } from './lib/data.js';
import { layout, card, icon, img } from './lib/layout.js';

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

function catalogBody(s, products, { cat, slides }) {
  const firstImg = {};
  for (const p of products) if (p.images[0] && !firstImg[p.category]) firstImg[p.category] = p.images[0];
  const cats = [['', 'ყველა', products[0] ? img(products[0]) : '/logo-square.jpg'], ...Object.entries(CATEGORIES).map(([k, v]) => [k, v, firstImg[k] || '/logo-square.jpg'])];
  const catNav = cats
    .map(([k, v, im]) => `<a href="${k ? `/catalog/${k}/` : '/'}" class="cat${(cat || '') === k ? ' is-active' : ''}"${(cat || '') === k ? ' aria-current="page"' : ''}><img src="${esc(im)}" alt="" loading="lazy" width="64" height="64"><span>${esc(v)}</span></a>`)
    .join('');
  const promo = (slides || [])
    .filter((x) => x && x.title)
    .map(
      (x, i) => `<a class="promo" href="${esc(x.button_link || '/')}">
      <div class="promo-text">
        ${x.note ? `<p class="promo-note">${esc(x.note)}</p>` : ''}
        <h2>${esc(x.title)}</h2>
        ${x.subtitle ? `<p>${esc(x.subtitle)}</p>` : ''}
        <span class="promo-btn">${esc(x.button_text || 'ნახვა')}</span>
      </div>
      ${x.image ? `<img src="${esc(x.image)}" alt="" ${i ? 'loading="lazy"' : ''} width="240" height="300">` : ''}
    </a>`,
    )
    .join('');
  const shown = products;
  return `
${promo ? `<section class="wrap promos" aria-label="შეთავაზებები"><div class="promo-track">${promo}</div></section>` : ''}
<section class="wrap catalog" id="catalog">
  <label class="search">${icon.search}<input type="search" placeholder="მოძებნე თაიგული ან ყვავილი" aria-label="ძებნა" data-search autocomplete="off"></label>
  <nav class="cats" aria-label="კატეგორიები">${catNav}</nav>
  <div class="chips" role="group" aria-label="ფილტრები">
    <button type="button" class="chip" data-filter="avail" aria-pressed="false">მარაგშია</button>
    <button type="button" class="chip" data-filter="sale" aria-pressed="false">ფასდაკლება</button>
    <button type="button" class="chip" data-filter="u100" aria-pressed="false">100 ₾-მდე</button>
    <label class="chip chip-select"><span class="sr">დალაგება</span><select data-sort aria-label="დალაგება">
      <option value="">რეკომენდებული</option>
      <option value="cheap">ჯერ იაფი</option>
      <option value="exp">ჯერ ძვირი</option>
      <option value="new">ჯერ ახალი</option>
    </select></label>
  </div>
  <p class="muted count-line"><span data-shown>${shown.length}</span> თაიგული</p>
  <div class="grid" data-grid>${shown.map((p, i) => card(p, { eager: i < 4 })).join('')}</div>
  <div class="empty" data-empty hidden>
    <p>ასეთი თაიგული ვერ ვიპოვეთ.</p>
    <a class="btn btn-ghost" href="${esc(waHref(s, 'გამარჯობა! მინდა თაიგულის შეკვეთა ინდივიდუალურად.'))}" rel="noopener">${icon.wa} მოგვწერე, შეგიკრავთ</a>
  </div>
</section>
<section class="wrap perks" aria-label="რატომ ჩვენ">
  <div class="perk">${icon.heart}<div><b>ხელით შეკრული</b><span>ყოველ თაიგულს ვაკის მაღაზიაში ვკრავთ.</span></div></div>
  <div class="perk">${icon.truck}<div><b>მიტანა ${gel(s.delivery_fee)}</b><span>თბილისის მასშტაბით, ${esc(s.hours.replace(/^ყოველდღე,\s*/, ''))}.</span></div></div>
  <div class="perk">${icon.wa}<div><b>შეკვეთა WhatsApp-ით</b><span>კალათიდან ერთი შეხებით.</span></div></div>
</section>
<section class="wrap custom">
  <div>
    <h2>გინდა, შენთვის ცალკე შევკრათ?</h2>
    <p>მოგვწერე ფერები, ყვავილები და ბიუჯეტი.</p>
  </div>
  <a class="btn btn-primary" href="${esc(waHref(s, 'გამარჯობა! მინდა თაიგულის შეკვეთა ინდივიდუალურად.'))}" rel="noopener">${icon.wa} მოგვწერე WhatsApp-ზე</a>
</section>`;
}

export async function homePage(env, s) {
  const products = await listProducts(env);
  const body = `<section class="wrap intro"><h1>ცოცხალი ყვავილები და თაიგულები თბილისში</h1></section>` + catalogBody(s, products, { slides: s.slides });
  return html(
    layout(s, {
      path: '/',
      description: `${s.tagline}. თაიგულები ვაკის მაღაზიიდან, მიტანა თბილისში, შეკვეთა WhatsApp-ით.`,
      body,
      jsonld: [
        business(s),
        { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: products.slice(0, 30).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${ORIGIN}/products/${p.slug}/` })) },
      ],
    }),
  );
}

export async function catalogPage(env, s, cat) {
  if (cat && !CATEGORIES[cat]) return null;
  const products = await listProducts(env, cat ? { category: cat } : {});
  const name = cat ? CATEGORIES[cat] : 'ყველა თაიგული';
  const body = `<section class="wrap intro"><nav class="crumbs" aria-label="ნავიგაცია"><a href="/">მთავარი</a> / <span>${esc(name)}</span></nav><h1>${esc(name)}</h1></section>` + catalogBody(s, products, { cat });
  return html(
    layout(s, {
      title: name,
      path: cat ? `/catalog/${cat}/` : '/catalog/',
      description: `${name} — ${products.length} თაიგული. მიტანა თბილისში, შეკვეთა WhatsApp-ით.`,
      body,
      image: products[0] ? img(products[0]) : undefined,
      jsonld: {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'მთავარი', item: ORIGIN + '/' },
          { '@type': 'ListItem', position: 2, name, item: ORIGIN + (cat ? `/catalog/${cat}/` : '/catalog/') },
        ],
      },
    }),
  );
}

export async function productPage(env, s, slug) {
  const p = await getProduct(env, slug);
  if (!p) return null;
  const all = await listProducts(env, { category: p.category });
  const related = all.filter((x) => x.slug !== p.slug && x.available).slice(0, 8);
  const off = discount(p);
  const url = `${ORIGIN}/products/${p.slug}/`;
  const waText = `გამარჯობა! მინდა შევუკვეთო „${p.name}“ (${gel(p.price)}). ${url}`;
  const imgs = p.images.length ? p.images : ['/logo-square.jpg'];
  const gallery = imgs.map((src, i) => `<img src="${esc(src)}" alt="${esc(p.name)}${imgs.length > 1 ? ` — ფოტო ${i + 1}` : ''}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} width="800" height="1000">`).join('');
  const dots = imgs.length > 1 ? `<div class="dots" aria-hidden="true">${imgs.map((_, i) => `<span${i ? '' : ' class="on"'}></span>`).join('')}</div>` : '';
  const body = `
<div class="wrap">
  <nav class="crumbs" aria-label="ნავიგაცია"><a href="/">მთავარი</a> / <a href="/catalog/${esc(p.category)}/">${esc(CATEGORIES[p.category] || 'კატალოგი')}</a> / <span>${esc(p.name)}</span></nav>
  <div class="pdp">
    <div class="pdp-media">
      <div class="gallery" data-gallery>${gallery}</div>${dots}
      ${!p.available ? '<span class="badge badge-out">ამოწურულია</span>' : off ? `<span class="badge">-${off}%</span>` : ''}
    </div>
    <div class="pdp-info">
      <div class="pdp-head">
        <h1>${esc(p.name)}</h1>
        <div class="pdp-icons">
          <button class="icon-btn fav-btn" type="button" data-fav="${esc(p.slug)}" aria-label="რჩეულებში დამატება" aria-pressed="false">${icon.heart}</button>
          <button class="icon-btn" type="button" data-share data-title="${esc(p.name)}" aria-label="გაზიარება">${icon.share}</button>
        </div>
      </div>
      <p class="pdp-price"><b>${gel(p.price)}</b>${p.old_price && p.old_price > p.price ? ` <s>${gel(p.old_price)}</s> <span class="save">-${off}%</span>` : ''}</p>
      ${p.description ? `<p class="pdp-desc">${esc(p.description)}</p>` : ''}
      ${p.available
        ? `<div class="qty-row"><span>რაოდენობა</span><div class="qty" role="group" aria-label="რაოდენობა"><button type="button" data-qty="-1" aria-label="შემცირება">${icon.minus}</button><output data-qty-val>1</output><button type="button" data-qty="1" aria-label="გაზრდა">${icon.plus}</button></div></div>
      <div class="pdp-actions">
        <button class="btn btn-primary btn-lg" type="button" data-add="${esc(p.slug)}" data-name="${esc(p.name)}" data-price="${p.price}" data-img="${esc(img(p))}" data-with-qty>${icon.bag} კალათაში დამატება</button>
        <a class="btn btn-ghost btn-lg" href="${esc(waHref(s, waText))}" rel="noopener">${icon.wa} შეკვეთა WhatsApp-ით</a>
      </div>`
        : `<div class="soldout"><p>ეს თაიგული ახლა ამოწურულია. მოგვწერე და მსგავსს შეგიკრავთ.</p><a class="btn btn-primary btn-lg" href="${esc(waHref(s, `გამარჯობა! მაინტერესებს „${p.name}“-ის მსგავსი თაიგული. ${url}`))}" rel="noopener">${icon.wa} მოგვწერე WhatsApp-ზე</a></div>`}
      <ul class="pdp-facts">
        <li>${icon.truck}<span>მიტანა თბილისში — ${gel(s.delivery_fee)}${s.delivery_note ? `. ${esc(s.delivery_note)}` : ''}</span></li>
        <li>${icon.clock}<span>${esc(s.hours)}</span></li>
        <li>${icon.pin}<span>გატანა მაღაზიიდან: ${esc(s.address)}</span></li>
      </ul>
      ${p.body ? `<div class="prose">${markdown(p.body)}</div>` : ''}
    </div>
  </div>
  ${related.length ? `<section class="related" aria-labelledby="rel-h"><h2 id="rel-h">შეიძლება მოგეწონოს</h2><div class="grid grid-scroll">${related.map((x) => card(x)).join('')}</div></section>` : ''}
</div>`;
  return html(
    layout(s, {
      title: p.name,
      path: `/products/${p.slug}/`,
      description: plain(`${p.name} — ${gel(p.price)}. ${p.description || ''} მიტანა თბილისში.`),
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
          category: CATEGORIES[p.category],
          brand: { '@type': 'Brand', name: s.name },
          offers: {
            '@type': 'Offer',
            url,
            priceCurrency: 'GEL',
            price: p.price,
            availability: p.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            seller: { '@type': 'Organization', name: s.name },
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'მთავარი', item: ORIGIN + '/' },
            { '@type': 'ListItem', position: 2, name: CATEGORIES[p.category] || 'კატალოგი', item: `${ORIGIN}/catalog/${p.category}/` },
            { '@type': 'ListItem', position: 3, name: p.name, item: url },
          ],
        },
      ],
    }),
  );
}

export function cartPage(s) {
  const extras = (s.extras || [])
    .map((x, i) => `<label class="check"><input type="checkbox" name="extra" value="${i}"><span>${esc(x.name)} — ${gel(x.price)}</span></label>`)
    .join('');
  const body = `
<div class="wrap narrow">
  <a href="/" class="back">${icon.back} ყიდვების გაგრძელება</a>
  <h1>შეკვეთის გაფორმება</h1>
  <div data-cart-empty hidden class="empty-box">
    <p>კალათა ცარიელია.</p>
    <a href="/" class="btn btn-primary">კატალოგის ნახვა</a>
  </div>
  <div data-cart-full hidden>
    <ul class="cart-list" data-cart-list></ul>
    <form class="order" data-order novalidate>
      <fieldset>
        <legend>შენი მონაცემები</legend>
        <label class="field"><span>სახელი</span><input name="name" autocomplete="name"></label>
        <label class="field"><span>ტელეფონის ნომერი *</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="5XX XX XX XX" required></label>
      </fieldset>
      <fieldset>
        <legend>მიტანა თუ გატანა</legend>
        <div class="seg">
          <label><input type="radio" name="mode" value="delivery" checked><span>მიტანა — ${gel(s.delivery_fee)}</span></label>
          <label><input type="radio" name="mode" value="pickup"><span>მაღაზიიდან გატანა</span></label>
        </div>
        <label class="field" data-addr><span>მიტანის მისამართი *</span><textarea name="address" rows="2" autocomplete="street-address" required></textarea></label>
        <label class="field" data-recipient><span>მიმღების ტელეფონი (თუ სხვაა)</span><input name="recipient" type="tel" inputmode="tel"></label>
        <p class="muted small" data-pickup hidden>${icon.pin} ${esc(s.address)}</p>
        <div class="two">
          <label class="field"><span>თარიღი *</span><input name="date" type="date" required></label>
          <label class="field"><span>დრო *</span><select name="time" required data-slots><option value="">აირჩიე დრო</option></select></label>
        </div>
      </fieldset>
      ${extras ? `<fieldset><legend>დაამატე საჩუქარი</legend><div class="checks">${extras}</div></fieldset>` : ''}
      <fieldset>
        <legend>დამატებით</legend>
        <label class="field"><span>ბარათის ტექსტი (არასავალდებულო)</span><textarea name="card" rows="2"></textarea></label>
        <label class="field"><span>შენიშვნა (არასავალდებულო)</span><textarea name="note" rows="2"></textarea></label>
      </fieldset>
      <section class="summary" aria-labelledby="sum-h">
        <h2 id="sum-h">შენი შეკვეთა</h2>
        <div data-summary></div>
        <p class="error" data-error role="alert" hidden></p>
        <button class="btn btn-primary btn-lg btn-block" type="submit">${icon.wa} შეკვეთა WhatsApp-ით</button>
        <p class="muted small">შეკვეთა WhatsApp-ში მზა შეტყობინების სახით გაიხსნება. მარაგსა და გადახდას იქ დაგიდასტურებთ.</p>
        <button class="link-btn" type="button" data-clear>კალათის გასუფთავება</button>
      </section>
    </form>
  </div>
  <div data-cart-done hidden class="empty-box done">
    <h2>შეკვეთა WhatsApp-ში გაიხსნა</h2>
    <p>გაგზავნე შეტყობინება და მალე დაგიკავშირდებით. თუ WhatsApp არ გაიხსნა, დაგვირეკე: <a href="${esc(phoneHref(s))}">${esc(s.phone)}</a>.</p>
    <a href="#" class="btn btn-ghost" data-reopen rel="noopener">${icon.wa} WhatsApp-ის ხელახლა გახსნა</a>
    <button class="btn btn-primary" type="button" data-finish>კალათის გასუფთავება</button>
  </div>
</div>`;
  return html(layout(s, { title: 'კალათა და შეკვეთა', path: '/cart/', body, noindex: true, bodyClass: 'page-cart' }));
}

export function favoritesPage(s) {
  const body = `
<div class="wrap">
  <h1 class="page-h">რჩეულები</h1>
  <div class="grid" data-fav-grid></div>
  <div class="empty-box" data-fav-empty hidden>
    <p>რჩეულები ჯერ ცარიელია. გულის ნიშანზე შეხებით შეინახე თაიგულები, რომლებიც მოგეწონა.</p>
    <a href="/" class="btn btn-primary">კატალოგის ნახვა</a>
  </div>
</div>`;
  return html(layout(s, { title: 'რჩეულები', path: '/favorites/', body, noindex: true }));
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
  return html(layout(s, { title: 'ბლოგი', path: '/blog/', description: 'რჩევები ყვავილების მოვლასა და თაიგულის არჩევაზე.', body }));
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
  <div class="custom"><div><h2>მოგეწონა?</h2><p>ნახე ჩვენი თაიგულები.</p></div><a href="/" class="btn btn-primary">კატალოგი</a></div>
</article>`;
  return html(
    layout(s, {
      title: p.title,
      path: `/blog/${p.slug}/`,
      description: plain(p.excerpt || p.body),
      image: p.cover || undefined,
      body,
      jsonld: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, datePublished: p.date, image: p.cover ? ORIGIN + p.cover : undefined, author: { '@type': 'Organization', name: s.name } },
    }),
  );
}

export function aboutPage(s) {
  const body = `<div class="wrap narrow">
  <h1 class="page-h">ჩვენ შესახებ</h1>
  <div class="prose"><p>${esc(s.about || s.tagline)}</p></div>
  <div class="perks perks-col">
    <div class="perk">${icon.heart}<div><b>ხელით შეკრული</b><span>ყოველ თაიგულს ახალი ყვავილებისგან ვკრავთ.</span></div></div>
    <div class="perk">${icon.truck}<div><b>მიტანა თბილისში</b><span>${gel(s.delivery_fee)}, ${esc(s.hours)}.</span></div></div>
    <div class="perk">${icon.pin}<div><b>მაღაზია</b><span>${esc(s.address)}</span></div></div>
  </div>
  <a href="/" class="btn btn-primary">კატალოგის ნახვა</a>
</div>`;
  return html(layout(s, { title: 'ჩვენ შესახებ', path: '/about/', description: plain(s.about || s.tagline), body, jsonld: business(s) }));
}

export function contactPage(s) {
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`;
  const body = `<div class="wrap narrow">
  <h1 class="page-h">კონტაქტი</h1>
  <div class="contact-list">
    <a class="contact" href="${esc(waHref(s, 'გამარჯობა!'))}" rel="noopener">${icon.wa}<div><b>WhatsApp</b><span>ყველაზე სწრაფი გზა შეკვეთისთვის</span></div></a>
    <a class="contact" href="${esc(phoneHref(s))}">${icon.clock}<div><b>${esc(s.phone)}</b><span>${esc(s.hours)}</span></div></a>
    <a class="contact" href="${esc(igHref(s))}" rel="noopener">${icon.heart}<div><b>Instagram</b><span>@${esc(s.instagram)}</span></div></a>
    <a class="contact" href="${esc(map)}" rel="noopener">${icon.pin}<div><b>მისამართი</b><span>${esc(s.address)}</span></div></a>
    ${s.email ? `<a class="contact" href="mailto:${esc(s.email)}">${icon.share}<div><b>ელფოსტა</b><span>${esc(s.email)}</span></div></a>` : ''}
  </div>
</div>`;
  return html(layout(s, { title: 'კონტაქტი', path: '/contact/', description: `${s.address}. ${s.phone}. ${s.hours}.`, body, jsonld: business(s) }));
}

export function notFoundPage(s) {
  const body = `<div class="wrap narrow empty-box"><h1>გვერდი ვერ მოიძებნა</h1><p>შეიძლება ბმული შეიცვალა ან თაიგული აღარ არის კატალოგში.</p><a href="/" class="btn btn-primary">კატალოგის ნახვა</a></div>`;
  return html(layout(s, { title: 'გვერდი ვერ მოიძებნა', path: '/404', body, noindex: true }), { status: 404 });
}

export async function sitemap(env) {
  const [products, posts] = await Promise.all([listProducts(env), listPosts(env)]);
  const urls = ['/', '/blog/', '/about/', '/contact/', ...Object.keys(CATEGORIES).map((c) => `/catalog/${c}/`), ...products.map((p) => `/products/${p.slug}/`), ...posts.map((p) => `/blog/${p.slug}/`)];
  const lastmod = Object.fromEntries(products.map((p) => [`/products/${p.slug}/`, String(p.updated_at || '').slice(0, 10)]));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${ORIGIN}${u}</loc>${lastmod[u] ? `<lastmod>${lastmod[u]}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>`;
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}

export async function productsJson(env) {
  const products = await listProducts(env);
  const data = products.map((p) => ({ slug: p.slug, name: p.name, price: p.price, old_price: p.old_price, img: img(p), available: p.available, category: p.category, created_at: p.created_at }));
  return new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' } });
}
