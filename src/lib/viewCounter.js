let pageViews;

export function getSiteViews() {
  // Share one request across Strict Mode, panel changes and Home remounts.
  return pageViews ??= fetchViews();
}

export function parseViewCount(data) {
  const raw = data?.value ?? data?.count ?? data?.visits;
  const count = typeof raw === 'string' && /^\d+$/.test(raw) ? Number(raw) : raw;
  return Number.isSafeInteger(count) && count >= 0 ? count : null;
}

export async function fetchViews({
  fetchImpl = fetch,
  hostname = window.location.hostname,
  customUrl = import.meta.env.VITE_ABACUS_URL,
} = {}) {
  const live = ['caursty.space', 'www.caursty.space'].includes(hostname);
  const url = customUrl ||
    `https://abacus.jasoncameron.dev/${live ? 'hit' : 'get'}/caursty.space/home`;

  try {
    const response = await fetchImpl(url, {
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Counter failed: ${response.status}`);
    const data = await response.json();
    return { count: parseViewCount(data), error: null };
  } catch (error) {
    return { count: null, error: error.message };
  }
}
