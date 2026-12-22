// Outgoing email. Works with whichever is configured: an EMAIL binding, Cloudflare Email Service (CF_ACCOUNT_ID + CF_EMAIL_TOKEN) or Resend (RESEND_API_KEY).
const FROM = 'info@monoflowers.ge';
export const mailEnabled = (env) => !!(env.EMAIL?.send || (env.CF_ACCOUNT_ID && env.CF_EMAIL_TOKEN) || env.RESEND_API_KEY);

export async function sendMail(env, { to, subject, text }) {
  const from = env.MAIL_FROM || FROM;
  if (env.EMAIL?.send) return void (await env.EMAIL.send({ to, from, subject, text }));
  const [url, token, sender] =
    env.CF_ACCOUNT_ID && env.CF_EMAIL_TOKEN
      ? [`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`, env.CF_EMAIL_TOKEN, from]
      : ['https://api.resend.com/emails', env.RESEND_API_KEY, `monoflowers <${from}>`];
  if (!token) throw new Error('mail is not configured');
  const r = await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ to, from: sender, subject, text }) });
  if (!r.ok) throw new Error(`mail ${r.status}`);
}
