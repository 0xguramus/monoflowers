# monoflowers.ge

ყვავილების მაღაზიის საიტი და მართვის პანელი. Cloudflare Pages (პროექტი `monoflowers-cf`), "advanced mode": ერთი worker (`src/worker.js` → `dist/_worker.js`) და სტატიკური ფაილები (`public/`).

## სტრუქტურა
- `src/worker.js` — მარშრუტები, `/img/*` ფოტოები R2-დან.
- `src/pages.js`, `src/lib/*` — საჯარო გვერდები (კატალოგი, პროდუქტი, კალათა, რჩეულები, ბლოგი, ჩვენ შესახებ, კონტაქტი, sitemap).
- `src/admin.js` — `/admin/` პანელი და `/admin/api/*` (პროდუქცია, ბლოგი, პარამეტრები, ფოტოს ატვირთვა, ფოტოების საცავი).
- `public/assets/` — CSS და ბრაუზერის JS (`site.js`, `admin.js`, `photos.js`).

## Cloudflare bindings
- `DB` — D1 `monoflowers` (ცხრილები: products, posts, settings, photo_inbox)
- `IMAGES` — R2 `monoflowers-images` (`products/…` საჯაროა `/img/products/…`-ით, `inbox/…` მხოლოდ ადმინისთვის)
- `ADMIN_KV` — KV, შესვლის მცდელობების ლიმიტი
- საიდუმლოები: `ADMIN_PASSWORD`, `SESSION_SECRET`

`/ml/*` (TinyCLIP მოდელი ყვავილის შესამოწმებლად ფოტოების საცავში) Cloudflare-ზე უკვე ატვირთული ფაილებია და ყოველ deploy-ს ჰეშით ემატება; რეპოში არ ინახება.

## ლოკალურად
```
npm install
cp .dev.vars.example .dev.vars
npm run dev
```
