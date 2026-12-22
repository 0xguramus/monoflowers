import { $, $$, esc, api, msg, shrink, topBar, bindLogout, requireLogin } from './admin-common.js?v=2';

const app = $('#app');
bindLogout();
const ST = { new: 'ახალი', keep: 'შენახული', reject: 'უარყოფილი' };
let filter = sessionStorage.getItem('ph_f') || 'new';
let items = [];
let counts = {};
let selected = new Set();
let more = false;
let products = [];

// ---------- on-device flower check (TinyCLIP, runs in the browser) ----------
let model = null;
let modelState = 'idle'; // idle | loading | ready | off
async function loadModel() {
  if (modelState !== 'idle') return;
  modelState = 'loading';
  paintModel();
  try {
    const ort = await import('/ml/ort/ort.wasm.min.mjs');
    ort.env.wasm.wasmPaths = '/ml/ort/';
    ort.env.wasm.numThreads = 1;
    const [a, b, text] = await Promise.all([
      fetch('/ml/tinyclip39-int8.part0').then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }),
      fetch('/ml/tinyclip39-int8.part1').then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }),
      fetch('/ml/flower-text.json').then((r) => r.json()),
    ]);
    const buf = new Uint8Array(a.byteLength + b.byteLength);
    buf.set(new Uint8Array(a), 0);
    buf.set(new Uint8Array(b), a.byteLength);
    const session = await ort.InferenceSession.create(buf, { executionProviders: ['wasm'] });
    const meta = session.inputMetadata?.[0] || session.inputMetadata?.[session.inputNames[0]];
    const dims = meta?.shape || meta?.dims;
    const size = Array.isArray(dims) && typeof dims[2] === 'number' ? dims[2] : 224;
    model = { ort, session, text, size };
    modelState = 'ready';
  } catch (e) {
    console.warn('flower check unavailable', e);
    modelState = 'off';
  }
  paintModel();
}

const MEAN = [0.48145466, 0.4578275, 0.40821073];
const STD = [0.26862954, 0.26130258, 0.27577711];
async function flowerScore(file) {
  if (modelState !== 'ready') return null;
  try {
    const { ort, session, text, size } = model;
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const c = new OffscreenCanvas(size, size);
    const ctx = c.getContext('2d');
    const k = size / Math.min(bmp.width, bmp.height);
    const w = bmp.width * k, h = bmp.height * k;
    ctx.drawImage(bmp, (size - w) / 2, (size - h) / 2, w, h);
    bmp.close?.();
    const px = ctx.getImageData(0, 0, size, size).data;
    const n = size * size;
    const data = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) for (let ch = 0; ch < 3; ch++) data[ch * n + i] = (px[i * 4 + ch] / 255 - MEAN[ch]) / STD[ch];
    const out = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', data, [1, 3, size, size]) });
    const v = out[session.outputNames[0]].data;
    let norm = 0;
    for (const x of v) norm += x * x;
    norm = Math.sqrt(norm) || 1;
    const logits = text.emb.map((e) => { let d = 0, en = 0; for (let i = 0; i < e.length; i++) { d += e[i] * v[i]; en += e[i] * e[i]; } return (text.scale * d) / (norm * (Math.sqrt(en) || 1)); });
    const mx = Math.max(...logits);
    const ex = logits.map((l) => Math.exp(l - mx));
    const sum = ex.reduce((a, b) => a + b, 0);
    return ex.slice(0, text.npos).reduce((a, b) => a + b, 0) / sum;
  } catch (e) {
    console.warn(e);
    return null;
  }
}

function paintModel() {
  const el = $('[data-model]');
  if (!el) return;
  el.textContent = { idle: '', loading: 'ყვავილის შემოწმება იტვირთება…', ready: 'ყვავილის შემოწმება ჩართულია: ფოტოები, რომლებიც ყვავილს არ ჰგავს, ცალკე გადაიდება.', off: 'ყვავილის შემოწმება ამ მოწყობილობაზე ვერ ჩაირთო, ყველა ფოტო აიტვირთება.' }[modelState];
}

// ---------- upload ----------
let skipped = [];
let failed = [];
let wakeLock = null;

