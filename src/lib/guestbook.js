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
      .filter((item) => item && typeof item === 'object' && typeof item.id === 'string' && typeof item.message === 'string')
      .map((item) => ({
        ...item,
        name: typeof item.name === 'string' && item.name ? item.name : 'anonymous',
        likes: Number.isFinite(item.likes) ? item.likes : 0,
        liked: Boolean(item.liked),
        replies: Array.isArray(item.replies) ? item.replies : [],
      }));
  } catch {
    return initialMessages;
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
