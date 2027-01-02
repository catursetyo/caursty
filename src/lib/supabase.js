const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';
export const isSupabaseConfigured = Boolean(url && publishableKey);
export const isTurnstileConfigured = Boolean(turnstileSiteKey);

let clientPromise;

export function getSupabase() {
  if (!isSupabaseConfigured) return Promise.resolve(null);
  return (clientPromise ??= import('@supabase/supabase-js')
    .then(({ createClient }) =>
      createClient(url, publishableKey, {
        auth: {
          autoRefreshToken: true,
          detectSessionInUrl: true,
          persistSession: true,
        },
      })
    )
    .catch((error) => {
      clientPromise = undefined;
      throw error;
    }));
}
