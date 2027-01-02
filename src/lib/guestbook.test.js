import { expect, test } from 'bun:test';
import { addMessage, initialMessages, nestEntries, parseStoredMessages, runRemoteAction, toggleLike } from './guestbook';
import { hasGuestbookSession } from './guestbookApi';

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

test('runRemoteAction blocks concurrent actions and handles sign-out partial reload failure safely', async () => {
  const busyRef = { current: false };
  const busyHistory = [];
  let status = 'stale status';
  const setBusyId = (id) => busyHistory.push(id);
  const setStatus = (next) => {
    status = next;
  };

  let releaseDelete;
  const deleteGate = new Promise((resolve) => {
    releaseDelete = resolve;
  });
  let signOutCalls = 0;

  const first = runRemoteAction(busyRef, 'delete:m1', setBusyId, setStatus, {
    mutate: () => deleteGate,
    reload: async () => {},
    successStatus: 'Message deleted.',
    reloadErrorStatus: 'Message deleted. Refresh to reload messages.',
    onError: () => 'Message could not be deleted. Please retry.',
  });

  // Same-tick concurrent sign-out must be rejected without touching busyId or calling mutate.
  const concurrent = await runRemoteAction(busyRef, 'signout', setBusyId, setStatus, {
    mutate: async () => {
      signOutCalls += 1;
    },
    reload: async () => {},
    successStatus: 'Owner session ended.',
    reloadErrorStatus: 'Owner session ended. Refresh to reload messages.',
    onError: () => 'Could not sign out. Please retry.',
  });

  expect(concurrent).toBe(false);
  expect(signOutCalls).toBe(0);
  expect(busyRef.current).toBe(true);
  expect(busyHistory).toEqual(['delete:m1']);

  releaseDelete();
  expect(await first).toBe(true);
  expect(busyRef.current).toBe(false);
  expect(busyHistory).toEqual(['delete:m1', '']);
  expect(status).toBe('Message deleted.');

  // Sign-out succeeds, then reloadRemote rejects: local session clears and status stays truthful.
  let isOwner = true;
  let hasSession = true;
  const partialSignOut = await runRemoteAction(busyRef, 'signout', setBusyId, setStatus, {
    mutate: async () => {},
    onMutated: () => {
      isOwner = false;
      hasSession = false;
    },
    reload: async () => {
      throw new Error('offline');
    },
    successStatus: 'Owner session ended.',
    reloadErrorStatus: 'Owner session ended. Refresh to reload messages.',
    onError: () => 'Could not sign out. Please retry.',
  });

  expect(partialSignOut).toBe(false);
  expect(isOwner).toBe(false);
  expect(hasSession).toBe(false);
  expect(status).toBe('Owner session ended. Refresh to reload messages.');
  expect(busyRef.current).toBe(false);
});

test('runRemoteAction preserves state on mutation failure and unlocks even if onFinally rejects', async () => {
  const busyRef = { current: false };
  let busyId = '';
  let status = '';
  let mutatedCalled = false;
  let hasSession = true;
  let finallyFlags = null;

  const failedSignOut = await runRemoteAction(busyRef, 'signout', (id) => {
    busyId = id;
  }, (next) => {
    status = next;
  }, {
    mutate: async () => {
      const error = new Error('captcha');
      error.code = 'captcha_required';
      throw error;
    },
    onMutated: () => {
      mutatedCalled = true;
    },
    reload: async () => {},
    reloadErrorStatus: 'Should not be used.',
    onError: (error) => {
      if (error?.code === 'captcha_required') hasSession = false;
      return 'Complete the spam verification before continuing.';
    },
    onFinally: async (flags) => {
      finallyFlags = flags;
    },
  });

  expect(failedSignOut).toBe(false);
  expect(mutatedCalled).toBe(false);
  expect(hasSession).toBe(false);
  expect(status).toBe('Complete the spam verification before continuing.');
  expect(finallyFlags).toEqual({ mutated: false, reloaded: false });
  expect(busyRef.current).toBe(false);
  expect(busyId).toBe('');

  // Even an unexpected rejection in onFinally must release busyRef and busyId.
  await expect(
    runRemoteAction(busyRef, 'message', (id) => {
      busyId = id;
    }, (next) => {
      status = next;
    }, {
      mutate: async () => {},
      reload: async () => {},
      successStatus: 'Message published.',
      reloadErrorStatus: 'Message published. Refresh to reload messages.',
      onError: () => 'error',
      onFinally: async () => {
        throw new Error('cleanup failure');
      },
    }),
  ).rejects.toThrow('cleanup failure');
  expect(busyRef.current).toBe(false);
  expect(busyId).toBe('');
});

test('hasGuestbookSession handles active sessions, errors, and thrown rejections safely', async () => {
  expect(await hasGuestbookSession(async () => null)).toBe(false);
  expect(
    await hasGuestbookSession(async () => ({
      auth: { getSession: async () => ({ data: { session: { user: { id: 'u1' } } }, error: null }) },
    })),
  ).toBe(true);
  expect(
    await hasGuestbookSession(async () => ({
      auth: { getSession: async () => ({ data: { session: null }, error: null }) },
    })),
  ).toBe(false);
  expect(
    await hasGuestbookSession(async () => ({
      auth: { getSession: async () => ({ data: { session: { user: { id: 'u1' } } }, error: new Error('expired') }) },
    })),
  ).toBe(false);
  expect(
    await hasGuestbookSession(async () => ({
      auth: {
        getSession: async () => {
          throw new Error('storage blocked');
        },
      },
    })),
  ).toBe(false);
  expect(
    await hasGuestbookSession(async () => {
      throw new Error('chunk failed');
    }),
  ).toBe(false);
});