async function uploadFiles(files, { force = false } = {}) {
  if (!files.length) return;
  const prog = $('[data-prog]');
  prog.hidden = false;
  let done = 0, dup = 0, skip = 0, err = 0;
  const total = files.length;
  const paint = () => {
    $('[data-prog-t]').textContent = `ატვირთულია ${done} / ${total}` + (dup ? ` · უკვე იყო ${dup}` : '') + (skip ? ` · გადადებული ${skip}` : '') + (err ? ` · შეცდომა ${err}` : '');
    $('[data-prog-bar]').style.width = `${Math.round(((done + dup + skip + err) / total) * 100)}%`;
  };
  try { wakeLock = await navigator.wakeLock?.request('screen'); } catch {}
  failed = [];
  // skip files that are already stored
  let existing = new Set();
  try {
    const r = await api('photos/exists', { method: 'POST', body: { files: files.map((f) => ({ name: f.name, size: f.size, mtime: f.lastModified })) } });
    existing = new Set(r.existing);
  } catch {}
  const queue = files.map((f, i) => ({ f, i }));
  const worker = async () => {
    while (queue.length) {
      const { f, i } = queue.shift();
      if (existing.has(i)) { dup++; paint(); continue; }
      try {
        if (!force && modelState === 'ready') {
          const p = await flowerScore(f);
          if (p != null && p < 0.5) { skip++; skipped.push(f); paint(); paintSkipped(); continue; }
        }
        const { blob, width, height } = await shrink(f, 2000, 0.85);
        const r = await api('photos', {
          method: 'POST', body: blob, raw: true,
          headers: { 'content-type': 'image/jpeg', 'x-name': encodeURIComponent(f.name), 'x-width': width, 'x-height': height, 'x-orig-size': f.size, 'x-orig-mtime': f.lastModified },
        });
        r.duplicate ? dup++ : done++;
      } catch (e) {
        if (e.status === 401) { msg('სესია ამოიწურა, შედი თავიდან', true); queue.length = 0; }
        err++;
        failed.push(f);
      }
      paint();
    }
  };
  paint();
  await Promise.all([worker(), worker()]);
  try { await wakeLock?.release(); } catch {}
  $('[data-retry]').hidden = !failed.length;
  msg(`დასრულდა: ატვირთულია ${done}` + (skip ? `, გადადებული ${skip}` : '') + (err ? `, შეცდომა ${err}` : ''), !!err);
  await load(true);
}

function paintSkipped() {
  const box = $('[data-skipped]');
  if (!box) return;
  box.hidden = !skipped.length;
  $('[data-skipped-n]').textContent = skipped.length;
  $('[data-skipped-list]').innerHTML = skipped.slice(0, 60).map((f) => `<figure><img src="${URL.createObjectURL(f)}" alt=""><figcaption>${esc(f.name)}</figcaption></figure>`).join('');
}

// ---------- review grid ----------
async function load(reset = true) {
  const before = !reset && items.length ? items[items.length - 1].created_at : '';
  const r = await api(`photos?status=${filter === 'all' ? '' : filter}&limit=60${before ? '&before=' + encodeURIComponent(before) : ''}`);
  items = reset ? r.items : items.concat(r.items);
  counts = r.counts;
  more = r.items.length === 60;
  if (reset) selected = new Set();
  draw();
}

function draw() {
  $('[data-chips]').innerHTML = ['new', 'keep', 'reject', 'all']
    .map((k) => `<button type="button" class="chip${filter === k ? ' on' : ''}" data-f="${k}">${k === 'all' ? 'ყველა' : ST[k]} ${k === 'all' ? Object.values(counts).reduce((a, b) => a + b, 0) : counts[k] || 0}</button>`)
    .join('');
  $('[data-grid]').innerHTML =
    items
      .map(
        (p) => `<button type="button" class="ph-tile${selected.has(p.id) ? ' sel' : ''}" data-id="${esc(p.id)}" aria-pressed="${selected.has(p.id)}" aria-label="${esc(p.original_name || 'ფოტო')}">
      <img src="/admin/api/photos/${esc(p.id)}/img" alt="" loading="lazy">
      <span class="pill st ${p.status === 'keep' ? 'ok' : p.status === 'reject' ? 'no' : ''}">${ST[p.status]}${p.product_id ? ' · ' + esc(p.product_id) : ''}</span><span class="tick"></span></button>`,
      )
      .join('') || '<p class="muted">აქ ფოტოები არ არის.</p>';
  $('[data-more]').hidden = !more;
  $('[data-bulk]').hidden = !selected.size;
  $('[data-sel-n]').textContent = selected.size;
}

