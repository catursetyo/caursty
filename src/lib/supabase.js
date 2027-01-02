function configured(value, placeholder) {
  return value?.trim() === placeholder ? '' : value?.trim() || '';
}

const url = configured(import.meta.env.VITE_SUPABASE_URL, 'https://your-project.supabase.co');
const publishableKey = configured(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, 'your-publishable-key');

export const turnstileSiteKey = configured(import.meta.env.VITE_TURNSTILE_SITE_KEY, 'your-public-turnstile-site-key');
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
