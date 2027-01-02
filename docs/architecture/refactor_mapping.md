# Refactor Mapping

This is the canonical refactor map.

## Current to Target

| Current File | Target Role | Action |
| --- | --- | --- |
| `src/App.jsx` | App composition | Declarative React Router shell with lazy `Navbar` and `OwnerLogin`. |
| `src/index.css` | Tokens and shared styles | Keep, then split only if it becomes difficult to navigate. |
| `src/components/layout/Navbar.jsx` | Route-aware navigation | Lazy-loaded on internal routes; uses `Link`, nested active state (`aria-current`), and imports Barlow Condensed. |
| `src/components/layout/SmoothScroller.jsx` | Lenis & route scroll coordinator | Skips Home and reduced-motion users; dynamically imports Lenis with `autoRaf: true` and coordinates route/hash scrolling. |
| `src/components/ui/Preloader.jsx` | Removed loading overlay | Deleted; add a new intro only when it has measured user value. |
| `src/components/ui/DataOverlay.jsx` | Ambient location/time metadata | Mounted on internal routes only; `Asia/Jakarta` timezone updated once per minute. |
| `src/pages/Home.jsx` | Homepage composition | Uses React Router hash state; lazily mounts `Guestbook` on first visit and keeps it mounted to preserve drafts. |
| `src/data/sections.js` | Menu labels, IDs and hash lookup | Shares order across Home and Navbar; exports `sectionFromHash`. |
| `src/lib/landingMotion.js` | Three.js scene, picking and flight | Loads only on Home with motion and WebGL2; accumulates simulation clock across pauses, guards zero-size resize, and keeps airborne sheets grabbable at capacity. |
| `src/lib/paperWall.js` | Paper geometry and shaders | Transfers sheets from the wall to a separate instanced mesh for flying pages. |
| `src/lib/digitalLight.js` | Hero lighting effects | Generates local textures for blue lightning and floating shards. |
| `public/background/fourth-wall.webp` | Static fallback | Replaces `black-glare.svg` for reduced motion and rendering failures. |
| `public/profile/profile.webp` | Optimized avatar | 200×200 WebP replacing the 584 kB `profile.png`. |
| `src/components/ui/Wordmark.jsx` | Inline wordmark | Moved from `public/caursty.svg` so the document controls reduced motion. |
| `src/pages/Projects.jsx` | Project index & Home panel | Renders published projects from `src/data/projects.js`, or the honest GitHub placeholder while empty. |
| `src/pages/ProjectDetail.jsx` | Project case study | Renders `/projects/:slug` with structured case-study sections and missing-project fallback. |
| `src/pages/Blog.jsx` | Blog index | Shares published list and empty state with Home via `Link`. |
| `src/pages/BlogPost.jsx` | Blog detail | Uses `useParams`, filters `published`, and renders missing-post fallback. |
| `src/pages/Guestbook.jsx` | Embedded guestbook | Lazily loaded Supabase-backed guestbook with inline like Turnstile verification, per-entry reply drafts, captcha resets on failure, and validated dev localStorage fallback. |
| `src/pages/OwnerLogin.jsx` | Private owner access | Lazily loaded unlisted route; authenticates by magic link and exposes controls inline in Guestbook. |
| `src/pages/Resume.jsx` | Resume route | Redirects with a visible fallback link when `VITE_RESUME_URL` is configured, or shows visitor-facing contact fallback. |
| `src/pages/NotFound.jsx` | Application 404 | Catch-all route (`*`) in React Router using `<Link to="/">`. |
| `src/pages/About.jsx` | Legacy brutalist page | Deleted after confirming no imports or links remained. |
| `src/data/projects.js` | Project source data | Empty array scaffold with `getPublishedProjects` and `findPublishedProject` ready for real projects. |
| `src/data/posts.js` | Blog source data | Empty array with `getPublishedPosts` and `findPublishedPost`; route intentionally visible without filler. |
| `src/data/socials.js` | Contact source data | Keep. |
| `src/lib/guestbook.js` | Guestbook transformations | Pure row nesting, local preview helpers, and `parseStoredMessages` validation (covered by `guestbook.test.js`). |
| `src/lib/guestbookApi.js` | Guestbook API boundary | Supabase Auth and RPC calls through lazy `getSupabase()`. |
| `src/lib/supabase.js` | Supabase client loader | Lazy-imports `@supabase/supabase-js` only when configured and needed. |
| `src/lib/viewCounter.js` | Counter adapter | Provider-neutral Abacus helper with `parseViewCount` preserving valid zero values. |
| `index.html` | Document metadata | Absolute `og:image`, `og:url`, canonical URL, Twitter card, and favicon. |
| `.github/workflows/ci.yml` | Continuous integration | Runs `bun install --frozen-lockfile`, `bun test`, `bun run lint`, and `bun run build`. |
| `public/staticwebapp.config.json` | Former deployment fallback | Deleted after migration to Cloudflare Pages built-in SPA fallback. |
| `README.md` | Repository documentation | Vite template replaced with project setup and Cloudflare build details. |

## Approved New Files

```text
src/app/router.jsx
src/app/ScrollManager.jsx
src/pages/ProjectDetail.jsx
src/pages/NotFound.jsx
src/pages/OwnerLogin.jsx
src/lib/api.js
src/lib/guestbookApi.js
src/lib/supabase.js
supabase/migrations/202607120001_guestbook.sql
public/og-image.jpg
public/catur-setyo-ragil-cv.pdf
```

Names of public assets may change, but documentation and links must stay consistent.

## Cleanup Completed

- Removed manual pathname matching and custom click-handler helpers in favor of React Router `<Link>`.
- Removed unused `framer-motion` dependency.
- Removed `.guestbook-reply` dead CSS, duplicate `.work-action` declaration, production `console.assert` block in `src/lib/guestbook.js`, and git tracking of `.impeccable/live/config.json`.
- Replaced 584 kB `public/profile/profile.png` with 200×200 `public/profile/profile.webp`.

## Refactor Order

1. Add React Router and route definitions.
2. Add NotFound and route-aware navigation.
3. Add ScrollManager and correct Lenis integration.
4. Fix metadata and deployment fallback.
5. Add project slug/detail support.
6. Fix Blog and Resume public behavior.
7. Replace guestbook prototype after backend choice.
8. Remove verified legacy files and dependencies.
9. Update status and documentation.

## Rule

Do not combine every item into one large rewrite. Each step must leave the site runnable and verifiable.
