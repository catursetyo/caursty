# caursty

Catur Setyo Ragil's personal portfolio, built with Vite and React and deployed on Cloudflare Pages.

[Panduan migrasi ke Convex dan konfigurasi Cloudflare](docs/konfigurasi.md)

## Development

```bash
bun install --frozen-lockfile
cp .env.example .env.local
bun run dev
```

Leave the copied values empty for a browser-only development preview. Shared guestbook writes require these public Convex and Turnstile values:

```text
VITE_CONVEX_SITE_URL
VITE_TURNSTILE_SITE_KEY
```

Keep Turnstile and Resend secrets in Convex. Use the HTTP Actions URL ending in `.convex.site`. Follow the migration checklist before switching the site. Deploy Convex functions separately from the Pages frontend.

## Verification

```bash
bun test
bun run lint
bun run build
```

Cloudflare Pages runs `bun install --frozen-lockfile && bun run build` and publishes `dist/`. Production sets `SKIP_DEPENDENCY_INSTALL=1` so Bun handles installation.
