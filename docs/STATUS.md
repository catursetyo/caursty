# Current Implementation Status

Reviewed branch: `dev`
Reviewed state: current working tree
Status date: 2027-01-02

This file describes what exists now. It is not a wish list.

## Done

- An unused Turnstile configuration re-export was removed.

- Bun 1.4.5 is the local runtime and package manager. The migrated `bun.lock` replaces `package-lock.json`.

- Vite + React application remains intact.
- Tailwind CSS, Framer Motion, Lenis, Lucide React, and local Space Grotesk remain installed.
- Blog and social content live in `src/data/` modules.
- The single-screen home menu and internal navigation share the order About me, Projects, Experience, Achievements, Blog, Guestbook, Contact, Credits. Resume remains available at `/resume`.
- Menu panels crossfade in place and only the current panel accepts input. Closing restores focus to the selected link. The guestbook keeps its draft when switching sections.
- Experience uses verified study details. Achievements is intentionally empty pending real entries.
- Reloading Home returns to Click to Continue. Direct section links open their panels. Each of the seven letters lifts and turns pale blue on hover.
- Home renders The Fourth Wall in Three.js. Branching blue lightning lights and shakes nearby paper, peeling off two or three sheets before the stack refills. Fragments drift along the wall. Clicking, tapping, dragging or entering the menu removes sheets from the wall and sends them past the camera. Panels pause the scene and wordmark waves. Reduced motion or renderer failure uses the WebP.
- The previous poster remains on internal routes and in the social metadata. Home no longer requests video.
- The profile image is used only as a small avatar, not as the background.
- `/#about` opens beside the menu on desktop and replaces it on small screens. About displays the local technology icons from `public/icons/` in the requested stack order.
- Social platform labels use a Basic Latin WOFF2 subset of FiraMono Nerd Font from `public/fonts/`.
- The fixed header appears only on internal routes.
- Blog is intentionally visible in the hero and primary navigation while its post data remains empty.
- The Projects index shows the same placeholder as Home. Project entries, screenshots and unused background videos have been removed.
- The hero uses local Poppins Light and Regular with seven Positions outlines in `src/components/ui/Wordmark.jsx`. The fixed header uses Barlow Condensed. Only the font weights in use are bundled.
- The homepage stays within the viewport. The bottom-right line shows total visits under the email, or “— visits” without a count.
- About, social links, and guestbook rows now share the compact type hierarchy and restrained opacity treatment from the approved landing frame.
- Guestbook fields have visible labels, native limits, keyboard focus, and an `aria-live` submission status.
- The primary guestbook form is collapsed by default and disclosed by an accessible `leave a message` CTA.
- Supabase guestbook migrations now provide immediately published shared messages, anonymous likes, and one-level owner replies when public Supabase credentials are configured.
- Owner access uses a private `/owner/login` magic-link flow. Owner identity, replies, deletion controls, and the `liked by caur` marker are verified by database functions rather than visitor-submitted names.
- Direct table access is revoked; browser writes use validated RPC functions and anonymous Supabase Auth identities for rate limiting and like deduplication.
- Public guestbook reads use a narrowly granted `anon` RPC without creating anonymous Auth users and load only near the viewport.
- Anonymous owner checks are skipped, and owner-verification failures degrade to read-only rather than hiding loaded messages.
- Turnstile protects anonymous session creation and owner magic-link requests when the public site key and server-side secret are configured.
- The fixed preloader has been removed.
- Lenis skips reduced-motion users, supports hash links, and cancels its animation frame on cleanup.
- Ambient time uses the `Asia/Jakarta` timezone and updates once per minute.
- Abacus counts the first Home load per document on the configured production hostnames. Local and preview builds read the same count without incrementing it. Zero is preserved.
- Basic title, description, theme color, and Open Graph metadata are configured.
- The browser title is `caursty`.
- Unknown application paths render a dedicated NotFound page, and Cloudflare Pages provides the production SPA fallback.
- Cloudflare Pages builds `main`, publishes `dist/`, and serves `caursty.space` and `www.caursty.space` with SSL.
- The resume fallback is visitor-facing rather than developer-facing.
- `PRODUCT.md` captures the brand register and strategic constraints.

## In Progress

- React Router migration.
- Project case-study routes and contribution details.
- Final resume PDF or public URL.
- Applying the latest public-read migration and configuring Supabase Turnstile plus the Cloudflare crawler rule in production.
- Social-preview artwork.

## Known Problems

### Routing

- Routing still uses `window.location.pathname`, `pushState`, and manual matching.
- Some older page-level links still intercept modifier-click.

### Content

- Projects are intentionally unpublished until new material is ready.
- Blog data is empty; its routes are intentionally promoted without filler content.
- The real resume file is not configured.

### Guestbook

- No local `.env` is configured, so `localStorage` is available only during Vite development; production renders an unavailable state when Supabase is missing.
- The new public-read migration, Turnstile keys, and Cloudflare crawler rule still need to be applied and verified against remote services; repository changes alone do not activate them.
- CAPTCHA and provider-level Auth rate limits still need production configuration in Supabase.

## Next Work

1. Replace manual routing with React Router.
2. Add one complete project case study and `/projects/:slug`.
3. Verify direct route loads on the Cloudflare Pages deployment.
4. Add the final public resume file.
5. Add the final social-preview image.
6. Apply the guestbook migration and configure Supabase Auth, redirect URLs, and production CAPTCHA.
7. Run final accessibility, performance, and cross-browser audits.

## Blocked Decisions

- Supabase project URL and publishable key for each deployment environment.
- Final CV file name and public path.

## Update Rule

Whenever a task changes actual implementation state, update this file in the same commit. Move items; do not duplicate them across sections.
