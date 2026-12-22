// Account and privacy pages. The account page is a shell; public/assets/account.js fills it from /api/me.
import { html, esc, phoneHref } from './lib/util.js';
import { layout } from './lib/layout.js';

export function accountPage(s) {
  const { t } = s;
  const body = `<div class="wrap narrow account" data-account><h1 class="page-h">${t('ჩემი ანგარიში')}</h1><p class="muted">${t('იტვირთება…')}</p></div>`;
  return html(layout(s, { title: t('ჩემი ანგარიში'), path: '/account/', body, noindex: true, script: 'account.js', search: false }), { headers: { 'cache-control': 'no-store' } });
}

const TEXT = {
  ka: [
    ['რას ვინახავთ', ['შეკვეთისას: სახელს, ტელეფონს, მისამართს, მიმღების ტელეფონს, მიტანის დროს, ბარათის ტექსტს, შენიშვნასა და შეკვეთის შიგთავსს.', 'ანგარიშში: ელფოსტას, სახელს, ტელეფონს, შენახულ მისამართებს, რჩეულებს, შეკვეთების ისტორიასა და შენ მიერ დამატებულ თარიღებს.', 'ბარათის ნომერს საიტი არ ითხოვს და არ ინახავს.']],
    ['რისთვის', ['შეკვეთის შესასრულებლად და მასზე დასაკავშირებლად.', 'ანგარიშში შესასვლელად და ისტორიის საჩვენებლად.', 'თარიღების შესახსენებლად, მხოლოდ თუ ამაზე თანხმობა მოგვეცი. გამორთვა ნებისმიერ დროს შეგიძლია.']],
    ['ვის გადაეცემა', ['საიტი და მონაცემთა ბაზა Cloudflare-ის სერვერებზე მუშაობს.', 'შეკვეთის შეტყობინება WhatsApp-ით იგზავნება, თუ მას თავად გაგზავნი.', 'Google-ით შესვლისას Google-იდან ვიღებთ მხოლოდ ელფოსტასა და სახელს.', 'მონაცემებს არ ვყიდით.']],
    ['Cookie და ტელეფონის მეხსიერება', ['Cookie მხოლოდ ანგარიშში შესვლისთვის გვჭირდება. კალათა, რჩეულები და შეკვეთის ფორმა შენს მოწყობილობაში ინახება.']],
    ['წაშლა', ['ანგარიშს თავად წაშლი ანგარიშის გვერდიდან. დასრულებული შეკვეთებიდან მაშინვე იშლება სახელი, ტელეფონი, მისამართი და ტექსტები, მიმდინარედან კი დასრულებისთანავე. რჩება მხოლოდ შეკვეთის შიგთავსი, თარიღი და თანხა.', 'თუ ანგარიშის გარეშე შეუკვეთე, მოგვწერე და მონაცემებს წავშლით.']],
  ],
  en: [
    ['What we store', ['With an order: name, phone, address, recipient’s phone, delivery time, card message, note and what you ordered.', 'In your account: email, name, phone, saved addresses, favourites, order history and the dates you add.', 'The site does not ask for or store card numbers.']],
    ['Why', ['To fulfil your order and contact you about it.', 'To sign you in and show your history.', 'To remind you about dates, only if you agreed. You can turn this off at any time.']],
    ['Who receives it', ['The site and its database run on Cloudflare servers.', 'The order message goes through WhatsApp if you choose to send it.', 'If you sign in with Google, we receive only your email and name from Google.', 'We do not sell your data.']],
    ['Cookies and device storage', ['We use a cookie only to keep you signed in. The cart, favourites and order form are kept on your device.']],
    ['Deletion', ['You can delete your account on the account page. Name, phone, address and texts are removed from finished orders at once, and from open orders as soon as they are finished. Only the order contents, date and total remain.', 'If you ordered without an account, write to us and we will delete your data.']],
  ],
  ru: [
    ['Что мы храним', ['При заказе: имя, телефон, адрес, телефон получателя, время доставки, текст открытки, примечание и состав заказа.', 'В аккаунте: эл. почту, имя, телефон, сохранённые адреса, избранное, историю заказов и добавленные вами даты.', 'Номера карт сайт не запрашивает и не хранит.']],
    ['Зачем', ['Чтобы выполнить заказ и связаться с вами.', 'Чтобы вы могли войти и видеть историю.', 'Чтобы напоминать о датах — только с вашего согласия. Отключить можно в любой момент.']],
    ['Кому передаём', ['Сайт и база данных работают на серверах Cloudflare.', 'Сообщение с заказом уходит через WhatsApp, если вы сами его отправите.', 'При входе через Google мы получаем только эл. почту и имя.', 'Мы не продаём данные.']],
    ['Cookie и память устройства', ['Cookie нужен только для входа в аккаунт. Корзина, избранное и форма заказа хранятся на вашем устройстве.']],
    ['Удаление', ['Аккаунт можно удалить на странице аккаунта. Имя, телефон, адрес и тексты сразу удаляются из завершённых заказов, а из текущих — как только они завершатся. Остаются только состав заказа, дата и сумма.', 'Если вы заказывали без аккаунта, напишите нам, и мы удалим данные.']],
  ],
};
export function privacyPage(s) {
  const { t } = s;
  const body = `<div class="wrap narrow"><h1 class="page-h">${t('კონფიდენციალურობა')}</h1><div class="prose">${TEXT[s.lang].map(([h, list]) => `<h2>${esc(h)}</h2><ul>${list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}
<h2>${t('კონტაქტი')}</h2><p>${esc(s.name)}, ${esc(s.address)}. <a href="${esc(phoneHref(s))}">${esc(s.phone)}</a>${s.email ? `, <a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ''}</p></div></div>`;
  return html(layout(s, { title: t('კონფიდენციალურობა'), path: '/privacy/', body }));
}
