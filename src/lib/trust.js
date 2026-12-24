// Promises, reviews and other facts that only the shop can give. They are filled in at /admin → პარამეტრები → „ნდობა“.
// Until a text is filled in, the live site shows nothing in its place; the test site shows a clearly marked box instead.
import { esc } from './util.js';

// key: [name, what is needed]. The admin form and the list on the test site are built from this.
export const TRUST = {
  payment: ['გადახდის გზები', 'როგორ იხდის მყიდველი: ნაღდი, ბარათი, გადარიცხვა. შეუძლია თუ არა უცხოეთიდან გადახდა.'],
  photo: ['ფოტო მიტანამდე', 'უგზავნი თუ არა მყიდველს მზა თაიგულის ფოტოს, სანამ კურიერი წაიღებს.'],
  fresh: ['დაზიანებული ყვავილი', 'რას აკეთებ, თუ თაიგული დაზიანებული მივიდა ან მალე დაჭკნა: შეცვლა, ვადა, ფოტოს გამოგზავნა.'],
  refund: ['შეცვლა და გაუქმება', 'რამდენი ხნით ადრე შეიძლება შეკვეთის შეცვლა ან გაუქმება და როგორ ბრუნდება თანხა.'],
  team: ['ფლორისტი და გამოცდილება', 'ვინ კრავს თაიგულებს, რამდენი წელია მუშაობს მაღაზია, სწავლება ან ჯილდო, თუ არის.'],
};
export const REVIEWS_NEED = ['მყიდველების შეფასებები', 'ორი ან სამი ნამდვილი შეფასება, ავტორის თანხმობით: ტექსტი, სახელი და სად დაიწერა.'];
export const RATING_NEED = ['რეიტინგი', 'ნამდვილი რეიტინგი, შეფასებების რაოდენობა და ბმული, სადაც მათი ნახვა შეიძლება (მაგალითად, Google Maps).'];

const LANG = ['ka', 'en', 'ru'];
const text = (v, n) => String(v ?? '').trim().slice(0, n);

export function cleanTrust(b) {
  const out = {};
  for (const k of Object.keys(TRUST)) {
    const v = b?.[k] || {};
    out[k] = Object.fromEntries(LANG.map((l) => [l, text(v[l], 600)]));
  }
  out.reviews = (Array.isArray(b?.reviews) ? b.reviews : [])
    .map((x) => ({ text: text(x?.text, 400), name: text(x?.name, 60), source: text(x?.source, 60) }))
    .filter((x) => x.text && x.name)
    .slice(0, 6);
  const r = b?.rating || {};
  const score = Number(String(r.score ?? '').replace(',', '.'));
  const count = Math.floor(Number(r.count));
  const url = /^https:\/\/[^\s"'<>]+$/.test(text(r.url, 300)) ? text(r.url, 300) : '';
  out.rating = score > 0 && score <= 5 && count > 0 && url ? { score: Math.round(score * 10) / 10, count, url } : { score: '', count: '', url };
  return out;
}

// The shop's own text in the page's language; empty when it has not been written yet.
export const promise = (s, key) => s.trust?.[key]?.[s.lang] || '';

export const gap = (s, key, [name, need]) =>
  s.preview ? `<div class="gap" lang="ka" data-gap="${key}"><b>ჩასანაცვლებელი: ${esc(name)}</b><span>${esc(need)}</span></div>` : '';

export const promiseHtml = (s, key) => {
  const v = promise(s, key);
  return v ? `<p>${esc(v)}</p>` : gap(s, key, TRUST[key]);
};
