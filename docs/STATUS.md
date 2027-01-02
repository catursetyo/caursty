# Current Implementation Status

Reviewed branch: `dev`
Reviewed state: current working tree
Status date: 2027-01-02

This file describes what exists now. It is not a wish list.

## Done

- Convex HTTP actions and private guestbook functions support atomic legacy snapshot import, server-side Turnstile, visitor sessions and one-time owner email links. Production cutover requires operator access.
- Optional restoration of legacy anonymous identities is limited to verified users with matching imported entries or likes. Disable the legacy environment settings after the transition.

- An unused Turnstile configuration re-export was removed.

- Bun 1.4.5 is the local runtime and package manager. The migrated `bun.lock` replaces `package-lock.json`.

- Vite + React + React Router (`react-router-dom`) application with declarative routes, trailing-slash support, nested active states, and native link/modifier-click semantics.
- Tailwind CSS, Lenis (lazy on internal routes), Lucide React, and local `@fontsource` fonts remain installed. Unused `framer-motion` has been removed.
- Project, blog, section, credit, and social content live in `src/data/` modules. `/projects/:slug` and `src/pages/ProjectDetail.jsx` are wired; lists and direct slugs require explicit `published: true` for projects and posts.
- The single-screen home menu and internal navigation share the order About me, Projects, Experience, Achievements, Blog, Guestbook, Contact, Credits.
- Menu panels crossfade in place and only the current panel accepts input. Closing restores focus to the selected link. The guestbook lazily mounts on first visit and stays mounted to preserve drafts when switching sections.
- Experience uses verified study details. Achievements is intentionally empty pending real entries.
- Reloading Home clears the section hash before router initialization and returns to Click to Continue. Direct section links and internal navigation to `/#<section>` open their panels without full page reloads. Each of the seven letters lifts and turns pale blue on hover.
- Home renders The Fourth Wall in Three.js with accumulated simulation time across panel pause/resume, zero-dimension resize guards, and capacity checks limited to wall detachments. Branching blue lightning lights and shakes nearby paper, peeling off two or three sheets before the stack refills. Fragments drift along the wall. Clicking, tapping, dragging or entering the menu removes sheets from the wall and sends them past the camera. Panels pause the scene and wordmark waves. Reduced motion or renderer failure uses the WebP.
- Three.js core is cached separately from the renderer and scene. Both chunks load only for WebGL2 Home with motion enabled.
- The previous poster remains on internal routes and in the social metadata (`https://caursty.space/background/hero-poster.webp` absolute `og:image`, `og:url`, canonical link, Twitter card). Home no longer requests video.
- The profile image is an optimized 200×200 WebP (`public/profile/profile.webp`) used only as a small avatar, not as the background.
- `/#about` opens beside the menu on desktop and replaces it on small screens. About displays the local technology icons from `public/icons/` in the requested stack order.
- Social platform labels use a Basic Latin WOFF2 subset of FiraMono Nerd Font from `public/fonts/`.
- The fixed header (`Navbar`) is lazy-loaded only on internal routes along with its `Barlow Condensed` font.
- Failed Navbar, OwnerLogin or Guestbook imports show a local reload action and preserve the surrounding page.
- Blog is intentionally visible in the hero and primary navigation while its post data remains empty.
- The Projects index and Home panel show the placeholder while `src/data/projects.js` is empty, and render case-study links automatically when published entries are added.
- The hero uses local Poppins Light and Regular with seven Positions outlines in `src/components/ui/Wordmark.jsx`. Only the font weights in use are bundled.
- The homepage stays within the viewport. The bottom-right line shows total visits under the email, or “— visits” without a count.
- About, social links, and guestbook rows share the compact type hierarchy with WCAG 2.2 AA contrast on guestbook timestamps, labels, headers, and message bodies.
- Guestbook fields have visible labels, native limits, keyboard focus, and an `aria-live` submission status.
- The primary guestbook form is collapsed by default and disclosed by an accessible `leave a message` CTA.
- Guestbook Turnstile tokens reset after every remote attempt (success or failure), owner reply drafts are isolated per message, likes without a session show inline Turnstile verification and auto-submit on completion, and local preview handles invalid reads and denied writes. Missing Turnstile for a new visitor or failed access checks keep public messages read-only.
- The guestbook uses a Convex HTTP action for shared messages, likes and one-level replies. No backend SDK loads in the browser.
- Owner access uses a lazy-loaded private `/owner/login` magic-link flow. Owner identity, replies, deletion controls, and the `liked by caur` marker are verified by database functions rather than visitor-submitted names.
- Internal mutations enforce role permissions, rate limits and per-session like deduplication.
- Public reads load near the viewport without creating sessions.
- A failed authenticated read retries without credentials in read-only mode.
- Turnstile protects anonymous session creation and owner magic-link requests when the public site key and server-side secret are configured.
- The fixed preloader has been removed.
- Lenis is disabled on `/` and for reduced-motion users; on internal routes it loads lazily with `autoRaf: true`, supports hash links, and coordinates route scroll resets without conflicting `window.scrollTo` calls.
- Ambient time uses the `Asia/Jakarta` timezone, renders only on internal routes, and updates once per minute.
- Abacus counts the first Home load per document on the configured production hostnames. Local and preview builds read the same count without incrementing it. Zero is preserved.
- Unit tests (`bun test`) cover paper wall physics, hero simulation edge cases, routing/draft filtering, guestbook helpers/storage parsing, and view counter parsing. GitHub Actions CI (`.github/workflows/ci.yml`) runs tests, lint, and build on pushes and pull requests.
- Vite emits HTML with canonical and Open Graph URLs for each public route. React updates them on navigation and marks missing pages and owner login noindex.
- The browser title is `caursty`.
- Unknown application paths render a dedicated NotFound page via React Router, and Cloudflare Pages provides the production SPA fallback.
- Cloudflare Pages builds `main`, publishes `dist/`, and serves `caursty.space` and `www.caursty.space` with SSL.
- `PRODUCT.md` captures the brand register and strategic constraints.

## In Progress

- Real project case-study content (`src/data/projects.js` and screenshots).
- Confirming production write access, owner login, Turnstile and optional Cloudflare crawler protection using the [deployment checklist](konfigurasi.md).
- Social-preview artwork.

## Known Problems

### Content

- Projects are intentionally unpublished until new material is ready (`src/data/projects.js` is empty).
- Blog data (`src/data/posts.js`) and Achievements remain empty pending real entries; Blog routes are intentionally promoted without filler content.

### Guestbook

- Missing Convex configuration enables a local development preview only. Production shows the unavailable state.
- Production still needs a verified transfer from the legacy Supabase database before the frontend switches.
- Tested visitor and owner actions against local Convex. Live CAPTCHA, email delivery, production import and cloud writes remain unverified.

## Next Work

1. Add real project case studies and screenshots to `src/data/projects.js`.
2. Verify direct route loads on the Cloudflare Pages deployment.
3. Add dedicated social-preview artwork.
4. Verify Convex deployment, transferred records, owner email and CAPTCHA.
5. Run final accessibility, performance, and cross-browser audits.

## Blocked Decisions

- Convex HTTP URL, Turnstile secrets and Resend sender configuration per deployment.

## Update Rule

Whenever a task changes actual implementation state, update this file in the same commit. Move items; do not duplicate them across sections.
