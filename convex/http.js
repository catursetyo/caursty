import { anyApi, httpActionGeneric as httpAction, httpRouter } from 'convex/server';

const api = anyApi.guestbook;
const ownerEmail = 'catursetyo26@gmail.com';
const http = httpRouter();
const secret = () => crypto.randomUUID() + crypto.randomUUID();

async function hash(value) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

async function verified(token, hostname) {
  if (!process.env.TURNSTILE_SECRET_KEY || !token || token.length > 2048) return false;
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: token }),
  });
  const result = await response.json();
  return response.ok && result.success && result.hostname === hostname;
}

// Optional transition for existing anonymous visitors only. Never accept a client-supplied user ID.
function legacyConfig() {
  const ref = process.env.LEGACY_SUPABASE_REF;
  const apikey = process.env.LEGACY_SUPABASE_PUBLISHABLE_KEY;
  if (/^[a-z0-9]{20}$/.test(ref || '') && apikey?.startsWith('sb_publishable_')) return { ref, apikey };
}

async function emailLink(ctx, email, origin) {
  if (email.toLowerCase() !== ownerEmail) return;
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) throw Error('Mail unavailable');
  const link = secret();
  if (!await ctx.runMutation(api.sendLink, { digest: await hash(link) })) return;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM, to: [ownerEmail], subject: 'Sign in to caursty',
      text: `Open this one-time link within 10 minutes to sign in:\n${origin}/owner/login#verify=${link}`,
    }),
  });
  if (!response.ok) throw Error('Email failed');
}

const endpoint = httpAction(async (ctx, request) => {
  const origin = request.headers.get('Origin');
  const allowed = (process.env.SITE_ORIGINS || '').split(',').map(s => s.trim());
  if (!origin || !allowed.includes(origin)) return new Response(null, { status: 403 });
  const headers = {
    'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type', Vary: 'Origin', 'Cache-Control': 'no-store',
  };
  if (request.method === 'OPTIONS') return new Response(null, { headers });
  const send = (data, status = 200) => Response.json(data, { status, headers });
  const invalid = () => send({ code: '22023' }, 400);
  if (!request.headers.get('Content-Type')?.startsWith('application/json') ||
      Number(request.headers.get('Content-Length')) > 8192) return invalid();
  const input = await request.json().catch(() => null);
  if (!input || typeof input !== 'object' || Object.values(input).some(v => typeof v !== 'string' || v.length > 2048)) return invalid();
  const { op, token, email = '', link, id = '', name = '', body = '' } = input;
  const bearer = request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9-]{72})$/)?.[1];
  try {
    const digest = bearer ? await hash(bearer) : '';
    if (op === 'read' || op === 'access') {
      const result = await ctx.runQuery(api.read, { digest, accessOnly: op === 'access' });
      if (op === 'read' && !result.hasSession) result.legacy = legacyConfig();
      return send(result);
    }
    if (op === 'restore') {
      const legacy = legacyConfig();
      if (!legacy || !token) return invalid();
      const response = await fetch(`https://${legacy.ref}.supabase.co/auth/v1/user`, {
        headers: { apikey: legacy.apikey, Authorization: 'Bearer ' + token }, redirect: 'error',
      });
      if (!response.ok) return send({ code: 'expired' }, 403);
      const user = await response.json();
      if (user.is_anonymous !== true || !user.id) return send({ code: 'forbidden' }, 403);
      const key = secret();
      const ok = await ctx.runMutation(api.start, { digest: await hash(key), visitor: 'legacy:' + user.id });
      return send(ok ? { key } : {});
    }
    if (op === 'login' || op === 'visitor') {
      if (!await verified(token, new URL(origin).hostname)) return send({ code: 'captcha_required' }, 403);
      if (op === 'login') {
        await emailLink(ctx, email, origin);
        return send({});
      }
    }
    if (op === 'verify' || op === 'visitor') {
      if (op === 'verify' && !link) return invalid();
      const key = secret();
      const ok = await ctx.runMutation(api.start, {
        digest: await hash(key),
        ...(op === 'verify' ? { link: await hash(link) } : { visitor: crypto.randomUUID() }),
      });
      return ok ? send({ key }) : send({ code: 'expired' }, 403);
    }
    if (!['message', 'reply', 'like', 'delete', 'logout'].includes(op)) return invalid();
    const code = await ctx.runMutation(api.write, { digest, op, id, name: name.trim(), body: body.trim() });
    return code ? send({ code }, code === 'P0001' ? 429 : 400) : send({});
  } catch {
    return send({ code: 'unavailable' }, 503);
  }
});
http.route({ path: '/guestbook', method: 'POST', handler: endpoint });
http.route({ path: '/guestbook', method: 'OPTIONS', handler: endpoint });
export default http;
