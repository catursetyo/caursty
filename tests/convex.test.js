import process from "node:process";
import { expect, test } from 'bun:test';
import { convexTest } from 'convex-test';
import { anyApi } from 'convex/server';
import schema from '../convex/schema';

const api = anyApi.guestbook;
const setup = () => convexTest(schema, {
  './_generated/api.js': () => import('convex/server'),
  './guestbook.js': () => import('../convex/guestbook'),
  './http.js': () => import('../convex/http'),
});
const read = (t, digest = '') => t.query(api.read, { digest, accessOnly: false });
const write = (t, digest, op, id = '') => t.mutation(api.write, { digest, op, id, name: 'caur', body: 'hello' });
const created_at = '2026-07-05T00:00:00Z';
const parent = { id: '1', author_id: 'visitor', author_name: 'Sam', body: 'Hi', created_at,
  parent_id: null, approved: true, owner_liked: true, author_role: 'visitor' };
const reply = { ...parent, id: '2', author_id: 'abc', parent_id: '1', author_role: 'owner', owner_liked: false };
const vote = { entry_id: '1', user_id: 'abc', active: true, created_at, updated_at: created_at };
test('migrated rows preserve historical likes, sessions and owner controls', async () => {
  const t = setup();
  await t.run(async ({ db }) => {
    await db.insert('entries', { ...parent, author_id: 'legacy:visitor' });
    await db.insert('entries', { ...reply, author_id: 'owner' });
    await db.insert('entries', { ...parent, id: '3', approved: false, author_id: 'legacy:visitor' });
    await db.insert('likes', { ...vote, user_id: 'owner' });
    await db.insert('likes', { ...vote, user_id: 'legacy:visitor', active: false });
    await db.insert('sessions', { digest: 'existing', user: 'legacy:visitor', expires: Date.now() + 60000 });
  });
  expect((await read(t, 'existing')).rows).toHaveLength(3);
  await write(t, 'existing', 'like', '1');
  expect((await read(t, 'existing')).rows.find(r => r.id === '1')).toMatchObject({ liked_by_me: true, like_count: 2 });
  const { rows } = await read(t);
  expect(rows).toHaveLength(2);
  expect(rows.find(r => r.id === '1')).toMatchObject({ like_count: 2, created_at, owner_liked: true });
  expect(rows[0]).not.toHaveProperty('author_id');
  expect(await t.mutation(api.sendLink, { digest: 'link' })).toBe(true);
  expect(await t.mutation(api.sendLink, { digest: 'spam' })).toBe(false);
  expect(await t.mutation(api.start, { link: 'link', digest: 'admin' })).toBe(true);
  expect(await t.mutation(api.start, { link: 'link', digest: 'replay' })).toBe(false);
  expect((await read(t, 'admin')).rows).toHaveLength(3);
  await write(t, 'admin', 'like', '1');
  expect((await read(t)).rows.find(r => r.id === '1').owner_liked).toBe(false);
  expect(await write(t, 'admin', 'reply', '2')).toBe('22023');
  await write(t, 'admin', 'reply', '1');
  expect((await read(t)).rows).toHaveLength(3);
  await write(t, 'admin', 'delete', '1');
  expect((await read(t)).rows).toHaveLength(0);
  expect(await t.run(ctx => ctx.db.query('likes').collect())).toEqual([]);
  await write(t, 'admin', 'logout');
  expect((await read(t, 'admin')).isOwner).toBe(false);
});

test('anonymous writes are validated, rate limited and never grant owner privileges', async () => {
  const t = setup();
  expect(await write(t, '', 'message')).toBe('captcha_required');
  await t.mutation(api.start, { digest: 'session', visitor: 'visitor' });
  await write(t, 'session', 'message');
  expect(await write(t, 'session', 'message')).toBe('P0001');
  const [row] = (await read(t)).rows;
  expect(row.author_role).toBe('visitor');
  expect(await write(t, 'session', 'reply', row.id)).toBe('forbidden');
  expect(await write(t, 'session', 'delete', row.id)).toBe('forbidden');
  await write(t, 'session', 'like', row.id);
  expect(await write(t, 'session', 'like', row.id)).toBe('P0001');
  expect((await read(t, 'session')).rows[0]).toMatchObject({ liked_by_me: true, like_count: 1 });
});

test('public HTTP reads need no session and clients cannot forge owner or bypass verification', async () => {
  const t = setup();
  const origin = 'https://caursty.space';
  const old = process.env.SITE_ORIGINS;
  process.env.SITE_ORIGINS = origin;
  const call = data => t.fetch('/guestbook', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  try {
    expect(await (await call({ op: 'read' })).json()).toEqual({ hasSession: false, isOwner: false, rows: [] });
    expect((await call({ op: 'visitor', visitor: 'owner' })).status).toBe(403);
    expect((await call({ op: 'verify', link: 'fake' })).status).toBe(403);
    expect((await call({ op: 'restore', token: 'old' })).status).toBe(400);
    expect((await call({ op: 'message', body: 'test' })).ok).toBe(false);
  } finally {
    if (old === undefined) delete process.env.SITE_ORIGINS;
    else process.env.SITE_ORIGINS = old;
  }
});

test('Turnstile hostname, fixed mailbox, session issuance and single-use email login', async () => {
  const t = setup();
  const origin = 'https://caursty.space';
  const env = { SITE_ORIGINS: origin, EMAIL_FROM: 'guestbook@caursty.space', RESEND_API_KEY: 'test', TURNSTILE_SECRET_KEY: 'test' };
  const saved = Object.fromEntries(Object.keys(env).map(k => [k, process.env[k]]));
  Object.assign(process.env, env);
  const original = globalThis.fetch;
  const sent = [];
  globalThis.fetch = async (url, opts) => {
    if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
      return Response.json({ success: true, hostname: opts.body.get('response') });
    }
    if (url !== 'https://api.resend.com/emails') throw Error('Unexpected network request');
    sent.push(JSON.parse(opts.body));
    return Response.json({});
  };
  const call = (data, key) => t.fetch('/guestbook', {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', Authorization: 'Bearer ' + (key || '') },
    body: JSON.stringify(data),
  });
  try {
    const token = 'caursty.space';
    expect((await call({ op: 'visitor', token: 'other.site' })).status).toBe(403);
    const visitor = await (await call({ op: 'visitor', token })).json();
    expect(await (await call({ op: 'access' }, visitor.key)).json()).toEqual({ hasSession: true, isOwner: false });
    await call({ op: 'login', token, email: 'visitor@example.com' });
    expect(sent).toHaveLength(0);
    await call({ op: 'login', token, email: 'catursetyo26@gmail.com' });
    expect(sent[0].to).toEqual(['catursetyo26@gmail.com']);
    const link = sent[0].text.split('#verify=')[1];
    const owner = await (await call({ op: 'verify', link })).json();
    expect((await (await call({ op: 'access' }, owner.key)).json()).isOwner).toBe(true);
    expect((await call({ op: 'verify', link })).status).toBe(403);
  } finally {
    globalThis.fetch = original;
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
