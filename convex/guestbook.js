import { internalMutationGeneric as mutation, internalQueryGeneric as query } from 'convex/server';
import { v } from 'convex/values';
import { entry, like } from './schema';

const owner = 'owner';
const session = (db, digest) => db.query('sessions').withIndex('token', q => q.eq('digest', digest)).unique();
const byId = (db, id) => db.query('entries').withIndex('byId', q => q.eq('id', id)).unique();
const votes = (db, id) => db.query('likes').withIndex('byEntry', q => q.eq('entry_id', id));

async function identify(db, digest) {
  if (!digest) return null;
  const row = await session(db, digest);
  return row && row.expires > Date.now() ? row.user : null;
}

export const read = query({
  args: { digest: v.string(), accessOnly: v.boolean() },
  async handler({ db }, { digest, accessOnly }) {
    const user = await identify(db, digest);
    const access = { isOwner: user === owner, hasSession: !!user };
    if (accessOnly) return access;
    const rows = [];
    for (const item of await db.query('entries').collect()) {
      if (!item.approved && !access.isOwner && item.author_id !== user) continue;
      const active = (await votes(db, item.id).collect()).filter(l => l.active);
      const { id, parent_id, author_name, author_role, body, created_at, owner_liked } = item;
      rows.push({ id, parent_id, author_name, author_role, body, created_at, owner_liked,
        like_count: active.length, liked_by_me: active.some(l => l.user_id === user) });
    }
    return { ...access, rows };
  },
});

export const sendLink = mutation({
  args: { digest: v.string() },
  async handler({ db }, { digest }) {
    const last = await db.query('login').unique();
    if (last && Date.now() - last.sent < 60000) return false;
    const link = { digest, sent: Date.now() };
    if (last) await db.replace(last._id, link);
    else await db.insert('login', link);
    return true;
  },
});

export const start = mutation({
  args: { digest: v.string(), link: v.optional(v.string()), visitor: v.optional(v.string()) },
  async handler({ db }, { digest, link, visitor }) {
    if (link !== undefined) {
      const row = await db.query('login').unique();
      if (!row || !link || row.digest !== link || Date.now() - row.sent >= 600000) return false;
      await db.patch(row._id, { digest: '' });
    } else if (!visitor || visitor === owner) return false;
    if (visitor?.startsWith('legacy:')) {
      const authored = await db.query('entries').withIndex('byAuthor', q => q.eq('author_id', visitor)).first();
      const voted = await db.query('likes').withIndex('byVoter', q => q.eq('user_id', visitor)).first();
      if (!authored && !voted) return false;
    }
    for (const old of await db.query('sessions').withIndex('expiry', q => q.lt('expires', Date.now())).take(20)) {
      await db.delete(old._id);
    }
    await db.insert('sessions', { digest, user: link ? owner : visitor,
      expires: Date.now() + (link ? 1 : 365) * 86400000 });
    return true;
  },
});

export const write = mutation({
  args: { digest: v.string(), op: v.string(), id: v.string(), name: v.string(), body: v.string() },
  async handler({ db }, { digest, op, id, name, body }) {
    const user = await identify(db, digest);
    if (!user) return 'captcha_required';
    if (op === 'logout') {
      await db.delete((await session(db, digest))._id);
      return;
    }
    const now = new Date().toISOString();
    if (op === 'message' || op === 'reply') {
      const reply = op === 'reply';
      if (reply && user !== owner) return 'forbidden';
      if (!body || body.length > (reply ? 220 : 280)) return '22023';
      if (reply) {
        const parent = await byId(db, id);
        if (!parent || parent.parent_id) return '22023';
      } else {
        if (name.length < 2 || name.length > 40) return '22023';
        const last = await db.query('entries').withIndex('byAuthor', q =>
          q.eq('author_id', user).eq('parent_id', null)).order('desc').first();
        if (last && Date.now() - Date.parse(last.created_at) < 60000) return 'P0001';
      }
      await db.insert('entries', { id: crypto.randomUUID(), author_id: user, body, created_at: now,
        author_role: reply ? 'owner' : 'visitor', author_name: reply ? 'caur' : name,
        parent_id: reply ? id : null, approved: true, owner_liked: false });
      return;
    }
    const target = await byId(db, id);
    if (!target || (!target.approved && user !== owner)) return 'forbidden';
    if (op === 'delete' && user === owner) {
      const children = await db.query('entries').withIndex('children', q => q.eq('parent_id', id)).collect();
      for (const item of [...children, target]) {
        for (const vote of await votes(db, item.id).collect()) await db.delete(vote._id);
        await db.delete(item._id);
      }
      return;
    }
    if (op !== 'like') return 'forbidden';
    const previous = await db.query('likes').withIndex('byEntry', q =>
      q.eq('entry_id', id).eq('user_id', user)).unique();
    if (previous && Date.now() - Date.parse(previous.updated_at) < 750) return 'P0001';
    const change = { active: !previous?.active, updated_at: now };
    if (previous) await db.patch(previous._id, change);
    else await db.insert('likes', { entry_id: id, user_id: user, created_at: now, ...change });
    if (user === owner) await db.patch(target._id, { owner_liked: change.active });
  },
});

// One transaction for this small portfolio. Never merge into a live guestbook.
export const importSnapshot = mutation({
  args: { entries: v.array(entry), likes: v.array(like), owner_id: v.union(v.string(), v.null()) },
  async handler({ db }, { entries, likes, owner_id }) {
    if (await db.query('entries').first() || await db.query('likes').first()) throw Error('Destination is not empty');
    const ids = new Map(entries.map(e => [e.id, e]));
    if (ids.size !== entries.length) throw Error('Duplicate entry');
    const actor = id => id === owner_id ? owner : 'legacy:' + id;
    for (const row of entries) {
      const parent = ids.get(row.parent_id);
      if (row.parent_id !== null && (!parent || parent.parent_id !== null || row.author_role !== 'owner')) {
        throw Error('Invalid reply');
      }
      if (row.author_role === 'owner' && row.author_id !== owner_id) throw Error('Check owner ID');
      await db.insert('entries', { ...row, author_id: actor(row.author_id) });
    }
    const seen = new Set();
    for (const row of likes) {
      const key = row.entry_id + ':' + row.user_id;
      if (!ids.has(row.entry_id) || seen.has(key)) throw Error('Invalid like');
      seen.add(key);
      await db.insert('likes', { ...row, user_id: actor(row.user_id) });
    }
    return { entries: entries.length, replies: entries.filter(e => e.parent_id).length,
      likes: likes.length, active: likes.filter(l => l.active).length };
  },
});
