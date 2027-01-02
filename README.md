# caursty

Catur Setyo Ragil's personal portfolio, built with Vite and React and deployed on Cloudflare Pages.

[Panduan konfigurasi Supabase dan Cloudflare](docs/konfigurasi.md)

## Development

```bash
bun install --frozen-lockfile
cp .env.example .env.local
bun run dev
```

Leave the copied values empty for a browser-only development preview. Shared guestbook writes require these public Supabase and Turnstile values:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY
VITE_TURNSTILE_SITE_KEY
```

The Turnstile secret key belongs only in Supabase Auth's CAPTCHA settings. Never add it to a `VITE_*` variable. Check existing migrations before applying missing ones in filename order.

## Verification

```bash
bun test
bun run lint
bun run build
```

Cloudflare Pages runs `bun install --frozen-lockfile && bun run build` and publishes `dist/`. Production sets `SKIP_DEPENDENCY_INSTALL=1` so Bun handles installation.
