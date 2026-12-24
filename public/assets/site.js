(() => {
  const MF = window.MF || { wa: '995592119101', fee: 0, extras: [] };
  const T = (x) => (MF.t && MF.t[x]) || x;
  const pre = MF.lang && MF.lang !== 'ka' ? '/' + MF.lang : '';
  const herePath = location.pathname.slice(pre.length);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const gel = (n) => `${String(Math.round(n * 100) / 100).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009')} ₾`;
  const escH = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  async function api(path, method = 'GET', body) {
    const r = await fetch('/api/' + path, { method, credentials: 'same-origin', headers: method === 'GET' ? {} : { 'x-mf': '1', 'content-type': 'application/json' }, body: method === 'GET' ? undefined : JSON.stringify(body || {}) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(d.error || 'server'), { status: r.status });
    return d;
  }
  // Only a hint that this browser is signed in; the real session is an HttpOnly cookie.
  const USER = 'mf_user';
  const signedIn = () => load(USER, 0) === 1;

  // ---------- cart + favorites ----------
  const CART = 'mf_cart_v2';
  const FAVS = 'mf_favs_v2';
  let cart = load(CART, []).filter((i) => i && i.slug && i.qty > 0);
  let favs = new Set(load(FAVS, []));
  const cartCount = () => cart.reduce((a, i) => a + i.qty, 0);
  const cartSum = () => cart.reduce((a, i) => a + i.qty * i.price, 0);
  // The same bouquet with another option (quantity or size) is another line in the cart.
  const same = (a, b) => a.slug === b.slug && (a.opt || '') === (b.opt || '');
  // A cart item with its current name and price; null when the chosen option no longer exists or has to be chosen.
  const cartItem = (p, opt) => {
    const o = p.options ? p.options.find((x) => x.id === opt) : opt ? null : p;
    return o ? { slug: p.slug, opt: opt || '', name: o.name, ka: o.ka, price: o.price, img: p.img } : null;
  };
  const saveCart = () => { save(CART, cart); paint(); };

  const SENT = ['mf_last_wa', 'mf_last_no', 'mf_order'];
  // After an order has gone to WhatsApp, the next bouquet starts a new one. Items the panel has already saved leave the cart.
  function startNewOrder() {
    if (!sessionStorage.getItem('mf_last_wa')) return;
    if (sessionStorage.getItem('mf_last_no')) cart = [];
    SENT.forEach((k) => sessionStorage.removeItem(k));
  }

  // atLeast: the "order" button makes sure the chosen quantity is in the cart, without adding it on top of what is there.
  function addToCart(item, qty = 1, atLeast = false) {
    startNewOrder();
    const ex = cart.find((i) => same(i, item));
    if (ex) ex.qty = atLeast ? Math.max(ex.qty, qty) : Math.min(99, ex.qty + qty);
    else cart.push({ ...item, qty });
    saveCart();
  }

  function paint() {
    const n = cartCount();
    $$('[data-cart-count]').forEach((el) => { el.textContent = n; el.hidden = !n; });
    $$('[data-fav-count]').forEach((el) => { el.textContent = favs.size; el.hidden = !favs.size; });
    const bar = $('[data-cartbar]');
    const onCart = herePath.startsWith('/cart');
    if (bar) {
      bar.hidden = !n || onCart;
      document.body.classList.toggle('has-cartbar', !!n && !onCart);
      $('[data-cart-count2]', bar).textContent = n;
      $('[data-cart-sum]', bar).textContent = gel(cartSum());
    }
    $$('[data-fav]').forEach((b) => {
      const on = favs.has(b.dataset.fav);
      b.setAttribute('aria-pressed', on);
      b.setAttribute('aria-label', T(on ? 'რჩეულებიდან ამოღება' : 'რჩეულებში დამატება'));
    });
  }

  let toastT;
  function toast(msg) {
    const t = $('[data-toast]');
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => (t.hidden = true), 2200);
  }

  document.addEventListener('click', async (e) => {
    const add = e.target.closest('[data-add]');
    if (add) {
      const d = add.dataset;
      const qty = add.hasAttribute('data-with-qty') ? Number($('[data-qty-val]')?.textContent) || 1 : 1;
      const orderNow = add.hasAttribute('data-order-now');
      addToCart({ slug: d.add, opt: d.opt || '', name: d.name, ka: d.ka, price: Number(d.price), img: d.img }, qty, orderNow);
      if (orderNow) return; // the link itself opens the order form
      add.classList.add('is-added');
      setTimeout(() => add.classList.remove('is-added'), 900);
      toast(`„${d.name}“ ${T('კალათაშია')}`);
      return;
    }
    const fav = e.target.closest('[data-fav]');
    if (fav) {
      const s = fav.dataset.fav;
      favs.has(s) ? favs.delete(s) : favs.add(s);
      save(FAVS, [...favs]);
      if (signedIn()) api('me/favs', 'PUT', { favs: [...favs] }).catch(() => {});
      paint();
      toast(T(favs.has(s) ? 'დაემატა რჩეულებში' : 'ამოიშალა რჩეულებიდან'));
      if (herePath.startsWith('/favorites')) renderFavs();
      return;
    }
    const pick = e.target.closest('[data-pick]');
    if (pick) {
      const d = pick.dataset;
      const [price, old] = [Number(d.price), Number(d.old)];
      const off = old > price ? Math.round((1 - price / old) * 100) : 0;
      $$('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', b === pick));
      $$('.pdp-actions [data-add], [data-buybar] [data-add]').forEach((b) => Object.assign(b.dataset, { opt: d.pick, name: d.name, ka: d.ka, price: d.price }));
      $('[data-price-now]').innerHTML = `<b>${gel(price)}</b>${off ? ` <s>${gel(old)}</s> <span class="save">-${off}%</span>` : ''}`;
      const badge = $('[data-off]');
      if (badge) { badge.hidden = !off; badge.textContent = `-${off}%`; }
      const total = $('[data-total]');
      if (total) total.textContent = gel(price + MF.fee);
      const bar = $('[data-buybar]');
      if (bar) { $('[data-bar-price]', bar).textContent = gel(price); $('[data-bar-name]', bar).textContent = d.name; }
      return;
    }
    const q = e.target.closest('[data-qty]');
    if (q) {
      const out = $('[data-qty-val]');
      out.textContent = Math.max(1, Math.min(99, Number(out.textContent) + Number(q.dataset.qty)));
      return;
    }
    const sh = e.target.closest('[data-share]');
    if (sh) {
      const data = { title: sh.dataset.title, url: location.href };
      if (navigator.share) { try { await navigator.share(data); } catch {} }
      else { try { await navigator.clipboard.writeText(location.href); toast(T('ბმული დაკოპირდა')); } catch {} }
    }
    const menu = $('details.menu[open]');
    if (menu && !e.target.closest('details.menu')) menu.open = false;
  });
  document.addEventListener('keydown', (e) => {
    const menu = e.key === 'Escape' && $('details.menu[open]');
    if (menu) { menu.open = false; $('summary', menu).focus(); }
  });

  // ---------- catalog filters ----------
  // In-stock bouquets are in the main grid; sold-out ones sit in a closed block under it.
  const grids = $$('[data-grid]');
  if (grids.length) {
    const orig = grids.map((g) => $$('.card', g));
    const out = $('[data-out]');
    const state = { q: '', sale: false, u100: false, color: '', sort: '', max: 0, min: 0 };
    const apply = () => {
      const q = state.q.trim().toLowerCase();
      const shown = orig.map((cards, n) => {
        const list = cards.slice();
        if (state.sort === 'cheap') list.sort((a, b) => a.dataset.price - b.dataset.price);
        if (state.sort === 'exp') list.sort((a, b) => b.dataset.price - a.dataset.price);
        if (state.sort === 'new') list.sort((a, b) => (b.dataset.created || '').localeCompare(a.dataset.created || ''));
        let k = 0;
        for (const c of list) {
          grids[n].appendChild(c);
          const ok = (!q || c.dataset.name.includes(q)) && (!state.sale || c.dataset.sale === '1') && (!state.color || (c.dataset.colors || '').split(' ').includes(state.color)) && (!state.u100 || Number(c.dataset.price) <= 100) && (!state.max || Number(c.dataset.price) <= state.max) && (!state.min || Number(c.dataset.price) > state.min);
          c.hidden = !ok;
          if (ok) k++;
        }
        return k;
      });
      $('[data-shown]').textContent = shown[0];
      if (out) {
        out.hidden = !shown[1];
        $('[data-out-n]', out).textContent = shown[1];
        if (q && !shown[0]) out.open = true;
      }
      $('[data-empty]').hidden = shown[0] > 0 || shown[1] > 0;
    };
    const params = new URLSearchParams(location.search);
    const search = $('[data-search]');
    state.q = params.get('q') || '';
    if (search) search.value = state.q;
    search?.addEventListener('input', (e) => { state.q = e.target.value; apply(); });
    $$('[data-filter]').forEach((b) => {
      const k = b.dataset.filter;
      const set = (v) => { state[k] = v; b.setAttribute('aria-pressed', v); };
      if (params.get('f') === k) set(true);
      b.addEventListener('click', () => { set(!state[k]); apply(); });
    });
    const dots = $$('[data-color]');
    if (params.get('color')) {
      state.color = params.get('color');
      dots.forEach((d) => d.setAttribute('aria-pressed', d.dataset.color === state.color));
    }
    // A price range picked on the home page shows as a chip that can be taken off.
    state.max = Number(params.get('max')) || 0;
    state.min = Number(params.get('min')) || 0;
    const chips = $('#filters');
    if (chips && (state.max || state.min)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.setAttribute('aria-pressed', 'true');
      b.textContent = (state.max ? T('{n} ₾-მდე').replace('{n}', state.max) : T('{n} ₾-დან').replace('{n}', state.min)) + ' ✕';
      b.addEventListener('click', () => { state.max = state.min = 0; b.remove(); apply(); });
      chips.prepend(b);
    }
    dots.forEach((b) => b.addEventListener('click', () => {
      state.color = state.color === b.dataset.color ? '' : b.dataset.color;
      dots.forEach((d) => d.setAttribute('aria-pressed', d.dataset.color === state.color));
      apply();
    }));
    $('[data-sort]')?.addEventListener('change', (e) => { state.sort = e.target.value; apply(); });
    apply();
  }

  // ---------- product page: keep the buy button at hand once the main one scrolls away ----------
  const buybar = $('[data-buybar]');
  const buyMain = $('.pdp-actions');
  if (buybar && buyMain && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { buybar.hidden = e.isIntersecting || e.boundingClientRect.top > 0; }).observe(buyMain);
  }

  // ---------- product gallery dots ----------
  const gal = $('[data-gallery]');
  const dots = $$('.dots span');
  if (gal && dots.length) {
    gal.addEventListener('scroll', () => {
      const i = Math.round(gal.scrollLeft / gal.clientWidth);
      dots.forEach((d, j) => d.classList.toggle('on', j === i));
    }, { passive: true });
  }

  // ---------- roses by the stem ----------
  $$('[data-roses]').forEach((f) => {
    const d = JSON.parse(f.dataset.roses);
    const out = $('[data-roses-out]', f);
    const go = $('[data-roses-go]', f);
    const draw = () => {
      const n = f.elements.n.value;
      const c = f.elements.c.value;
      const hit = d.ready[c]?.[n];
      const color = d.colors[c];
      out.innerHTML = hit
        ? `<b>${escH(hit.name)}</b><strong>${escH(hit.price)}</strong>`
        : `<b>${escH(n ? d.picked.replace('{n}', n) : d.pickedOther)}</b><span>${escH(color)}</span>`;
      go.classList.toggle('btn-wa', !hit);
      go.classList.toggle('btn-primary', !!hit);
      $('svg', go).style.display = hit ? 'none' : '';
      $('span', go).textContent = hit ? d.buy : d.ask;
      go.href = hit ? hit.url : `https://wa.me/${MF.wa}?text=${encodeURIComponent((n ? d.msg.replace('{n}', n) : d.msgOther).replace('{c}', color.toLowerCase()))}`;
    };
    f.addEventListener('change', draw);
    f.addEventListener('submit', (e) => e.preventDefault());
    draw();
  });

  // ---------- product list (for favorites + cart refresh) ----------
  let productsP;
  const products = () => (productsP ||= fetch('/api/products.json?lang=' + (MF.lang || 'ka')).then((r) => r.json()).catch(() => []));
  const plus = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const minus = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>';
  const heart = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';

  async function renderFavs() {
    const g = $('[data-fav-grid]');
    if (!g) return;
    const list = (await products()).filter((p) => favs.has(p.slug));
    $('[data-fav-empty]').hidden = list.length > 0;
    g.innerHTML = list
      .map((p) => {
        const off = p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0;
        return `<article class="card${p.available ? '' : ' is-out'}"><div class="card-media">
      <a href="${pre}/products/${escH(p.slug)}/" class="card-img" tabindex="-1" aria-hidden="true"><img src="${escH(p.img)}${p.img.startsWith('/img/products/') ? '?w=640' : ''}" alt="" loading="lazy" width="400" height="400"></a>
      ${!p.available ? `<span class="badge badge-out">${T('ამოწურულია')}</span>` : off ? `<span class="badge">-${off}%</span>` : ''}
      <button class="icon-btn fav-btn" type="button" data-fav="${escH(p.slug)}" aria-pressed="true" aria-label="${T('რჩეულებიდან ამოღება')}">${heart}</button>
    </div><div class="card-body"><h3 class="card-title"><a href="${pre}/products/${escH(p.slug)}/">${escH(p.name)}</a></h3>${p.text ? `<p class="card-desc">${escH(p.text)}</p>` : ''}
      <div class="card-buy"><p class="price"><b>${p.options?.some((x) => x.price !== p.price) ? T('{p}-დან').replace('{p}', gel(p.price)) : gel(p.price)}</b>${off ? `<s>${gel(p.old_price)}</s>` : ''}</p>
      ${!p.available ? '' : p.options ? `<a class="add-btn" href="${pre}/products/${escH(p.slug)}/" aria-label="${T('აირჩიე ვარიანტი')}: ${escH(p.name)}">${plus}</a>` : `<button class="add-btn" type="button" data-add="${escH(p.slug)}" data-name="${escH(p.name)}" data-ka="${escH(p.ka)}" data-price="${p.price}" data-img="${escH(p.img)}" aria-label="${T('კალათაში დამატება')}: ${escH(p.name)}">${plus}</button>`}</div></div></article>`;
      })
      .join('');
    paint();
  }
  renderFavs();

  // First sign-in on this device merges its favourites with the account; after that the account's list is used.
  function syncFavs(server) {
    if (!server) return save(USER, 0);
    const merged = signedIn() ? server : [...new Set([...server, ...favs])];
    if (merged.length !== server.length) api('me/favs', 'PUT', { favs: merged }).catch(() => {});
    save(USER, 1);
    favs = new Set(merged);
    save(FAVS, merged);
    paint();
  }
  window.MFshop = { T, pre, gel, escH, addToCart, cartItem, toast, api, syncFavs, products };

  // ---------- cart page ----------
  const form = $('[data-order]');
  if (form) {
    const FORM = 'mf_form_v2';
    const tbilisiNow = () => {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tbilisi', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
      return { date: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
    };
    const SLOTS = MF.slots || [];
    const slotsFor = (date) => {
      const now = tbilisiNow();
      return SLOTS.filter(([, end]) => date !== now.date || end * 60 - 60 >= now.min).map(([a, b]) => `${a}:00–${b}:00`);
    };
    const addDay = (d) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); };
    const dateIn = form.elements.date;
    const now = tbilisiNow();
    dateIn.min = now.date;
    dateIn.value = slotsFor(now.date).length ? now.date : addDay(now.date);
    const fillSlots = () => {
      const sel = form.elements.time;
      const keep = sel.value;
      const list = slotsFor(dateIn.value);
      sel.innerHTML = `<option value="">${T(list.length ? 'აირჩიე დრო' : 'ამ დღეს თავისუფალი დრო აღარ არის')}</option>` + list.map((s) => `<option${s === keep ? ' selected' : ''}>${s}</option>`).join('');
    };
    // "Today" and "tomorrow" save opening the calendar.
    const days = $$('[data-day]');
    const dayDates = [now.date, addDay(now.date)];
    const paintDays = () => {
      fillSlots();
      days.forEach((b, i) => { b.setAttribute('aria-pressed', dateIn.value === dayDates[i]); b.disabled = !slotsFor(dayDates[i]).length; });
    };
    days.forEach((b, i) => b.addEventListener('click', () => { dateIn.value = dayDates[i]; paintDays(); }));
    dateIn.addEventListener('change', paintDays);
    paintDays();

    const saved = load(FORM, {});
    for (const k of ['name', 'phone', 'address', 'recipient']) if (saved[k]) form.elements[k].value = saved[k];
    if (saved.mode === 'pickup') form.elements.mode.value = 'pickup';

    if (signedIn()) {
      api('me').then((me) => {
        syncFavs(me.user ? me.favs : null);
        if (!me.user) return;
        for (const k of ['name', 'phone']) if (!form.elements[k].value) form.elements[k].value = me.user[k];
        form.dataset.user = '1';
        const box = $('[data-saved]');
        box.innerHTML = me.addresses.map((a, i) => `<button type="button" class="chip" data-use="${i}">${escH(a.label || a.address)}</button>`).join('');
        box.addEventListener('click', (e) => {
          const a = me.addresses[e.target.closest('[data-use]')?.dataset.use];
          if (!a) return;
          form.elements.address.value = a.address;
          form.elements.recipient.value = a.phone || '';
          form.dispatchEvent(new Event('change'));
        });
        box.dataset.has = me.addresses.length ? '1' : '';
        renderCart();
      }).catch(() => {});
    }

    const isPickup = () => form.elements.mode.value === 'pickup';
    const fee = () => (isPickup() ? 0 : MF.fee);
    const extras = () => $$('input[name=extra]:checked', form).map((c) => MF.extras[Number(c.value)]).filter(Boolean);
    const valid = () => cart.filter((i) => !i.out);

    function renderCart() {
      const has = cart.length > 0;
      $('[data-cart-empty]').hidden = has || !$('[data-cart-done]').hidden;
      $('[data-cart-full]').hidden = !has || !$('[data-cart-done]').hidden;
      $('[data-cart-list]').innerHTML = cart
        .map(
          (i, n) => `<li class="cart-item">
        <img src="${escH(i.img)}" alt="" width="64" height="80">
        <div class="ci-main">
          <a class="ci-name" href="${pre}/products/${escH(i.slug)}/${i.opt && !i.pick ? `?o=${escH(i.opt)}` : ''}">${escH(i.name)}</a>
          <span class="ci-price">${gel(i.price)}</span>
          ${i.out ? `<div class="ci-warn">${i.pick ? `<a href="${pre}/products/${escH(i.slug)}/">${T('ეს ვარიანტი შეიცვალა, აირჩიე თავიდან')}</a>` : T('ამოწურულია, შეკვეთაში არ ჩაიწერება')}</div>` : ''}
          <div class="ci-ctrl"><div class="qty" role="group" aria-label="${T('რაოდენობა')}"><button type="button" data-ci="${n}" data-d="-1" aria-label="${T('შემცირება')}">${minus}</button><output>${i.qty}</output><button type="button" data-ci="${n}" data-d="1" aria-label="${T('გაზრდა')}">${plus}</button></div>
          <button type="button" class="ci-del" data-ci-del="${n}">${T('წაშლა')}</button></div>
        </div>
        <b class="ci-total">${gel(i.price * i.qty)}</b>
      </li>`,
        )
        .join('');
      const items = valid();
      const sub = items.reduce((a, i) => a + i.price * i.qty, 0);
      const ex = extras();
      const exSum = ex.reduce((a, x) => a + Number(x.price || 0), 0);
      const total = sub + exSum + fee();
      $('[data-summary]').innerHTML =
        items.map((i) => `<div class="sum-row"><span>${escH(i.name)} × ${i.qty}</span><span>${gel(i.price * i.qty)}</span></div>`).join('') +
        ex.map((x) => `<div class="sum-row"><span>${escH(x.name)}</span><span>${gel(x.price)}</span></div>`).join('') +
        `<div class="sum-row"><span>${T(isPickup() ? 'გატანა მაღაზიიდან' : 'მიტანის საფასური')}</span><span>${gel(fee())}</span></div>` +
        `<div class="sum-row sum-total"><span>${T('სულ')}</span><span>${gel(total)}</span></div>`;
      $('[data-addr]').hidden = isPickup();
      $('[data-recipient]').hidden = isPickup();
      $('[data-save-addr]').hidden = isPickup() || !form.dataset.user;
      $('[data-saved]').hidden = isPickup() || !$('[data-saved]').dataset.has;
      $('[data-pickup]').hidden = !isPickup();
      paint();
    }

    $('[data-cart-list]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-ci]');
      if (b) {
        const i = cart[Number(b.dataset.ci)];
        i.qty = Math.max(1, Math.min(99, i.qty + Number(b.dataset.d)));
        save(CART, cart);
        renderCart();
      }
      const d = e.target.closest('[data-ci-del]');
      if (d) {
        cart.splice(Number(d.dataset.ciDel), 1);
        save(CART, cart);
        renderCart();
      }
    });
    form.addEventListener('change', () => {
      save(FORM, { name: form.elements.name.value, phone: form.elements.phone.value, address: form.elements.address.value, recipient: form.elements.recipient.value, mode: form.elements.mode.value });
      renderCart();
    });
    $('[data-clear]').addEventListener('click', () => {
      if (!confirm(T('კალათა გასუფთავდეს?'))) return;
      cart = [];
      saveCart();
      renderCart();
    });

    // refresh prices and stock from the server
    const refresh = () => products().then((list) => {
      if (!list.length) return;
      const by = Object.fromEntries(list.map((p) => [p.slug, p]));
      cart = cart.filter((i) => by[i.slug]).map((i) => {
        const now = cartItem(by[i.slug], i.opt);
        return { ...i, ...now, pick: !now && by[i.slug].available, out: !now || !by[i.slug].available };
      });
      save(CART, cart);
      renderCart();
    });
    refresh();

    const setErr = (msg, field) => {
      const er = $('[data-error]');
      er.textContent = T(msg);
      er.hidden = !msg;
      $$('.field.invalid', form).forEach((f) => { f.classList.remove('invalid'); $('[aria-invalid]', f)?.removeAttribute('aria-invalid'); });
      if (field) { field.closest('.field')?.classList.add('invalid'); field.setAttribute('aria-invalid', 'true'); field.focus(); }
    };

    let sending = false;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (sending) return;
      const f = form.elements;
      const items = valid();
      if (!items.length) return setErr('კალათაში შესაკვეთი თაიგული არ არის.');
      const phone = f.phone.value.replace(/[^\d+]/g, '');
      if (phone.replace(/\D/g, '').length < 9) return setErr('მიუთითე ტელეფონის ნომერი.', f.phone);
      if (!isPickup() && f.address.value.trim().length < 4) return setErr('მიუთითე მიტანის მისამართი.', f.address);
      if (!f.date.value) return setErr('აირჩიე თარიღი.', f.date);
      if (!f.time.value) return setErr('აირჩიე დრო.', f.time);
      setErr('');
      const ex = extras();
      // Save the order in the shop's panel first. If that fails for any technical reason, the WhatsApp order still goes through.
      const data = {
        items: items.map((i) => ({ slug: i.slug, opt: i.opt || undefined, qty: i.qty })), extras: $$('input[name=extra]:checked', form).map((c) => Number(c.value)), mode: f.mode.value, lang: MF.lang,
        name: f.name.value, phone: f.phone.value, address: f.address.value, recipient: f.recipient.value, date: f.date.value, time: f.time.value, card: f.card.value, note: f.note.value, save_address: f.save_address.checked,
      };
      if (MF.preview) return setErr('სატესტო ვერსია: შეკვეთები აქედან არ იგზავნება.');
      const print = JSON.stringify(data);
      let pending = null;
      try { pending = JSON.parse(sessionStorage.getItem('mf_order')); } catch {}
      if (pending?.print !== print) pending = { print, key: [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('') };
      try { sessionStorage.setItem('mf_order', JSON.stringify(pending)); } catch {}
      const btn = $('[type=submit]', form);
      sending = true;
      btn.disabled = true;
      let order = null;
      try {
        order = await Promise.race([api('orders', 'POST', { ...data, key: pending.key }), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 8000))]);
      } catch (x) {
        if (x.message === 'stock' || x.message === 'option') {
          sending = false;
          btn.disabled = false;
          productsP = null;
          refresh();
          return setErr(x.message === 'option' ? 'ერთ-ერთი ვარიანტი შეიცვალა. გადახედე კალათას.' : 'ერთ-ერთი თაიგული ამოიწურა. გადახედე კალათას.');
        }
      }
      sending = false;
      btn.disabled = false;
      if (order) order.items.forEach((o) => { const i = items.find((y) => same(y, o)); if (i) i.price = o.price; });
      const total = order ? order.total : items.reduce((a, i) => a + i.price * i.qty, 0) + ex.reduce((a, x) => a + Number(x.price || 0), 0) + fee();
      const lines = [
        T('გამარჯობა! მინდა შეკვეთა monoflowers.ge-დან:'),
        order ? `${T('შეკვეთა')} №${order.no}` : null,
        ...items.map((i) => `• ${i.name}${i.ka && i.ka !== i.name ? ` / ${i.ka}` : ''} × ${i.qty} — ${gel(i.price * i.qty)}`),
        ...ex.map((x) => `• ${x.name} — ${gel(x.price)}`),
        isPickup() ? `• ${T('გატანა მაღაზიიდან')}` : `• ${T('მიტანა')} — ${gel(fee())}`,
        `${T('სულ')}: ${gel(total)}`,
        '',
        f.name.value.trim() ? `${T('სახელი')}: ${f.name.value.trim()}` : null,
        `${T('ტელეფონი')}: ${f.phone.value.trim()}`,
        isPickup() ? T('მივალ მაღაზიაში') : `${T('მისამართი')}: ${f.address.value.trim()}`,
        !isPickup() && f.recipient.value.trim() ? `${T('მიმღების ტელეფონი')}: ${f.recipient.value.trim()}` : null,
        `${T('თარიღი და დრო')}: ${f.date.value}, ${f.time.value}`,
        f.card.value.trim() ? `${T('ბარათის ტექსტი')}: ${f.card.value.trim()}` : null,
        f.note.value.trim() ? `${T('შენიშვნა')}: ${f.note.value.trim()}` : null,
      ].filter((x) => x !== null);
      const url = `https://wa.me/${MF.wa}?text=${encodeURIComponent(lines.join('\n'))}`;
      sessionStorage.setItem('mf_last_wa', url);
      sessionStorage.setItem('mf_last_no', order ? order.no : '');
      showDone(url);
      location.href = url;
    });

    function showDone(url) {
      $('[data-cart-done]').hidden = false;
      $('[data-cart-full]').hidden = true;
      $('[data-cart-empty]').hidden = true;
      $('[data-reopen]').href = url;
      const no = sessionStorage.getItem('mf_last_no');
      $('[data-order-no]').hidden = !no;
      $('[data-order-no]').textContent = no ? `${T('შეკვეთის ნომერი')}: №${no}` : '';
      window.scrollTo(0, 0);
    }
    $('[data-finish]').addEventListener('click', () => {
      cart = [];
      saveCart();
      SENT.forEach((k) => sessionStorage.removeItem(k));
      $('[data-cart-done]').hidden = true;
      renderCart();
    });
    document.addEventListener('mf:cart', () => {
      if (!sessionStorage.getItem('mf_last_wa')) $('[data-cart-done]').hidden = true;
      renderCart();
    });
    const last = sessionStorage.getItem('mf_last_wa');
    if (last && cart.length) showDone(last);
    renderCart();
  }

  // A page restored with the Back button keeps old values in memory, so read the cart again.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) { cart = load(CART, []); document.dispatchEvent(new Event('mf:cart')); }
    paint();
  });
  window.addEventListener('storage', () => { cart = load(CART, []); favs = new Set(load(FAVS, [])); paint(); });
  paint();
  // ---------- dark mode ----------
  const root = document.documentElement;
  const metaTheme = $('meta[name="theme-color"]');
  function paintTheme() {
    const dark = root.getAttribute('data-theme') === 'dark';
    if (metaTheme) metaTheme.content = dark ? '#171112' : '#ffffff';
    $$('[data-theme-toggle]').forEach((b) => {
      b.setAttribute('aria-pressed', String(dark));
      b.setAttribute('aria-label', T(dark ? 'ღია რეჟიმი' : 'მუქი რეჟიმი'));
    });
    $$('[data-theme-label]').forEach((el) => { el.textContent = T(dark ? 'ღია რეჟიმი' : 'მუქი რეჟიმი'); });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-theme-toggle]');
    if (!b) return;
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('mf_theme', next); } catch {}
    paintTheme();
  });
  try {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      let saved = null;
      try { saved = localStorage.getItem('mf_theme'); } catch {}
      if (saved) return;
      root.setAttribute('data-theme', e.matches ? 'dark' : 'light');
      paintTheme();
    });
  } catch {}
  paintTheme();

})();
