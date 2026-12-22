(() => {
  const { T, pre, gel, escH, addToCart, toast, api, syncFavs, products } = window.MFshop;
  const lang = window.MF.lang || 'ka';
  const root = document.querySelector('[data-account]');
  const $ = (s) => root.querySelector(s);
  const title = `<h1 class="page-h">${T('ჩემი ანგარიში')}</h1>`;
  const ERR = {
    email: 'შეამოწმე ელფოსტის მისამართი.', limit: 'ბევრი მცდელობაა. სცადე ცოტა ხანში.', send: 'წერილი ვერ გაიგზავნა. სცადე ცოტა ხანში.', code: 'კოდი არასწორია ან ვადა გაუვიდა.',
    address: 'მიუთითე მისამართი.', reminder: 'მიუთითე დასახელება და თარიღი.', consent: 'შეხსენებისთვის შენი თანხმობა გვჭირდება.',
  };
  const say = (e) => T(ERR[e.message] || 'ვერ მოხერხდა. სცადე თავიდან.');
  const STATUS = { new: 'მიღებულია', confirmed: 'დადასტურებულია', making: 'იკვრება', sent: 'გზაშია', done: 'დასრულებულია', cancelled: 'გაუქმებულია' };
  const statusOf = (o) => T(o.status === 'sent' && o.mode === 'pickup' ? 'მზადაა გასატანად' : STATUS[o.status]);
  const dmy = (d) => d.split('-').reverse().join('.');

  function signIn(info) {
    root.innerHTML = `${title}
      <p class="lead">${T('შეკვეთების ისტორია, შენახული მისამართები და მნიშვნელოვანი თარიღები ერთ ადგილას. შეკვეთა ანგარიშის გარეშეც შეგიძლია.')}</p>
      <div class="auth">
        ${info.google ? `<a class="btn btn-ghost btn-lg btn-block" href="/auth/google?lang=${lang}">${T('Google-ით შესვლა')}</a>` : ''}
        ${info.google && info.email ? `<p class="or"><span>${T('ან')}</span></p>` : ''}
        ${info.email ? `<form data-email novalidate><label class="field"><span>${T('ელფოსტა')}</span><input type="email" name="email" autocomplete="email" inputmode="email" required></label><button class="btn btn-primary btn-lg btn-block">${T('კოდის მიღება')}</button></form>` : ''}
        ${!info.google && !info.email ? `<p>${T('შესვლა მალე ჩაირთვება.')}</p>` : ''}
        <p class="error" data-err role="alert" hidden></p>
        <p class="muted small">${T('შესვლით ეთანხმები მონაცემების შენახვას ამ წესებით:')} <a href="${pre}/privacy/">${T('კონფიდენციალურობა')}</a>.</p>
      </div>`;
    const err = (m) => { const e = $('[data-err]'); e.textContent = m; e.hidden = !m; };
    if (new URLSearchParams(location.search).get('e')) err(T('Google-ით შესვლა ვერ მოხერხდა. სცადე თავიდან.'));
    $('[data-email]')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const b = ev.target.querySelector('button');
      const email = ev.target.email.value.trim();
      b.disabled = true;
      err('');
      try { await api('auth/email', 'POST', { email, lang }); askCode(email); } catch (e) { err(say(e)); b.disabled = false; }
    });
  }

  function askCode(email) {
    $('.auth').innerHTML = `<form data-code novalidate><p>${T('კოდი გამოგიგზავნეთ ელფოსტაზე:')} <b>${escH(email)}</b></p>
      <label class="field"><span>${T('6-ნიშნა კოდი')}</span><input name="code" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></label>
      <button class="btn btn-primary btn-lg btn-block">${T('შესვლა')}</button></form>
      <p class="error" data-err role="alert" hidden></p>
      <p class="muted small">${T('თუ წერილი არ ჩანს, სპამის საქაღალდეც ნახე.')}</p>
      <button class="link-btn" type="button" data-again>${T('სხვა ელფოსტა ან ახალი კოდი')}</button>`;
    $('[name=code]').focus();
    $('[data-again]').addEventListener('click', load);
    $('[data-code]').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const b = ev.target.querySelector('button');
      b.disabled = true;
      try { await api('auth/verify', 'POST', { email, code: ev.target.code.value, lang }); await load(); } catch (e) { const x = $('[data-err]'); x.textContent = say(e); x.hidden = false; b.disabled = false; }
    });
  }

  let me;
  function show() {
    const { user, orders, addresses, reminders } = me;
    const KA = ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი', 'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'];
    const months = lang === 'ka' ? KA : [...Array(12)].map((_, i) => new Intl.DateTimeFormat(lang, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, i, 1))));
    root.innerHTML = `${title}<p class="lead">${escH(user.name ? user.name + ', ' : '')}${escH(user.email)}</p>
    <section class="acc"><h2>${T('ჩემი შეკვეთები')}</h2>${
      orders.map((o) => `<article class="acc-card"><div class="acc-top"><b>№${o.no}</b><span class="state state-${o.status}">${statusOf(o)}</span></div>
        <p class="muted small">${dmy(o.date)}, ${escH(o.time)}</p>
        <p>${o.items.map((i) => `${escH(i.shown || i.name)} × ${i.qty}`).join(', ')}</p>
        <div class="acc-top"><b>${gel(o.total)}</b><button class="btn btn-ghost btn-sm" type="button" data-repeat="${o.no}">${T('იგივეს შეკვეთა')}</button></div></article>`).join('') || `<p class="muted">${T('შეკვეთა ჯერ არ გაქვს.')}</p><a class="btn btn-primary" href="${pre}/catalog/">${T('კატალოგის ნახვა')}</a>`
    }</section>
    ${me.mail || reminders.length ? `<section class="acc"><h2>${T('მნიშვნელოვანი თარიღები')}</h2><p class="muted small">${T('წინასწარ მოგწერთ ელფოსტაზე, რომ თაიგულის შეკვეთა მოასწრო.')}</p>
      ${reminders.length && !user.reminders_ok ? `<p class="error">${T('შეხსენებები გამორთულია. ჩასართავად ახალი თარიღი დაამატე.')}</p>` : ''}
      ${reminders.map((r) => `<div class="acc-row"><div><b>${escH(r.title)}</b><span class="muted small">${r.day} ${months[r.month - 1]}, ${T('შეხსენება')}: ${T(`${r.days_before} დღით ადრე`)}</span></div><button class="link-btn" type="button" data-del="reminders/${r.id}">${T('წაშლა')}</button></div>`).join('')}
      <details class="acc-add"><summary>+ ${T('თარიღის დამატება')}</summary><form data-remind novalidate>
        <label class="field"><span>${T('რა დღეა?')}</span><input name="title" maxlength="80" placeholder="${T('დედის დაბადების დღე')}"></label>
        <div class="two"><label class="field"><span>${T('დღე')}</span><select name="day">${[...Array(31)].map((_, i) => `<option>${i + 1}</option>`).join('')}</select></label>
        <label class="field"><span>${T('თვე')}</span><select name="month">${months.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('')}</select></label></div>
        <label class="field"><span>${T('შეხსენება')}</span><select name="days_before">${[1, 3, 7].map((d) => `<option value="${d}"${d === 3 ? ' selected' : ''}>${T(`${d} დღით ადრე`)}</option>`).join('')}</select></label>
        ${user.reminders_ok ? '' : `<label class="check"><input type="checkbox" name="consent"><span>${T('თანახმა ვარ, მივიღო შეხსენებები ელფოსტაზე')}</span></label>`}
        <button class="btn btn-primary btn-block">${T('დამატება')}</button></form></details></section>` : ''}
    <section class="acc"><h2>${T('მისამართები')}</h2>
      ${addresses.map((a) => `<div class="acc-row"><div>${a.label ? `<b>${escH(a.label)}</b>` : ''}<span>${escH(a.address)}</span>${a.phone ? `<span class="muted small">${escH(a.phone)}</span>` : ''}</div><button class="link-btn" type="button" data-del="addresses/${a.id}">${T('წაშლა')}</button></div>`).join('')}
      <details class="acc-add"><summary>+ ${T('მისამართის დამატება')}</summary><form data-addr-form novalidate>
        <label class="field"><span>${T('ვისი მისამართია?')}</span><input name="label" maxlength="60" placeholder="${T('დედა, ოფისი…')}"></label>
        <label class="field"><span>${T('მისამართი')}</span><textarea name="address" rows="2"></textarea></label>
        <label class="field"><span>${T('მიმღების ტელეფონი')}</span><input name="phone" type="tel" inputmode="tel"></label>
        <button class="btn btn-primary btn-block">${T('დამატება')}</button></form></details></section>
    <section class="acc"><h2>${T('შენი მონაცემები')}</h2><form data-me>
        <label class="field"><span>${T('სახელი')}</span><input name="name" autocomplete="name" value="${escH(user.name)}"></label>
        <label class="field"><span>${T('ტელეფონი')}</span><input name="phone" type="tel" autocomplete="tel" value="${escH(user.phone)}"></label>
        <button class="btn btn-ghost btn-block">${T('შენახვა')}</button></form></section>
    <section class="acc acc-end"><button class="btn btn-ghost" type="button" data-out-me>${T('გასვლა')}</button><button class="link-btn danger" type="button" data-kill>${T('ანგარიშის წაშლა')}</button><a class="small" href="${pre}/privacy/">${T('კონფიდენციალურობა')}</a></section>`;
  }

  async function load() {
    try {
      me = await api('me');
      syncFavs(me.user ? me.favs : null);
      if (me.user) show(); else signIn(me);
    } catch { root.innerHTML = `${title}<p>${T('ვერ მოხერხდა. სცადე თავიდან.')}</p>`; }
  }

  const forms = {
    '[data-remind]': (f) => api('me/reminders', 'POST', { title: f.title.value, day: f.day.value, month: f.month.value, days_before: f.days_before.value, consent: !!f.consent?.checked, lang }),
    '[data-addr-form]': (f) => api('me/addresses', 'POST', { label: f.label.value, address: f.address.value, phone: f.phone.value }),
    '[data-me]': (f) => api('me', 'PUT', { name: f.name.value, phone: f.phone.value, lang }),
  };
  root.addEventListener('submit', async (e) => {
    const k = Object.keys(forms).find((s) => e.target.matches(s));
    if (!k) return;
    e.preventDefault();
    try { await forms[k](e.target.elements); toast(T('შენახულია')); await load(); } catch (x) { toast(say(x)); }
  });
  root.addEventListener('click', async (e) => {
    const rep = e.target.closest('[data-repeat]');
    if (rep) {
      const o = me.orders.find((x) => String(x.no) === rep.dataset.repeat);
      const by = Object.fromEntries((await products()).filter((p) => p.available).map((p) => [p.slug, p]));
      const ok = o.items.filter((i) => by[i.slug]);
      ok.forEach((i) => { const p = by[i.slug]; addToCart({ slug: p.slug, name: p.name, ka: p.ka, price: p.price, img: p.img }, i.qty); });
      if (!ok.length) return toast(T('ეს თაიგული ახლა ამოწურულია.'));
      location.href = pre + '/cart/';
      return;
    }
    const del = e.target.closest('[data-del]');
    try {
      if (del) { await api('me/' + del.dataset.del, 'DELETE'); await load(); }
      if (e.target.closest('[data-out-me]')) { await api('auth/logout', 'POST'); await load(); }
      if (e.target.closest('[data-kill]') && confirm(T('ანგარიში, მისამართები და თარიღები სამუდამოდ წაიშლება. გავაგრძელოთ?'))) { await api('me', 'DELETE'); toast(T('ანგარიში წაიშალა')); await load(); }
    } catch (x) { toast(say(x)); }
  });
  load();
})();