async function bulk(action) {
  const ids = [...selected];
  if (!ids.length) return;
  try {
    if (action === 'delete') {
      if (!confirm(`წავშალო ${ids.length} ფოტო? ამას ვეღარ დავაბრუნებთ.`)) return;
      await api('photos/delete', { method: 'POST', body: { ids } });
    } else if (action === 'attach') {
      const slug = $('[data-prod]').value;
      if (!slug) return msg('აირჩიე პროდუქტი', true);
      if (ids.length > 8) return msg('ერთ პროდუქტზე მაქსიმუმ 8 ფოტო', true);
      const r = await api('photos/attach', { method: 'POST', body: { ids, slug } });
      msg(`${r.added.length} ფოტო მიემაგრა`);
    } else {
      await api('photos', { method: 'PATCH', body: { ids, status: action } });
    }
    await load(true);
  } catch (e) { msg(e.message, true); }
}

async function start() {
  app.innerHTML =
    topBar('photos') +
    `<main>
    <h1>ფოტოების საცავი</h1>
    <div class="card">
      <h2>ატვირთვა</h2>
      <p class="small muted">აირჩიე ბევრი ფოტო ერთად. ერთხელ ატვირთული ფოტო ხელახლა არ აიტვირთება.</p>
      <label class="btn btn-p"><input type="file" accept="image/*" multiple hidden data-files>ფოტოების არჩევა</label>
      <p class="small muted" data-model></p>
      <div data-prog hidden><div class="progress"><i data-prog-bar></i></div><p class="small" data-prog-t></p><button type="button" class="btn btn-s" data-retry hidden>შეცდომიანების ხელახლა ატვირთვა</button></div>
      <div data-skipped hidden>
        <p class="small"><b data-skipped-n></b> ფოტო ყვავილს არ ჰგავს და გადაიდო.</p>
        <div class="row"><button type="button" class="btn btn-s" data-force>მაინც ატვირთე</button><button type="button" class="btn btn-s" data-drop>გადადებულების გასუფთავება</button></div>
        <div class="skipped" data-skipped-list></div>
      </div>
    </div>
    <div class="chips" data-chips></div>
    <div class="pgrid" data-grid></div>
    <p style="text-align:center;margin-top:14px"><button type="button" class="btn" data-more hidden>მეტის ჩატვირთვა</button></p>
    <div class="bulk" data-bulk hidden><div class="row">
      <b><span data-sel-n></span> არჩეული</b>
      <button type="button" class="btn btn-s" data-b="keep">შენახვა</button>
      <button type="button" class="btn btn-s" data-b="reject">უარყოფა</button>
      <button type="button" class="btn btn-s" data-b="new">ახალში დაბრუნება</button>
      <select class="input" style="max-width:220px;min-height:36px;padding:4px 8px" data-prod aria-label="პროდუქტი"><option value="">პროდუქტზე მიმაგრება…</option></select>
      <button type="button" class="btn btn-s btn-p" data-b="attach">მიმაგრება</button>
      <button type="button" class="btn btn-s btn-d" data-b="delete">წაშლა</button>
      <button type="button" class="btn btn-s" data-clear-sel>გაუქმება</button>
    </div></div>
  </main>`;
  document.body.style.paddingBottom = '120px';
  paintModel();
  loadModel();
  api('products').then((list) => {
    products = list;
    $('[data-prod]').innerHTML = '<option value="">პროდუქტზე მიმაგრება…</option>' + products.map((p) => `<option value="${esc(p.slug)}">${esc(p.name)}</option>`).join('');
  }).catch(() => {});

  $('[data-files]').addEventListener('change', (e) => { const f = [...e.target.files]; e.target.value = ''; uploadFiles(f); });
  $('[data-retry]').addEventListener('click', () => uploadFiles(failed.slice()));
  $('[data-force]').addEventListener('click', () => { const f = skipped.slice(); skipped = []; paintSkipped(); uploadFiles(f, { force: true }); });
  $('[data-drop]').addEventListener('click', () => { skipped = []; paintSkipped(); });
  $('[data-more]').addEventListener('click', () => load(false));
  $('[data-clear-sel]').addEventListener('click', () => { selected = new Set(); draw(); });
  $('[data-chips]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-f]');
    if (!b) return;
    filter = b.dataset.f;
    sessionStorage.setItem('ph_f', filter);
    load(true);
  });
  $('[data-grid]').addEventListener('click', (e) => {
    const t = e.target.closest('[data-id]');
    if (!t) return;
    const id = t.dataset.id;
    selected.has(id) ? selected.delete(id) : selected.add(id);
    draw();
  });
  $('[data-bulk]').addEventListener('click', (e) => { const b = e.target.closest('[data-b]'); if (b) bulk(b.dataset.b); });
  await load(true);
}

requireLogin(app, () => start().catch((e) => msg(e.message, true)));
