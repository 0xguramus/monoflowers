# monoflowers.ge

ყვავილების მაღაზიის საიტი და მართვის პანელი. Cloudflare Pages (პროექტი `monoflowers-cf`), "advanced mode": ერთი worker (`src/worker.js` → `dist/_worker.js`) და სტატიკური ფაილები (`public/`).

## სტრუქტურა
- `src/worker.js` — მარშრუტები, `/img/*` ფოტოები R2-დან.
- `src/pages.js`, `src/lib/*` — საჯარო გვერდები (კატალოგი, პროდუქტი, კალათა, რჩეულები, ბლოგი, ჩვენ შესახებ, კონტაქტი, sitemap).
- `src/lib/copy.js` — გრძელი ტექსტები სამ ენაზე (მთავარი, კითხვები, მიტანა, კატეგორიები). `{fee}`, `{hours}`, `{address}`, `{phone}` ადმინის პარამეტრებიდან ივსება.
- `src/lib/trust.js` — „ნდობის“ ტექსტები (გადახდა, ფოტო, დაზიანება, გაუქმება, ფლორისტი, შეფასებები). ივსება ადმინში; ცარიელი მხოლოდ სატესტო საიტზე ჩანს, ჩარჩოთი.
- `src/lib/slots.js` — მიტანის დროის შუალედები.
- `src/admin.js` — `/admin/` პანელი და `/admin/api/*` (პროდუქცია, ბლოგი, პარამეტრები, ფოტოს ატვირთვა, ფოტოების საცავი).
- `src/lib/options.js` — პროდუქტის ვარიანტები (რაოდენობა ან ზომა, თავისი ფასით), სვეტი `products.options`.
- `public/assets/` — CSS და ბრაუზერის JS (`site.js`, `admin.js`, `photos.js`).

## Cloudflare bindings
- `DB` — D1 `monoflowers` (ცხრილები: products, posts, settings, photo_inbox, orders, users და ანგარიშის ცხრილები; სქემა: `migrations/`)
- `IMAGES` — R2 `monoflowers-images` (`products/…` საჯაროა `/img/products/…`-ით, `inbox/…` მხოლოდ ადმინისთვის)
- `ADMIN_KV` — KV, შესვლის მცდელობების ლიმიტი
- საიდუმლოები: `ADMIN_PASSWORD`, `SESSION_SECRET`
- არასავალდებულო: `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` (Google-ით შესვლა), `CF_ACCOUNT_ID` + `CF_EMAIL_TOKEN` ან `RESEND_API_KEY` (წერილები), `CRON_SECRET` (`POST /api/cron/reminders`, დღეში ერთხელ)

`/ml/*` (TinyCLIP მოდელი ყვავილის შესამოწმებლად ფოტოების საცავში) Cloudflare-ზე უკვე ატვირთული ფაილებია და ყოველ deploy-ს ჰეშით ემატება; რეპოში არ ინახება.

## ლოკალურად
```
npm install
cp .dev.vars.example .dev.vars
npm run dev
```

## ტესტი და გაშვება
- სატესტო საიტი: `monoflowers-b` აწყობს ტოტს `rebuild-b`, ცოცხალ მონაცემებს კითხულობს, მაგრამ არაფერს წერს (`READ_ONLY=1`). `/test/` აჩვენებს ჩასანაცვლებელი ტექსტების სიას და გვერდს 360 და 390 px სიგანეზე.
- `main`-ში ატვირთვა მაშინვე აახლებს monoflowers.ge-ს. უკან დაბრუნება: Cloudflare Pages, `monoflowers-cf`, Deployments, წინა ვერსიაზე „Rollback“.
- CSS-ის ან JS-ის შეცვლისას გაზარდე `ASSET_V` (`src/lib/layout.js`).
- `migrations/0002` უკვე გაშვებულია, მეორედ არ გაუშვა.
