import { nestEntries } from './guestbook';

const site = import.meta.env.VITE_CONVEX_SITE_URL?.trim().replace(/\/+$/, '');
export const isGuestbookConfigured = Boolean(site);
export const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() || '';
export const isTurnstileConfigured = Boolean(turnstileSiteKey);
const storageKey = 'caursty:session:' + site;
let memoryKey = '';

function session() {
  try {
    return memoryKey || localStorage.getItem(storageKey) || '';
  } catch {
    return memoryKey;
  }
}

function remember(key) {
  memoryKey = '';
  try {
    if (key) localStorage.setItem(storageKey, key);
    else localStorage.removeItem(storageKey);
  } catch {
    memoryKey = key;
  }
}

async function request(op, data = {}, key = session()) {
  if (!site) throw Error('Guestbook unavailable');
  const headers = { 'Content-Type': 'application/json' };
  if (key) headers.Authorization = 'Bearer ' + key;
  const response = await fetch(site + '/guestbook', {
    method: 'POST', headers, body: JSON.stringify({ op, ...data }),
    signal: AbortSignal.timeout(15000), redirect: 'error',
  });
  const result = await response.json();
  if (!response.ok) {
    if (result.code === 'captcha_required' && key && session() === key) remember('');
    throw Object.assign(Error('Guestbook request failed'), { code: result.code });
  }
  if (result.hasSession === false && key && session() === key) remember('');
  return result;
}

export async function fetchGuestbook() {
  const key = session();
  let result;
  try {
    result = await request('read', {}, key);
  } catch (error) {
    if (!key) throw error;
    result = await request('read', {}, '');
    result.accessFailed = true;
  }
  return { messages: nestEntries(result.rows), accessFailed: !!result.accessFailed,
    isOwner: result.isOwner, hasSession: result.hasSession };
}

async function visitorWrite(op, data, token) {
  let key = session();
  if (!key && token) {
    ({ key } = await request('visitor', { token }, ''));
    remember(key);
  }
  return request(op, data, key);
}

export const submitGuestbookMessage = ({ name, message }, token) =>
  visitorWrite('message', { name, body: message }, token);
export const toggleRemoteLike = (id, token) => visitorWrite('like', { id }, token);
export const submitOwnerReply = (id, body) => request('reply', { id, body });
export const deleteGuestbookEntry = id => request('delete', { id });
export const requestOwnerMagicLink = (email, token) => request('login', { email, token }, '');

let verification;
export async function getOwnerAccess() {
  const link = new URLSearchParams(window.location.hash.slice(1)).get('verify');
  if (link) {
    window.history.replaceState(window.history.state, '', window.location.pathname);
    verification = request('verify', { link }, '').then(({ key }) => remember(key))
      .finally(() => { verification = undefined; });
  }
  await verification;
  if (!session()) return { isOwner: false, hasSession: false };
  return request('access');
}

export async function signOutOwner() {
  try {
    await request('logout');
  } catch (error) {
    if (error.code !== 'captcha_required') throw error;
  }
  remember('');
}

export async function hasGuestbookSession(check = () => request('access')) {
  try {
    return (await check())?.hasSession === true;
  } catch {
    return false;
  }
}

export function onOwnerAuthChange(callback) {
  const sync = event => {
    if (!event.key || event.key === storageKey) callback();
  };
  window.addEventListener('storage', sync);
  return () => window.removeEventListener('storage', sync);
}
