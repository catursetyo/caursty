import { expect, test } from 'bun:test';
import { addMessage, initialMessages, nestEntries, parseStoredMessages, toggleLike } from './guestbook';

test('addMessage trims, caps length, falls back to anonymous, and ignores blank messages', () => {
  expect(addMessage([], { name: '  ', message: '   ' })).toEqual([]);
  const added = addMessage([], { name: '   ', message: '  hello world  ' });
  expect(added).toHaveLength(1);
  expect(added[0].name).toBe('anonymous');
  expect(added[0].message).toBe('hello world');
  expect(added[0].replies).toEqual([]);

  const long = addMessage([], { name: 'a'.repeat(60), message: 'b'.repeat(400) });
  expect(long[0].name).toHaveLength(40);
  expect(long[0].message).toHaveLength(280);
});

test('toggleLike updates top-level messages and nested replies without mutating unknown IDs', () => {
  const seed = [
    {
      id: 'm1',
      name: 'visitor',
      message: 'hi',
      liked: false,
      likes: 0,
      replies: [{ id: 'r1', name: 'caur', message: 'thanks', liked: false, likes: 2 }],
    },
  ];

  const likedMessage = toggleLike(seed, 'm1');
  expect(likedMessage[0].liked).toBe(true);
  expect(likedMessage[0].likes).toBe(1);

  const likedReply = toggleLike(likedMessage, 'r1');
  expect(likedReply[0].replies[0].liked).toBe(true);
  expect(likedReply[0].replies[0].likes).toBe(3);

  const unlikedMessage = toggleLike(likedReply, 'm1');
  expect(unlikedMessage[0].liked).toBe(false);
  expect(unlikedMessage[0].likes).toBe(0);

  const unknown = toggleLike(unlikedMessage, 'missing');
  expect(unknown).toEqual(unlikedMessage);
});

test('nestEntries sorts parents newest-first and nests replies oldest-first', () => {
  const nested = nestEntries([
    { id: 'r2', parent_id: 'p1', author_name: 'caur', body: 'second reply', created_at: '2026-07-12T02:00:00Z', author_role: 'owner', liked_by_me: false, like_count: 1, owner_liked: false },
    { id: 'p1', parent_id: null, author_name: 'first', body: 'older', created_at: '2026-07-12T00:00:00Z', author_role: 'visitor', liked_by_me: true, like_count: 2, owner_liked: true },
    { id: 'r1', parent_id: 'p1', author_name: 'caur', body: 'first reply', created_at: '2026-07-12T01:00:00Z', author_role: 'owner', liked_by_me: false, like_count: 0, owner_liked: false },
    { id: 'p2', parent_id: null, author_name: 'second', body: 'newer', created_at: '2026-07-12T03:00:00Z', author_role: 'visitor', liked_by_me: false, like_count: 0, owner_liked: false },
  ]);

  expect(nested.map((entry) => entry.id)).toEqual(['p2', 'p1']);
  expect(nested[1].replies.map((reply) => reply.id)).toEqual(['r1', 'r2']);
  expect(nested[1].ownerLiked).toBe(true);
});

test('parseStoredMessages handles non-array, malformed, and invalid localStorage payloads safely', () => {
  expect(parseStoredMessages(null)).toEqual(initialMessages);
  expect(parseStoredMessages('{bad json')).toEqual(initialMessages);
  expect(parseStoredMessages('{"not":"an array"}')).toEqual(initialMessages);
  expect(parseStoredMessages('"string"')).toEqual(initialMessages);
  expect(parseStoredMessages('123')).toEqual(initialMessages);

  const sanitized = parseStoredMessages(JSON.stringify([
    null,
    { id: '', message: 'blank id' },
    { id: 42, message: 'bad id' },
    {
      id: 'ok',
      name: '  ',
      message: 'valid',
      createdAt: {},
      likes: -5,
      replies: [
        null,
        'not-an-object',
        { id: 7, message: 'bad reply' },
        { id: 'r1', message: 'good reply', createdAt: { bad: true }, likes: 'NaN', authorRole: 'owner', replies: [{ id: 'nested' }] },
      ],
    },
  ]));
  expect(sanitized).toEqual([
    {
      id: 'ok',
      name: 'anonymous',
      message: 'valid',
      createdAt: '',
      authorRole: 'visitor',
      likes: 0,
      liked: false,
      ownerLiked: false,
      replies: [
        {
          id: 'r1',
          name: 'anonymous',
          message: 'good reply',
          createdAt: '',
          authorRole: 'owner',
          likes: 0,
          liked: false,
          ownerLiked: false,
        },
      ],
    },
  ]);
});
