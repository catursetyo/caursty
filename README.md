# caursty

Catur Setyo Ragil's personal portfolio, built with Vite and React and deployed on Cloudflare Pages.

## Development

```bash
bun install --frozen-lockfile
cp .env.example .env.local
bun run dev
```

The guestbook requires these public Supabase and Turnstile values:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY
VITE_TURNSTILE_SITE_KEY
```

The Turnstile secret key belongs only in Supabase Auth's CAPTCHA settings. Never add it to a `VITE_*` variable. Apply all SQL migrations in filename order before deploying the frontend.

## Verification

```bash
bun run lint
bun run build
```

Cloudflare Pages currently uses `npm run build`; configure its build command to `bun run build` and publishes `dist/`.
