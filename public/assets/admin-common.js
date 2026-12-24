export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const CATS = { 'red-roses': 'წითელი ვარდები', 'spray-roses': 'სპრეი ვარდები', roses: 'ვარდები', 'mixed-flowers': 'შერეული ყვავილები' };

export async function api(path, { method = 'GET', body, raw, headers = {} } = {}) {
  const h = { 'x-admin': '1', ...headers };
  let b = body;
  if (body !== undefined && !raw) { h['content-type'] = 'application/json'; b = JSON.stringify(body); }
  const r = await fetch('/admin/api/' + path, { method, headers: h, body: b, credentials: 'same-origin' });
  let data = null;
  try { data = await r.json(); } catch {}
  if (!r.ok) { const e = new Error(data?.error || `შეცდომა (${r.status})`); e.status = r.status; throw e; }
  return data;
}

let msgT;
export function msg(text, err = false) {
  let el = $('.msg');
  if (!el) { el = document.createElement('div'); el.className = 'msg'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = text;
  el.classList.toggle('err', err);
  el.hidden = false;
  clearTimeout(msgT);
  msgT = setTimeout(() => (el.hidden = true), err ? 5000 : 2200);
}

// Resize an image file in the browser and return a JPEG blob plus its size.
export async function shrink(file, max = 1600, quality = 0.85) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null);
  let w, h, src;
  if (bmp) { w = bmp.width; h = bmp.height; src = bmp; }
  else {
    src = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
    w = src.naturalWidth; h = src.naturalHeight;
  }
  const k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', quality));
  bmp?.close?.();
  return { blob, width: c.width, height: c.height };
}

export async function uploadImage(file, name) {
  const { blob } = await shrink(file);
  const r = await api('upload?name=' + encodeURIComponent(name || 'photo'), { method: 'POST', body: blob, raw: true, headers: { 'content-type': 'image/jpeg' } });
  await makeThumb(r.path, file).catch(() => {}); // the photo works without it, cards just load slower
  return r.path;
}

// Light copy (640 px) that the cards on the site use.
export async function makeThumb(path, file) {
  const src = file || (await (await fetch(path)).blob());
  const { blob } = await shrink(src, 640, 0.78);
  await api('thumbs?path=' + encodeURIComponent(path), { method: 'POST', body: blob, raw: true, headers: { 'content-type': 'image/jpeg' } });
}

export function topBar(active) {
  const tabs = [['#orders', 'შეკვეთები', 'orders'], ['#products', 'პროდუქცია', 'products'], ['#posts', 'ბლოგი', 'posts'], ['#settings', 'პარამეტრები', 'settings'], ['/admin/photos/', 'ფოტოების საცავი', 'photos']];
  return `<header class="top"><div class="top-in">
    <a href="/admin/"><img src="/logo.png" alt="monoflowers"></a>
    <nav class="tabs">${tabs.map(([h, t, k]) => `<a href="${k === 'photos' ? h : '/admin/' + h}" class="${k === active ? 'on' : ''}">${t}</a>`).join('')}</nav>
    <span class="spacer"></span>
    <a class="btn btn-s" href="/" target="_blank" rel="noopener">საიტი ↗</a>
    <button class="btn btn-s" type="button" data-logout>გასვლა</button>
  </div></header>`;
}

export function bindLogout() {
  document.addEventListener('click', async (e) => {
    if (!e.target.closest('[data-logout]')) return;
    try { await api('logout', { method: 'POST' }); } catch {}
    location.href = '/admin/';
  });
}

export async function requireLogin(app, onReady) {
  try {
    await api('me');
    onReady();
  } catch (e) {
    if (e.status === 503) {
      app.innerHTML = `<div class="card login"><h1>მართვის პანელი</h1><p class="muted">ამ მისამართზე ადმინი გამორთულია. გამოიყენე monoflowers.ge/admin.</p></div>`;
      return;
    }
    app.innerHTML = `<form class="card login" data-login>
      <img src="/logo.png" alt="monoflowers" style="height:20px;margin-bottom:18px">
      <h1>შესვლა</h1>
      <label class="f"><span>პაროლი</span><input type="password" name="password" autocomplete="current-password" required></label>
      <p class="small" style="color:var(--red)" data-err hidden></p>
      <button class="btn btn-p" style="width:100%">შესვლა</button>
    </form>`;
    $('[data-login]').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const err = $('[data-err]');
      try {
        await api('login', { method: 'POST', body: { password: ev.target.password.value } });
        onReady();
      } catch (x) {
        err.textContent = x.message;
        err.hidden = false;
      }
    });
    $('input[name=password]').focus();
  }
}
