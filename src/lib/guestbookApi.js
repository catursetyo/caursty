import { getSupabase, isSupabaseConfigured } from './supabase';
import { nestEntries } from './guestbook';

export { isSupabaseConfigured };

export async function fetchGuestbook() {
  const supabase = await getSupabase();
  if (!supabase) throw new Error('Guestbook backend is unavailable.');

  const [{ data: rows, error }, owner] = await Promise.all([
    supabase.rpc('get_guestbook_entries'),
    getOwnerAccess().catch(() => null),
  ]);

  if (error) throw error;
  return {
    messages: nestEntries(rows ?? []),
    accessFailed: !owner,
    isOwner: Boolean(owner?.isOwner),
    hasSession: Boolean(owner?.session),
  };
}

export async function submitGuestbookMessage(entry, captchaToken) {
  const supabase = await ensureGuestbookClient(captchaToken);
  const { error } = await supabase.rpc('submit_guestbook_message', {
    p_author_name: entry.name,
    p_body: entry.message,
  });
  if (error) throw error;
}

export async function submitOwnerReply(entryId, body) {
  const supabase = await getSupabase();
  if (!supabase) throw new Error('Guestbook backend is unavailable.');
  const { error } = await supabase.rpc('reply_to_guestbook', {
    p_body: body,
    p_parent_id: entryId,
  });
  if (error) throw error;
}

export async function toggleRemoteLike(entryId, captchaToken) {
  const supabase = await ensureGuestbookClient(captchaToken);
  const { error } = await supabase.rpc('toggle_guestbook_like', { p_entry_id: entryId });
  if (error) throw error;
}

export async function moderateGuestbookEntry(entryId, action) {
  const supabase = await getSupabase();
  if (!supabase) throw new Error('Guestbook backend is unavailable.');
  const { error } = await supabase.rpc('moderate_guestbook_entry', {
    p_action: action,
    p_entry_id: entryId,
  });
  if (error) throw error;
}

export async function requestOwnerMagicLink(email, captchaToken) {
  const supabase = await getSupabase();
  if (!supabase) throw new Error('Owner access is unavailable.');
  if (!captchaToken) throw captchaRequiredError();

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      captchaToken,
      emailRedirectTo: `${window.location.origin}/owner/login`,
      shouldCreateUser: false,
    },
  });
  if (error) throw error;
}

export async function getOwnerAccess() {
  const supabase = await getSupabase();
  if (!supabase) return { isOwner: false, session: null };

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const session = sessionData.session;
  if (!session || session.user.is_anonymous) return { isOwner: false, session };

  const { data: isOwner, error } = await supabase.rpc('is_guestbook_owner');
  if (error) throw error;
  return { isOwner: Boolean(isOwner), session };
}

export async function signOutOwner() {
  const supabase = await getSupabase();
  if (!supabase) return;
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw error;
}

export async function hasGuestbookSession(loadClient = getSupabase) {
  try {
    const supabase = await loadClient();
    if (!supabase) return false;
    const { data, error } = await supabase.auth.getSession();
    return !error && Boolean(data?.session);
  } catch {
    return false;
  }
}

export function onOwnerAuthChange(callback) {
  if (!isSupabaseConfigured) return () => {};
  let active = true;
  let unsubscribe;
  getSupabase()
    .then((supabase) => {
      if (!active || !supabase) return;
      const { data } = supabase.auth.onAuthStateChange(() => callback());
      unsubscribe = () => data.subscription.unsubscribe();
    })
    .catch(() => {});
  return () => {
    active = false;
    unsubscribe?.();
  };
}

async function ensureGuestbookClient(captchaToken) {
  const supabase = await getSupabase();
  if (!supabase) throw new Error('Guestbook backend is unavailable.');

  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (data.session) return supabase;
  if (!captchaToken) throw captchaRequiredError();

  const { error: anonymousError } = await supabase.auth.signInAnonymously({
    options: { captchaToken },
  });
  if (anonymousError) throw anonymousError;
  return supabase;
}

function captchaRequiredError() {
  const error = new Error('Complete the spam verification before continuing.');
  error.code = 'captcha_required';
  return error;
}
