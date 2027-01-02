# Current State Audit

Reviewed branch: `dev`
Reviewed state: current working tree
Reviewed date: 2027-01-02

## Existing Stack

- Vite and React.
- React Router (`react-router-dom`).
- Tailwind CSS.
- Lenis (dynamically imported on internal routes when reduced motion is off).
- Lucide React.
- Local `@fontsource` fonts (Space Grotesk, Poppins, Inter, DM Sans, and lazy Barlow Condensed on internal routes) plus Basic Latin FiraMono Nerd Font subset.
- Three.js (dynamically imported on Home for the 3D paper wall hero).
- Supabase JS (dynamically imported when Supabase is configured).

## Existing Product Areas

- Single-viewport interactive Home with opening screen, Three.js paper wall hero (`public/background/fourth-wall.webp` fallback), and eight hash-driven panels (`about`, `projects`, `experience`, `achievements`, `blog`, `guestbook`, `contact`, `credits`).
- Projects index (`/projects`) and case-study route (`/projects/:slug`) backed by `src/data/projects.js`, currently rendering an honest GitHub placeholder until real entries are published.
- Blog index (`/blog`) and article route (`/blog/:slug`) backed by `src/data/posts.js`, filtering out unpublished drafts; intentionally visible while empty.
- Resume route (`/resume`) with automatic redirect + visible fallback link when `VITE_RESUME_URL` is set, and visitor-facing fallback copy otherwise.
- Contact/social data (`src/data/socials.js`) and `/contact` route.
- Lazy-loaded Supabase-backed guestbook with inline Turnstile verification for likes, isolated per-entry owner reply drafts, captcha resets on failure, and a validated development-only localStorage fallback.
- Unlisted `/owner/login` magic-link route.
- Provider-neutral Abacus visit counter helper (`src/lib/viewCounter.js`).
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) running `bun test`, `bun run lint`, and `bun run build`.

## Strengths

- React Router handles route matching, trailing slashes, nested active states, modifier/middle-click semantics, and 404 fallback cleanly.
- Initial JavaScript bundle is code-split: `@supabase/supabase-js`, `Guestbook`, `OwnerLogin`, `Navbar` (`Barlow Condensed`), `Lenis`, and `Three.js` load lazily only when needed.
- Unused `framer-motion` dependency was removed and the avatar was optimized to a 200×200 WebP (`public/profile/profile.webp`).
- Three.js hero simulation accumulates `dt` cleanly across panel pause/resume, guards zero-size resize, and keeps airborne sheets grabbable at capacity.
- Guestbook metadata and body copy meet WCAG 2.2 AA contrast targets; desktop, tablet, mobile, keyboard focus, and reduced-motion paths are handled explicitly.
- Unit tests (`bun test`) cover paper wall math, hero simulation edge cases, routing/draft filtering, guestbook state/storage parsing, and visit counter parsing.
- Open Graph metadata uses absolute `https://caursty.space/...` URLs and Cloudflare Pages serves SPA fallback cleanly.

## Remaining Weaknesses

### Product

- Real project entries (`src/data/projects.js`), screenshots, and case-study copy are still pending owner material.
- Blog (`src/data/posts.js`) and Achievements remain empty pending real verified entries.
- Final public CV PDF or `VITE_RESUME_URL` is not yet configured.
- Production Supabase migrations, Turnstile keys, and Cloudflare crawler rule still require remote activation and verification.

### Design & Verification

- Dedicated social-preview artwork (`og:image`) still uses `hero-poster.webp`.
- Full cross-browser and screen-reader audits remain manual.
- Production Lighthouse measurements have not been recorded yet.

## Keep

- Vite + React + React Router.
- Single-viewport menu-driven homepage with Three.js paper wall and WebP fallback.
- Lazy loading for optional or route-scoped code (`three`, `@supabase/supabase-js`, `lenis`, `Guestbook`, `Navbar`).
- Local data modules and honest empty/placeholder states without fabricated content.
- Accessible focus, WCAG 2.2 AA contrast, and reduced-motion paths.

## Change Next

- Publish real project case studies in `src/data/projects.js` with verified screenshots and links.
- Configure the final public resume file or `VITE_RESUME_URL`.
- Add dedicated social-preview artwork.
- Activate and verify Supabase guestbook migrations, Turnstile keys, and Cloudflare WAF rule in production.
- Publish the first real blog note or technical write-up when ready.
