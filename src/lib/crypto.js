const enc = new TextEncoder();
export const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}
export const sha256 = async (msg) => b64u(await crypto.subtle.digest('SHA-256', enc.encode(msg)));
export const randomToken = (n = 32) => b64u(crypto.getRandomValues(new Uint8Array(n)));
export function safeEq(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
// Sessions are signed with SESSION_SECRET; without it, with a key derived from the password (changing the password signs everyone out).
export const secretKey = (env) => (env.SESSION_SECRET && String(env.SESSION_SECRET).length >= 16 ? env.SESSION_SECRET : 'mf-session:' + env.ADMIN_PASSWORD);
