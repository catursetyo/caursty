# Dependency Rules

## Current Dependencies to Keep

- `react`
- `react-dom`
- `react-router-dom`
- `vite`
- `tailwindcss`
- `lenis` (dynamically imported on internal routes when reduced motion is off)
- `lucide-react`
- `@fontsource/space-grotesk`
- `@fontsource/barlow-condensed` (loaded only by internal-route `Navbar`)
- `@fontsource/inter`
- `@fontsource/poppins`
- `@fontsource/dm-sans`
- `@supabase/supabase-js` (dynamically imported when Supabase is configured)
- `three` (dynamically imported for the 3D hero background only, with static WebP fallback)

## Removed Dependencies

- `framer-motion`: removed after verifying zero imports across `src/`.

## Approved Scope Notes

### `three`

Approved only for the 3D hero background. Keep the renderer in the dynamically imported Home effect and retain the static WebP fallback.

### `@supabase/supabase-js`

Approved because the guestbook uses Supabase anonymous Auth, owner magic links, session changes, and PostgreSQL RPC calls. Loaded lazily through `src/lib/supabase.js`; no service-role secret is shipped to the browser.

### `react-router-dom`

Used for declarative route matching, nested slug routes, active navigation, trailing-slash normalization, not-found handling, and native link/history semantics.

## Avoid in V1

- Next.js migration.
- Full UI kits.
- Shadcn registry adoption.
- GSAP.
- WebGL frameworks outside the approved hero exception.
- CMS packages.
- Global state libraries.
- Form libraries for the small current forms.
- Large validation libraries unless backend and frontend schemas genuinely need shared validation.
- Analytics suites that add cookies or privacy obligations without clear benefit.

## External Services

Allowed:

- Database/API provider for guestbook.
- Optional counting service.
- Static hosting for CV and social preview.
- Deployment platform functions.

Rules:

- Prefer plain `fetch` when the service has a simple browser-safe REST API.
- Use an SDK only when it materially reduces security risk or implementation complexity.
- Provider admin or service-role secrets remain server-side.
- Every external integration must have a fallback.

## New Dependency Checklist

A dependency may be added only when:

- Existing code cannot solve the problem cleanly.
- The feature is part of the current roadmap.
- The package is actively maintained.
- The package size and browser impact are acceptable.
- It removes more complexity than it adds.
- It is used immediately.
- Documentation and lockfile are updated.
- Build and lint pass.

## Update Rules

- Do not upgrade unrelated dependencies during a focused feature task.
- Do not perform major-version upgrades without reading migration notes.
- Keep dependency changes in a clear commit or change set.
- Record architecture-changing additions in `docs/decisions/`.

## Font Rules

- Use local `@fontsource` packages; do not duplicate them with remote font requests.
- Space Grotesk remains the route-level display family. The homepage uses Poppins Latin 300 and 400 to match the approved menu and caption proportions. Positions is used only for the seven inline wordmark outlines.
- Barlow Condensed, Inter, and DM Sans are approved for the section-specific roles documented in `docs/design/design_system.md` because the user-supplied Figma frame depends on those distinct proportions.
- Import only the Latin subset and weights used by the implementation.
- Add another family only when a documented visual need cannot be met with the approved set.
