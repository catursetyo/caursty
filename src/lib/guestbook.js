export const initialMessages = [];

export function addMessage(messages, entry) {
  const message = sanitize(entry.message, 280);
  const name = sanitize(entry.name, 40) || 'anonymous';
  if (!message) return messages;

  return [
    {
      id: `m${Date.now()}`,
      name,
      message,
      createdAt: new Date().toISOString().slice(0, 10),
      liked: false,
      likes: 0,
      replies: [],
    },
    ...messages,
  ];
}

export function toggleLike(messages, targetId) {
  return messages.map((message) => {
    if (message.id === targetId) return withToggledLike(message);

    return {
      ...message,
      replies: message.replies.map((reply) => (reply.id === targetId ? withToggledLike(reply) : reply)),
    };
  });
}

export function nestEntries(rows) {
  const mapEntry = (row) => ({
    id: row.id,
    name: row.author_name,
    message: row.body,
    createdAt: row.created_at,
    authorRole: row.author_role,
    liked: row.liked_by_me,
    likes: row.like_count,
    ownerLiked: row.owner_liked,
  });

  return rows
    .filter((row) => !row.parent_id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((row) => ({
      ...mapEntry(row),
      replies: rows
        .filter((reply) => reply.parent_id === row.id)
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
        .map(mapEntry),
    }));
}

export function parseStoredMessages(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return initialMessages;
    return parsed
      .map((item) => sanitizeStoredEntry(item, true))
      .filter(Boolean);
  } catch {
    return initialMessages;
  }
}

function sanitizeStoredEntry(item, includeReplies) {
  if (!item || typeof item !== 'object') return null;
  if (typeof item.id !== 'string' || !item.id.trim() || typeof item.message !== 'string') return null;

  const entry = {
    id: item.id,
    name: typeof item.name === 'string' && item.name.trim() ? item.name : 'anonymous',
    message: item.message,
    createdAt: typeof item.createdAt === 'string' ? item.createdAt : '',
    authorRole: item.authorRole === 'owner' ? 'owner' : 'visitor',
    likes: Number.isFinite(item.likes) && item.likes >= 0 ? item.likes : 0,
    liked: Boolean(item.liked),
    ownerLiked: Boolean(item.ownerLiked),
  };

  if (includeReplies) {
    entry.replies = Array.isArray(item.replies)
      ? item.replies.map((reply) => sanitizeStoredEntry(reply, false)).filter(Boolean)
      : [];
  }

  return entry;
}

export async function runRemoteAction(busyRef, id, setBusyId, setStatus, {
  mutate,
  onMutated,
  reload,
  successStatus = '',
  reloadErrorStatus,
  onError,
  onFinally,
}) {
  if (busyRef.current) return false;
  busyRef.current = true;
  setBusyId(id);
  setStatus('');

  let mutated = false;
  let reloaded = false;
  try {
    await mutate();
    mutated = true;
    onMutated?.();
    await reload();
    reloaded = true;
    if (successStatus) setStatus(successStatus);
    return true;
  } catch (error) {
    setStatus(mutated ? reloadErrorStatus : onError(error));
    return false;
  } finally {
    try {
      await onFinally?.({ mutated, reloaded });
    } finally {
      busyRef.current = false;
      setBusyId('');
    }
  }
}

function withToggledLike(item) {
  return {
    ...item,
    liked: !item.liked,
    likes: item.likes + (item.liked ? -1 : 1),
  };
}

function sanitize(value, max) {
  return String(value ?? '').trim().slice(0, max);
}
