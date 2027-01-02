import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export const entry = v.object({
  id: v.string(), parent_id: v.union(v.string(), v.null()), author_id: v.string(),
  author_name: v.string(), body: v.string(), created_at: v.string(),
  author_role: v.union(v.literal('visitor'), v.literal('owner')),
  approved: v.boolean(), owner_liked: v.boolean(),
});
export const like = v.object({
  entry_id: v.string(), user_id: v.string(), active: v.boolean(),
  created_at: v.string(), updated_at: v.string(),
});

export default defineSchema({
  entries: defineTable(entry).index('byId', ['id']).index('children', ['parent_id'])
    .index('byAuthor', ['author_id', 'parent_id', 'created_at']),
  likes: defineTable(like).index('byVoter', ['user_id']).index('byEntry', ['entry_id', 'user_id']),
  sessions: defineTable({ digest: v.string(), user: v.string(), expires: v.number() })
    .index('token', ['digest']).index('expiry', ['expires']),
  login: defineTable({ digest: v.string(), sent: v.number() }),
});
