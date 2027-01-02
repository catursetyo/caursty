# ADR 006 — Deploy with Cloudflare Pages

Status: Accepted

## Context

The portfolio is a static Vite application. Its host needs Git-based builds, public build-time variables, custom domains, and SPA route fallback without a separate runtime.

## Decision

Use Cloudflare Pages. Run `bun install --frozen-lockfile && bun run build`, with `SKIP_DEPENDENCY_INSTALL=1` in production, publish `dist/`, and use Pages' built-in SPA fallback. Keep Supabase as the independent guestbook backend.

## Consequences

- Deployment configuration lives in Cloudflare rather than a repository workflow.
- Vite outputs public route HTML for non-JavaScript previews and a noindex owner login page. Unmatched paths still use the SPA fallback.
- `caursty.space` and `www.caursty.space` are managed through Cloudflare DNS.
- No host-specific fallback file or deployment dependency is required in the repository.
- Automated-crawler filtering and Turnstile widgets are configured in the Cloudflare dashboard; their server-side secrets never enter the Vite build.

## Revisit When

Revisit only if measured platform limits or availability problems affect the portfolio.
