let pageViews;

export function getSiteViews() {
  // Share one request across Strict Mode, panel changes and Home remounts.
  return pageViews ??= fetchViews();
}

async function fetchViews() {
  const live = ['caursty.dev', 'www.caursty.dev', 'caursty.space', 'www.caursty.space'].includes(window.location.hostname);
  const url = import.meta.env.VITE_ABACUS_URL ||
    `https://abacus.jasoncameron.dev/${live ? 'hit' : 'get'}/caursty.dev/home`;

  try {
    const response = await fetch(url, {
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Counter failed: ${response.status}`);
    const data = await response.json();
    const raw = data.value ?? data.count ?? data.visits;
    const count = typeof raw === 'string' && /^\d+$/.test(raw) ? Number(raw) : raw;
    return { count: Number.isSafeInteger(count) && count >= 0 ? count : null, error: null };
  } catch (error) {
    return { count: null, error: error.message };
  }
}
