import { $, $$, esc, api, msg, CATS, uploadImage, makeThumb, topBar, bindLogout, requireLogin } from './admin-common.js?v=3';

const app = $('#app');
let products = [];
let posts = [];
let dirty = false;

window.addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
window.addEventListener('hashchange', () => {
  if (dirty && !confirm('შეუნახავი ცვლილებები დაიკარგება. გავაგრძელო?')) return;
  dirty = false;
  route();
});
bindLogout();

function view(active, inner) {
  app.innerHTML = topBar(active) + `<main>${inner}</main>`;
}

async function route() {
  const h = location.hash || '#orders';
  let m;
  clearInterval(poll);
  try {
    if (h === '#orders') return await listOrders();
    if ((m = h.match(/^#order\/(\d+)$/))) return await editOrder(m[1]);
    if (h === '#products') return listProducts();
    if (h === '#new') return editProduct(null);
    if ((m = h.match(/^#product\/([\w-]+)$/))) return editProduct(m[1]);
    if (h === '#posts') return listPosts();
    if (h === '#new-post') return editPost(null);
    if ((m = h.match(/^#post\/([\w-]+)$/))) return editPost(m[1]);
    if (h === '#settings') return editSettings();
    location.hash = '#products';
  } catch (e) {
    if (e.status === 401) return location.reload();
    msg(e.message, true);
  }
}

// ---------- orders ----------
let poll;
const STATUS = { new: 'ახალი', confirmed: 'დადასტურებულია', making: 'იკვრება', sent: 'გზაშია', done: 'დასრულებულია', cancelled: 'გაუქმებულია' };
const statusName = (o, s = o.status) => (s === 'sent' && o.mode === 'pickup' ? 'მზადაა გასატანად' : STATUS[s]);
const NEXT = { new: 'confirmed', confirmed: 'making', making: 'sent', sent: 'done' };
const FILTERS = [['open', 'მიმდინარე'], ['new', 'ახალი'], ['today', 'დღევანდელი'], ['done', 'დასრულებული'], ['all', 'ყველა']];
const dmy = (d) => d.split('-').reverse().join('.');
const waNumber = (p) => { const d = String(p || '').replace(/\D/g, ''); return d.length === 9 && d[0] === '5' ? '995' + d : d; };

async function listOrders() {
  let f = sessionStorage.getItem('adm_of') || 'open';
  view('orders', `<div data-orders><p class="loading">იტვირთება…</p></div>`);
  const draw = async () => {
    const { orders, sum } = await api('orders?f=' + f);
    const box = $('[data-orders]');
    if (!box) return;
    document.title = (sum.fresh ? `(${sum.fresh}) ` : '') + 'შეკვეთები · monoflowers';
    box.innerHTML = `<h1>შეკვეთები</h1>
      <p class="muted">დღეს: <b>${sum.today || 0}</b> შეკვეთა, ${sum.today_sum || 0} ₾ · ახალი: <b>${sum.fresh || 0}</b></p>
      <div class="chips" role="group" aria-label="ფილტრი">${FILTERS.map(([k, t]) => `<button type="button" class="chip${k === f ? ' on' : ''}" data-of="${k}" aria-pressed="${k === f}">${t}</button>`).join('')}</div>
      <div class="list">${orders.map((o) => `<a class="item order-row" href="#order/${o.id}">
        <div class="grow"><b>№${o.no} · ${esc(o.name || o.phone || 'უსახელო')}</b>
        <small>${dmy(o.date)}, ${esc(o.time)} · ${o.mode === 'pickup' ? 'გატანა' : 'მიტანა'}</small>
        <small>${o.items.map((i) => `${esc(i.name)} × ${i.qty}`).join(', ')}</small></div>
        <div class="order-end"><span class="pill st-${o.status}">${statusName(o)}</span><b>${o.total} ₾</b></div></a>`).join('') || '<p class="muted">აქ შეკვეთა ჯერ არ არის.</p>'}</div>`;
  };
  await draw();
  $('[data-orders]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-of]');
    if (!b) return;
    f = b.dataset.of;
    sessionStorage.setItem('adm_of', f);
    draw().catch((x) => msg(x.message, true));
  });
  poll = setInterval(() => { if (!document.hidden) draw().catch(() => {}); }, 30000);
}

async function editOrder(id) {
  view('orders', '<p class="loading">იტვირთება…</p>');
  let o = await api('orders/' + id);
  const line = (k, v) => (v ? `<div class="o-line"><span class="muted">${k}</span><span>${v}</span></div>` : '');
  const draw = () => {
    const next = NEXT[o.status];
    view('orders', `<a href="#orders" class="small">‹ შეკვეთები</a>
    <div class="row" style="margin:8px 0 14px"><h1 class="grow" style="margin:0">შეკვეთა №${o.no}</h1><span class="pill st-${o.status}">${statusName(o)}</span></div>
    <div class="card"><h2>${dmy(o.date)}, ${esc(o.time)} · ${o.mode === 'pickup' ? 'მაღაზიიდან გატანა' : 'მიტანა'}</h2>
      ${line('მყიდველი', esc(o.name))}${line('ტელეფონი', o.phone && `<a href="tel:${esc(o.phone.replace(/[^\d+]/g, ''))}">${esc(o.phone)}</a>`)}
      ${line('მისამართი', o.address && `<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.address)}" target="_blank" rel="noopener">${esc(o.address)}</a>`)}
      ${line('მიმღების ტელეფონი', o.recipient && `<a href="tel:${esc(o.recipient.replace(/[^\d+]/g, ''))}">${esc(o.recipient)}</a>`)}
      ${line('ბარათის ტექსტი', esc(o.card))}${line('შენიშვნა', esc(o.note))}${line('ენა', o.lang === 'ka' ? '' : o.lang.toUpperCase())}
      ${o.phone ? `<a class="btn" href="https://wa.me/${waNumber(o.phone)}?text=${encodeURIComponent(`გამარჯობა! monoflowers, შეკვეთა №${o.no}.`)}" target="_blank" rel="noopener">WhatsApp-ზე მიწერა</a>` : ''}</div>
    <div class="card">${o.items.map((i) => `<div class="o-line"><span>${esc(i.name)} × ${i.qty}</span><span>${Math.round(i.price * i.qty * 100) / 100} ₾</span></div>`).join('')}
      ${o.extras.map((x) => `<div class="o-line"><span>${esc(x.name)}</span><span>${x.price} ₾</span></div>`).join('')}
      ${o.fee ? `<div class="o-line"><span>მიტანა</span><span>${o.fee} ₾</span></div>` : ''}<div class="o-line o-total"><b>სულ</b><b>${o.total} ₾</b></div></div>
    <div class="card"><h2>სტატუსი</h2>${next ? `<button class="btn btn-p" style="width:100%;margin-bottom:10px" type="button" data-st="${next}">შემდეგი: ${statusName(o, next)}</button>` : ''}
      <label class="f"><span>სხვა სტატუსი</span><select data-st-any>${Object.keys(STATUS).map((k) => `<option value="${k}"${k === o.status ? ' selected' : ''}>${statusName(o, k)}</option>`).join('')}</select></label>
      <p class="small muted">${o.history.map((h) => `${statusName(o, h.s)}: ${new Date(h.t).toLocaleString('ka-GE', { timeZone: 'Asia/Tbilisi', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}`).join('<br>')}</p></div>
    <div class="card"><label class="f"><span>შიდა ჩანაწერი <span class="muted">(მყიდველი ვერ ხედავს)</span></span><textarea rows="2" data-an>${esc(o.admin_note)}</textarea></label><button type="button" class="btn" data-an-save>შენახვა</button></div>`);
    const set = async (body, ok) => { try { o = await api('orders/' + id, { method: 'PATCH', body }); dirty = false; draw(); msg(ok); } catch (x) { msg(x.message, true); } };
    $('[data-st]')?.addEventListener('click', (e) => set({ status: e.target.dataset.st }, 'სტატუსი შეიცვალა'));
    $('[data-st-any]').addEventListener('change', (e) => {
      if (e.target.value === 'cancelled' && !confirm('გავაუქმო შეკვეთა?')) { e.target.value = o.status; return; }
      set({ status: e.target.value }, 'სტატუსი შეიცვალა');
    });
    $('[data-an]').addEventListener('input', () => (dirty = true));
    $('[data-an-save]').addEventListener('click', () => set({ admin_note: $('[data-an]').value }, 'შენახულია'));
  };
  draw();
}

// ---------- products ----------
// Photos uploaded before light copies existed: make the copies here, in the browser, when the shop asks for it.
async function offerThumbs() {
  const { missing } = await api('thumbs').catch(() => ({ missing: [] }));
  const box = $('[data-thumbs]');
  if (!box || !missing.length) return;
  box.hidden = false;
  box.innerHTML = `<div class="row"><p class="grow" style="margin:0"><b>${missing.length} ფოტო მძიმეა.</b> მსუბუქი ასლებით საიტი ტელეფონზე უფრო სწრაფად გაიხსნება. ორიგინალი უცვლელი რჩება.</p><button type="button" class="btn btn-p">ასლების გაკეთება</button></div>`;
  const b = $('button', box);
  b.addEventListener('click', async () => {
    b.disabled = true;
    let ok = 0;
    for (const [i, path] of missing.entries()) {
      b.textContent = `${i + 1} / ${missing.length}`;
      try { await makeThumb(path); ok++; } catch {}
    }
    box.hidden = true;
    msg(`მზადაა: ${ok} / ${missing.length}`, ok < missing.length);
  });
}

async function listProducts() {
  view('products', '<p class="loading">იტვირთება…</p>');
  products = await api('products');
  const st = JSON.parse(sessionStorage.getItem('adm_pf') || '{}');
  view(
    'products',
    `<div class="row" style="margin-bottom:12px"><h1 class="grow" style="margin:0">პროდუქცია <span class="muted small">${products.length}</span></h1><a class="btn btn-p" href="#new">+ ახალი</a></div>
    <div class="toolbar">
      <input type="search" placeholder="ძებნა" data-q value="${esc(st.q || '')}" aria-label="ძებნა">
      <select data-cat aria-label="კატეგორია"><option value="">ყველა კატეგორია</option>${Object.entries(CATS).map(([k, v]) => `<option value="${k}"${st.cat === k ? ' selected' : ''}>${v}</option>`).join('')}</select>
      <select data-av aria-label="მარაგი"><option value="">ყველა</option><option value="1"${st.av === '1' ? ' selected' : ''}>მარაგშია</option><option value="0"${st.av === '0' ? ' selected' : ''}>ამოწურულია</option></select>
    </div>
    <div class="card" data-thumbs hidden></div>
    <div class="list" data-list></div>`,
  );
  offerThumbs();
  const draw = () => {
    const q = $('[data-q]').value.trim().toLowerCase();
    const cat = $('[data-cat]').value;
    const av = $('[data-av]').value;
    sessionStorage.setItem('adm_pf', JSON.stringify({ q, cat, av }));
    const list = products.filter((p) => (!q || p.name.toLowerCase().includes(q) || p.slug.includes(q)) && (!cat || p.category === cat) && (av === '' || String(+p.available) === av));
    $('[data-list]').innerHTML =
      list
        .map(
          (p) => `<div class="item" data-open="${esc(p.slug)}" role="button" tabindex="0">
        ${p.images[0] ? `<img src="${esc(p.images[0])}" alt="" loading="lazy">` : '<span class="ph"></span>'}
        <div class="grow"><b>${esc(p.name)}</b><small>${p.options ? `${range(p.options)} · ${p.options.items.length} ვარიანტი` : `${p.price} ₾${p.old_price ? ` <s>${p.old_price} ₾</s>` : ''}`} · ${esc(CATS[p.category] || p.category)}${p.featured ? ' · რჩეული' : ''}</small></div>
        <label class="check switch" title="მარაგშია" data-stop><input type="checkbox" data-avail="${esc(p.slug)}" ${p.available ? 'checked' : ''}><span class="small">მარაგში</span></label>
      </div>`,
        )
        .join('') || '<p class="muted">ვერაფერი მოიძებნა.</p>';
  };
  $('[data-q]').addEventListener('input', draw);
  $('[data-cat]').addEventListener('change', draw);
  $('[data-av]').addEventListener('change', draw);
  $('[data-list]').addEventListener('click', (e) => {
    if (e.target.closest('[data-stop]')) return;
    const it = e.target.closest('[data-open]');
    if (it) location.hash = '#product/' + it.dataset.open;
  });
  $('[data-list]').addEventListener('keydown', (e) => {
    const it = e.target.closest('[data-open]');
    if (it && (e.key === 'Enter' || e.key === ' ') && e.target === it) { e.preventDefault(); location.hash = '#product/' + it.dataset.open; }
  });
  $('[data-list]').addEventListener('change', async (e) => {
    const cb = e.target.closest('[data-avail]');
    if (!cb) return;
    try {
      const p = await api('products/' + cb.dataset.avail, { method: 'PATCH', body: { available: cb.checked } });
      Object.assign(products.find((x) => x.slug === p.slug), p);
      msg(cb.checked ? 'მარაგშია' : 'ამოწურულად მოინიშნა');
    } catch (x) { cb.checked = !cb.checked; msg(x.message, true); }
  });
  draw();
}

const range = (o) => {
  const all = o.items.map((x) => x.price);
  const [a, b] = [Math.min(...all), Math.max(...all)];
  return a === b ? `${a} ₾` : `${a}–${b} ₾`;
};

// Quantity or size options of a product. Rows of both kinds are kept while the form is open, so switching back loses nothing.
const KINDS = { '': 'არ აქვს', count: 'რაოდენობა', size: 'ზომა' };
const SIZE_NAMES = ['S', 'M', 'L', 'XL', 'XXL'];
function optionsEditor(options, onKind) {
  const box = document.createElement('div');
  let kind = options?.kind || '';
  const rows = { count: [], size: [] };
  const load = (o) => { if (o) rows[o.kind] = o.items.map((x) => ({ ...x })); };
  load(options);
  const blank = () => ({ label: kind === 'size' ? SIZE_NAMES.find((s) => !rows.size.some((x) => x.label.toUpperCase() === s)) || '' : '', price: '', old_price: '' });
  const field = (i, k, label, attrs) => `<label class="f"><span>${label}</span><input data-o="${i}" data-k="${k}" value="${esc(rows[kind][i][k] ?? '')}" ${attrs}></label>`;
  const money = 'type="number" step="0.01" min="0" inputmode="decimal"';
  const draw = () => {
    const list = rows[kind] || [];
    box.innerHTML = `<div class="chips" role="group" aria-label="ვარიანტები">${Object.entries(KINDS).map(([k, t]) => `<button type="button" class="chip${k === kind ? ' on' : ''}" data-kind="${k}" aria-pressed="${k === kind}">${t}</button>`).join('')}</div>
      ${kind ? '' : '<p class="small muted" style="margin:0">თუ თაიგულს რამდენიმე რაოდენობა ან ზომა აქვს, აირჩიე აქ და თითოეულს თავისი ფასი მიუთითე.</p>'}
      ${list.map((x, i) => `<div class="sub opt">
        ${field(i, 'label', kind === 'count' ? 'რამდენი' : 'ზომა', kind === 'count' ? 'type="number" step="1" min="1" max="9999" inputmode="numeric"' : 'maxlength="16"')}
        ${field(i, 'price', 'ფასი, ₾', money)}${field(i, 'old_price', 'ძველი, ₾', money)}
        <div class="row"><button type="button" class="btn btn-s" data-om="${i}" data-d="-1" aria-label="ზემოთ" ${i ? '' : 'disabled'}>↑</button><button type="button" class="btn btn-s" data-om="${i}" data-d="1" aria-label="ქვემოთ" ${i < list.length - 1 ? '' : 'disabled'}>↓</button><span class="grow"></span><button type="button" class="btn btn-s btn-d" data-or="${i}">წაშლა</button></div>
      </div>`).join('')}
      ${kind && list.length < 12 ? '<button type="button" class="btn btn-s" style="min-height:44px" data-oa>+ ვარიანტი</button>' : ''}
      ${kind ? '<p class="small muted" style="margin:10px 0 0">მყიდველი ვარიანტებს ამ რიგით დაინახავს. კატალოგში ყველაზე დაბალი ფასი გამოჩნდება.</p>' : ''}`;
    onKind(kind);
  };
  box.addEventListener('input', (e) => { const d = e.target.dataset; if (d.o) rows[kind][+d.o][d.k] = e.target.value; });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    const list = rows[kind];
    if (d.kind !== undefined) {
      if (d.kind === kind) return;
      kind = d.kind;
      if (kind && !rows[kind].length) for (let i = 0; i < 3; i++) rows[kind].push(blank());
    } else if (d.om) { const i = +d.om, j = i + +d.d; [list[i], list[j]] = [list[j], list[i]]; }
    else if (d.or) list.splice(+d.or, 1);
    else if ('oa' in d) list.push(blank());
    dirty = true;
    draw();
    if ('oa' in d) $(`[data-o="${list.length - 1}"][data-k="${list.at(-1).label ? 'price' : 'label'}"]`, box).focus();
  });
  draw();
  return { box, value: () => (kind ? { kind, items: rows[kind] } : null), saved: (o) => { load(o); draw(); } };
}

function imagesEditor(images, name) {
  const box = document.createElement('div');
  const draw = () => {
    box.innerHTML = `<div class="imgs">${images
      .map(
        (src, i) => `<figure><img src="${esc(src)}" alt=""><div class="ctl">
        <button type="button" data-mv="${i}" data-d="-1" aria-label="მარცხნივ" ${i ? '' : 'disabled'}>‹</button>
        <button type="button" data-rm="${i}" aria-label="წაშლა">✕</button>
        <button type="button" data-mv="${i}" data-d="1" aria-label="მარჯვნივ" ${i < images.length - 1 ? '' : 'disabled'}>›</button></div></figure>`,
      )
      .join('')}${images.length < 8 ? '<label class="add"><input type="file" accept="image/*" multiple hidden data-up>+ ფოტოს დამატება</label>' : ''}</div>
      <p class="small muted">პირველი ფოტო მთავარია. მაქსიმუმ 8.</p>`;
  };
  box.addEventListener('click', (e) => {
    const mv = e.target.closest('[data-mv]');
    if (mv) { const i = +mv.dataset.mv, j = i + +mv.dataset.d; [images[i], images[j]] = [images[j], images[i]]; dirty = true; draw(); }
    const rm = e.target.closest('[data-rm]');
    if (rm) { images.splice(+rm.dataset.rm, 1); dirty = true; draw(); }
  });
  box.addEventListener('change', async (e) => {
    if (!e.target.matches('[data-up]')) return;
    const files = [...e.target.files].slice(0, 8 - images.length);
    msg('ფოტო იტვირთება…');
    for (const f of files) {
      try { images.push(await uploadImage(f, name())); dirty = true; draw(); } catch (x) { msg(x.message, true); }
    }
    msg('ფოტო დაემატა');
  });
  draw();
  return box;
}

async function editProduct(slug) {
  if (!products.length) products = await api('products');
  const p = slug ? products.find((x) => x.slug === slug) : { name: '', price: '', old_price: '', category: 'roses', available: true, featured: false, description: '', body: '', images: [], sort_order: '' };
  if (!p) { msg('პროდუქტი ვერ მოიძებნა', true); location.hash = '#products'; return; }
  const images = [...p.images];
  view(
    'products',
    `<a href="#products" class="small">‹ პროდუქცია</a>
    <h1 style="margin-top:8px">${slug ? esc(p.name) : 'ახალი პროდუქტი'}</h1>
    <form data-form>
      <div class="card">
        <label class="f"><span>სახელი</span><input name="name" required value="${esc(p.name)}"></label>
        <div class="two" data-one-price>
          <label class="f"><span>ფასი, ₾</span><input name="price" type="number" step="0.01" min="0" inputmode="decimal" required value="${esc(p.price)}"></label>
          <label class="f"><span>ძველი ფასი, ₾ <span class="muted">(ფასდაკლებისთვის)</span></span><input name="old_price" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(p.old_price ?? '')}"></label>
        </div>
        <div class="two">
          <label class="f"><span>კატეგორია</span><select name="category">${Object.entries(CATS).map(([k, v]) => `<option value="${k}"${p.category === k ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
          <label class="f"><span>რიგითობა <span class="muted">(ნაკლები = წინ)</span></span><input name="sort_order" type="number" inputmode="numeric" value="${esc(p.sort_order ?? '')}"></label>
        </div>
        <div class="row">
          <label class="check"><input type="checkbox" name="available" ${p.available ? 'checked' : ''}> მარაგშია</label>
          <label class="check"><input type="checkbox" name="featured" ${p.featured ? 'checked' : ''}> რჩეული</label>
        </div>
      </div>
      <div class="card"><h2>რაოდენობა ან ზომა</h2><div data-opts></div></div>
      <div class="card"><h2>ფოტოები</h2><div data-imgs></div></div>
      <div class="card">
        <label class="f"><span>მოკლე აღწერა</span><textarea name="description" rows="2">${esc(p.description)}</textarea></label>
        <label class="f"><span>დეტალური ტექსტი <span class="muted">(არასავალდებულო, ## სათაურებისთვის)</span></span><textarea name="body" rows="6">${esc(p.body)}</textarea></label>
      </div>
      ${slug ? `<p><a href="/products/${esc(slug)}/" target="_blank" rel="noopener">საიტზე ნახვა ↗</a></p><button type="button" class="btn btn-d" data-del>პროდუქტის წაშლა</button>` : ''}
      <div class="sticky-save"><div class="row"><a href="#products" class="btn">გაუქმება</a><span class="grow"></span><button class="btn btn-p" data-save>შენახვა</button></div></div>
    </form>`,
  );
  const form = $('[data-form]');
  $('[data-imgs]').appendChild(imagesEditor(images, () => form.name.value || slug || 'photo'));
  // with options every price is set there, so the single price is hidden (and not required)
  const options = optionsEditor(p.options, (kind) => {
    $('[data-one-price]').hidden = !!kind;
    form.elements.price.required = !kind;
  });
  $('[data-opts]').appendChild(options.box);
  form.addEventListener('input', () => (dirty = true));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = form.elements;
    const body = { options: options.value(), name: f.name.value, price: f.price.value, old_price: f.old_price.value, category: f.category.value, sort_order: f.sort_order.value, available: f.available.checked, featured: f.featured.checked, description: f.description.value, body: f.body.value, images };
    $('[data-save]').disabled = true;
    try {
      const saved = slug ? await api('products/' + slug, { method: 'PUT', body }) : await api('products', { method: 'POST', body });
      const i = products.findIndex((x) => x.slug === saved.slug);
      i >= 0 ? (products[i] = saved) : products.unshift(saved);
      dirty = false;
      options.saved(saved.options);
      if (saved.options) { f.price.value = saved.price; f.old_price.value = saved.old_price ?? ''; }
      msg('შენახულია');
      if (!slug) location.hash = '#product/' + saved.slug;
    } catch (x) { msg(x.message, true); }
    $('[data-save]').disabled = false;
  });
  $('[data-del]')?.addEventListener('click', async () => {
    if (!confirm(`წავშალო „${p.name}“? ამას ვეღარ დავაბრუნებთ.`)) return;
    try { await api('products/' + slug, { method: 'DELETE' }); products = products.filter((x) => x.slug !== slug); dirty = false; msg('წაიშალა'); location.hash = '#products'; } catch (x) { msg(x.message, true); }
  });
}

// ---------- posts ----------
async function listPosts() {
  view('posts', '<p class="loading">იტვირთება…</p>');
  posts = await api('posts');
  view(
    'posts',
    `<div class="row" style="margin-bottom:12px"><h1 class="grow" style="margin:0">ბლოგი</h1><a class="btn btn-p" href="#new-post">+ ახალი სტატია</a></div>
    <div class="list">${posts
      .map(
        (p) => `<a class="item" href="#post/${esc(p.slug)}" style="text-decoration:none;color:inherit">
      ${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy">` : '<span class="ph"></span>'}
      <div class="grow"><b>${esc(p.title)}</b><small>${esc(p.date)} ${p.draft ? '<span class="pill">დრაფტი</span>' : ''} ${p.example ? '<span class="pill">ნიმუში, საიტზე არ ჩანს</span>' : ''}</small></div></a>`,
      )
      .join('') || '<p class="muted">სტატიები ჯერ არ არის.</p>'}</div>`,
  );
}

async function editPost(slug) {
  if (!posts.length) posts = await api('posts');
  const p = slug ? posts.find((x) => x.slug === slug) : { title: '', date: new Date().toISOString().slice(0, 10), cover: '', excerpt: '', body: '', draft: 0 };
  if (!p) { location.hash = '#posts'; return; }
  let cover = p.cover || '';
  view(
    'posts',
    `<a href="#posts" class="small">‹ ბლოგი</a><h1 style="margin-top:8px">${slug ? 'სტატიის რედაქტირება' : 'ახალი სტატია'}</h1>
    <form data-form>
      <div class="card">
        <label class="f"><span>სათაური</span><input name="title" required value="${esc(p.title)}"></label>
        <div class="two"><label class="f"><span>თარიღი</span><input name="date" type="date" value="${esc(p.date)}"></label>
        <label class="check"><input type="checkbox" name="draft" ${p.draft ? 'checked' : ''}> დრაფტი (საიტზე არ ჩანს)</label></div>
        <div class="f"><span style="font-weight:600;color:var(--text)">ყდის ფოტო</span><div data-cover></div></div>
        <label class="f"><span>მოკლე აღწერა</span><textarea name="excerpt" rows="2">${esc(p.excerpt)}</textarea></label>
        <label class="f"><span>ტექსტი <span class="muted">(## სათაური, - სია, **მუქი**)</span></span><textarea name="body" rows="16">${esc(p.body)}</textarea></label>
      </div>
      ${slug ? `<p><a href="/blog/${esc(slug)}/" target="_blank" rel="noopener">საიტზე ნახვა ↗</a></p><button type="button" class="btn btn-d" data-del>სტატიის წაშლა</button>` : ''}
      <div class="sticky-save"><div class="row"><a href="#posts" class="btn">გაუქმება</a><span class="grow"></span><button class="btn btn-p" data-save>შენახვა</button></div></div>
    </form>`,
  );
  const form = $('[data-form]');
  const drawCover = () => {
    $('[data-cover]').innerHTML = `<div class="imgs" style="max-width:220px">${cover ? `<figure><img src="${esc(cover)}" alt=""><div class="ctl"><span></span><button type="button" data-rmc aria-label="წაშლა">✕</button><span></span></div></figure>` : '<label class="add"><input type="file" accept="image/*" hidden data-upc>+ ფოტო</label>'}</div>`;
  };
  drawCover();
  form.addEventListener('click', (e) => { if (e.target.closest('[data-rmc]')) { cover = ''; dirty = true; drawCover(); } });
  form.addEventListener('change', async (e) => {
    if (!e.target.matches('[data-upc]')) return;
    try { msg('ფოტო იტვირთება…'); cover = await uploadImage(e.target.files[0], 'blog'); dirty = true; drawCover(); msg('ფოტო დაემატა'); } catch (x) { msg(x.message, true); }
  });
  form.addEventListener('input', () => (dirty = true));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = form.elements;
    const body = { title: f.title.value, date: f.date.value, draft: f.draft.checked, cover, excerpt: f.excerpt.value, body: f.body.value };
    try {
      const saved = slug ? await api('posts/' + slug, { method: 'PUT', body }) : await api('posts', { method: 'POST', body });
      posts = await api('posts');
      dirty = false;
      msg('შენახულია');
      if (!slug) location.hash = '#post/' + saved.slug;
    } catch (x) { msg(x.message, true); }
  });
  $('[data-del]')?.addEventListener('click', async () => {
    if (!confirm('წავშალო სტატია? ამას ვეღარ დავაბრუნებთ.')) return;
    try { await api('posts/' + slug, { method: 'DELETE' }); dirty = false; posts = []; location.hash = '#posts'; } catch (x) { msg(x.message, true); }
  });
}

// ---------- settings ----------
async function editSettings() {
  view('settings', '<p class="loading">იტვირთება…</p>');
  const s = await api('settings');
  const extras = (s.extras || []).map((x) => ({ ...x }));
  const slides = (s.slides || []).map((x) => ({ ...x }));
  const help = s.trust_help;
  const trust = { rating: { score: '', count: '', url: '', ...s.trust?.rating }, reviews: (s.trust?.reviews || []).map((x) => ({ ...x })) };
  for (const k of ['payment', 'photo', 'fresh', 'refund', 'team']) trust[k] = { ka: '', en: '', ru: '', ...s.trust?.[k] };
  const fld = (k, label, type = 'text') => `<label class="f"><span>${label}</span><input name="${k}" type="${type}" value="${esc(s[k] ?? '')}"></label>`;
  view(
    'settings',
    `<h1>პარამეტრები</h1>
    <form data-form>
      <div class="card"><h2>მაღაზია</h2>
        ${fld('name', 'სახელი')}${fld('tagline', 'სლოგანი')}
        <div class="two">${fld('phone', 'ტელეფონი', 'tel')}${fld('whatsapp', 'WhatsApp ნომერი (მხოლოდ ციფრები, 995…)', 'tel')}</div>
        <div class="two">${fld('instagram', 'Instagram')}${fld('email', 'ელფოსტა', 'email')}</div>
        ${fld('address', 'მისამართი')}${fld('hours', 'სამუშაო საათები')}
        <label class="f"><span>ჩვენ შესახებ</span><textarea name="about" rows="4">${esc(s.about || '')}</textarea></label>
      </div>
      <div class="card"><h2>მიტანა</h2>
        <div class="two">${fld('delivery_fee', 'მიტანის ფასი, ₾', 'number')}${fld('delivery_note', 'მიტანის შენიშვნა')}</div>
      </div>
      <div class="card"><h2>საჩუქრები კალათაში</h2><div data-extras></div><button type="button" class="btn btn-s" data-add-extra>+ საჩუქარი</button></div>
      <div class="card"><h2>შეთავაზებები მთავარ გვერდზე</h2><div data-slides></div><button type="button" class="btn btn-s" data-add-slide>+ შეთავაზება</button></div>
      <div class="card"><h2>ნდობა</h2>
        <p class="muted">აქ ჩაწერე მხოლოდ ის, რასაც ნამდვილად ასრულებ. ცარიელი ველი საიტზე არ ჩანს. ინგლისური და რუსული ტექსტი ცალკე იწერება, თორემ იმ ენაზე არ გამოჩნდება.</p>
        ${['payment', 'photo', 'fresh', 'refund', 'team'].map((k) => `<details class="sub"${trust[k].ka ? '' : ' open'}><summary><b>${esc(help[k][0])}</b></summary><p class="muted">${esc(help[k][1])}</p>
          ${[['ka', 'ქართული'], ['en', 'English'], ['ru', 'Русский']].map(([l, n]) => `<label class="f"><span>${n}</span><textarea rows="2" maxlength="600" data-tr="${k}" data-l="${l}">${esc(trust[k][l])}</textarea></label>`).join('')}</details>`).join('')}
        <div class="sub"><b>${esc(help.rating[0])}</b><p class="muted">${esc(help.rating[1])}</p>
          <div class="two"><label class="f"><span>ქულა (5-დან)</span><input data-rt="score" inputmode="decimal" value="${esc(trust.rating.score)}"></label><label class="f"><span>შეფასებების რაოდენობა</span><input data-rt="count" inputmode="numeric" value="${esc(trust.rating.count)}"></label></div>
          <label class="f"><span>ბმული</span><input data-rt="url" type="url" placeholder="https://" value="${esc(trust.rating.url)}"></label></div>
        <div class="sub"><b>${esc(help.reviews[0])}</b><p class="muted">${esc(help.reviews[1])}</p><div data-reviews></div><button type="button" class="btn btn-s" data-add-review>+ შეფასება</button></div>
      </div>
      <div class="sticky-save"><div class="row"><span class="grow"></span><button class="btn btn-p" data-save>შენახვა</button></div></div>
    </form>`,
  );
  const form = $('[data-form]');
  const drawReviews = () => {
    $('[data-reviews]').innerHTML = trust.reviews
      .map((x, i) => `<div class="sub"><textarea class="input" rows="2" maxlength="400" data-rv="${i}" data-k="text" placeholder="ტექსტი" aria-label="შეფასების ტექსტი">${esc(x.text)}</textarea><div class="two" style="margin-top:6px"><input class="input" data-rv="${i}" data-k="name" value="${esc(x.name)}" placeholder="სახელი" aria-label="სახელი"><input class="input" data-rv="${i}" data-k="source" value="${esc(x.source)}" placeholder="სად დაწერა: Google, Instagram" aria-label="წყარო"></div><button type="button" class="btn btn-s btn-d" data-rmr="${i}" style="margin-top:6px">წაშლა</button></div>`)
      .join('');
  };
  drawReviews();
  const drawExtras = () => {
    $('[data-extras]').innerHTML = extras
      .map((x, i) => `<div class="row sub"><input class="input grow" data-ex="${i}" data-k="name" value="${esc(x.name)}" placeholder="დასახელება" aria-label="დასახელება"><input class="input" style="width:110px" type="number" data-ex="${i}" data-k="price" value="${esc(x.price)}" aria-label="ფასი"><button type="button" class="btn btn-s btn-d" data-rmx="${i}">წაშლა</button></div>`)
      .join('');
  };
  const drawSlides = () => {
    $('[data-slides]').innerHTML = slides
      .map(
        (x, i) => `<div class="sub">
        <div class="row" style="align-items:flex-start">
          <div style="width:90px" class="imgs">${x.image ? `<figure><img src="${esc(x.image)}" alt=""></figure>` : ''}<label class="add"><input type="file" accept="image/*" hidden data-sl-up="${i}">${x.image ? 'შეცვლა' : '+ ფოტო'}</label></div>
          <div class="grow">
            <input class="input" data-sl="${i}" data-k="title" value="${esc(x.title)}" placeholder="სათაური" aria-label="სათაური" style="margin-bottom:6px">
            <input class="input" data-sl="${i}" data-k="subtitle" value="${esc(x.subtitle)}" placeholder="ტექსტი" aria-label="ტექსტი" style="margin-bottom:6px">
            <input class="input" data-sl="${i}" data-k="note" value="${esc(x.note)}" placeholder="პატარა წარწერა ზემოთ" aria-label="წარწერა" style="margin-bottom:6px">
            <div class="two"><input class="input" data-sl="${i}" data-k="button_text" value="${esc(x.button_text)}" placeholder="ღილაკის ტექსტი" aria-label="ღილაკის ტექსტი"><input class="input" data-sl="${i}" data-k="button_link" value="${esc(x.button_link)}" placeholder="/catalog/roses/" aria-label="ბმული"></div>
          </div>
        </div>
        <div class="row" style="margin-top:8px"><button type="button" class="btn btn-s" data-slm="${i}" data-d="-1" ${i ? '' : 'disabled'}>↑</button><button type="button" class="btn btn-s" data-slm="${i}" data-d="1" ${i < slides.length - 1 ? '' : 'disabled'}>↓</button><span class="grow"></span><button type="button" class="btn btn-s btn-d" data-rms="${i}">წაშლა</button></div>
      </div>`,
      )
      .join('');
  };
  drawExtras();
  drawSlides();
  form.addEventListener('input', (e) => {
    dirty = true;
    const t = e.target;
    if (t.dataset.ex) extras[+t.dataset.ex][t.dataset.k] = t.value;
    if (t.dataset.sl) slides[+t.dataset.sl][t.dataset.k] = t.value;
    if (t.dataset.tr) trust[t.dataset.tr][t.dataset.l] = t.value;
    if (t.dataset.rt) trust.rating[t.dataset.rt] = t.value;
    if (t.dataset.rv) trust.reviews[+t.dataset.rv][t.dataset.k] = t.value;
  });
  form.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('[data-add-extra]')) { extras.push({ name: '', price: 0 }); drawExtras(); }
    if (t.closest('[data-rmx]')) { extras.splice(+t.closest('[data-rmx]').dataset.rmx, 1); dirty = true; drawExtras(); }
    if (t.closest('[data-add-review]')) { trust.reviews.push({ text: '', name: '', source: '' }); drawReviews(); }
    if (t.closest('[data-rmr]')) { trust.reviews.splice(+t.closest('[data-rmr]').dataset.rmr, 1); dirty = true; drawReviews(); }
    if (t.closest('[data-add-slide]')) { slides.push({ image: '', title: '', subtitle: '', note: '', button_text: 'ნახვა', button_link: '/' }); drawSlides(); }
    if (t.closest('[data-rms]')) { if (confirm('წავშალო შეთავაზება?')) { slides.splice(+t.closest('[data-rms]').dataset.rms, 1); dirty = true; drawSlides(); } }
    const mv = t.closest('[data-slm]');
    if (mv) { const i = +mv.dataset.slm, j = i + +mv.dataset.d; [slides[i], slides[j]] = [slides[j], slides[i]]; dirty = true; drawSlides(); }
  });
  form.addEventListener('change', async (e) => {
    const up = e.target.closest('[data-sl-up]');
    if (!up) return;
    try { msg('ფოტო იტვირთება…'); slides[+up.dataset.slUp].image = await uploadImage(up.files[0], 'slide'); dirty = true; drawSlides(); msg('ფოტო დაემატა'); } catch (x) { msg(x.message, true); }
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = form.elements;
    const r = trust.rating;
    if ((r.score || r.count || r.url) && !(Number(String(r.score).replace(',', '.')) > 0 && Number(r.count) > 0 && /^https:\/\//.test(r.url))) return msg('რეიტინგს სამივე ველი სჭირდება: ქულა, რაოდენობა და ბმული', true);
    const body = { ...s, extras, slides, trust };
    for (const k of ['name', 'tagline', 'phone', 'whatsapp', 'instagram', 'email', 'address', 'hours', 'about', 'delivery_fee', 'delivery_note']) body[k] = f[k].value;
    try { await api('settings', { method: 'PUT', body }); dirty = false; msg('შენახულია'); } catch (x) { msg(x.message, true); }
  });
}

requireLogin(app, route);
