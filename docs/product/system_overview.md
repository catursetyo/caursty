# System Overview

## Current Application

The current application is a Vite + React single-page application.

Important files:

- `src/App.jsx`: React Router shell (`BrowserRouter`, `Routes`, `Route`) with lazy `Navbar` and `OwnerLogin`.
- `src/pages/Home.jsx`: homepage composition, opening screen, hash-driven section panels, and lazy-mounted `Guestbook`.
- `src/data/sections.js`: shared menu order and `sectionFromHash` helper.
- `src/lib/landingMotion.js` runs the Three.js hero, pointer gestures and flight animation. `src/lib/paperWall.js` manages paper instances and shaders. `src/lib/digitalLight.js` creates lightning and shards.
- `src/pages/Projects.jsx`: project archive and Home panel (renders published projects or the honest GitHub placeholder).
- `src/pages/ProjectDetail.jsx`: `/projects/:slug` case-study route and missing-project fallback.
- `src/pages/Blog.jsx`: blog index scaffold.
- `src/pages/BlogPost.jsx`: `/blog/:slug` published-post route and missing-post fallback.
- `src/pages/Guestbook.jsx`: lazy-loaded embedded Supabase guestbook with inline like verification and a validated development-only local fallback.
- `src/pages/NotFound.jsx`: catch-all missing-route page.
- `src/pages/OwnerLogin.jsx`: lazy-loaded private magic-link owner access.
- `src/pages/Resume.jsx`: resume redirect with visible fallback link or visitor-facing update notice.
- `src/components/layout/Navbar.jsx`: lazy-loaded internal-route fixed navigation importing Barlow Condensed.
- `src/components/layout/SmoothScroller.jsx`: internal-route Lenis integration (`autoRaf: true`) and route/hash scroll coordinator.
- `src/components/ui/DataOverlay.jsx`: internal-route location and time metadata.
- `src/data/*.js`: local project, post, section, credit, and social data.
- `src/lib/guestbook.js`: guestbook transformations and localStorage validation helpers.
- `src/lib/guestbookApi.js`: Supabase Auth and RPC boundary.
- `src/lib/supabase.js`: public Supabase lazy client loader.
- `supabase/migrations/202607120001_guestbook.sql`: guestbook tables and secured RPC functions.
- `src/lib/viewCounter.js`: external counter fetch helper.
- `src/index.css`: tokens, section-scoped typography roles, and shared styles.

## Current Temporary Implementations

- Projects data (`src/data/projects.js`) is empty until real case-study material is ready.
- Guestbook uses `localStorage` only in Vite development mode and becomes unavailable in production until public Supabase configuration is supplied.
- Blog data (`src/data/posts.js`) is empty.
- Resume URL is environment-driven but unconfigured.

These are prototypes, not final architecture.

## Target Application

### App Shell

- React Router.
- Shared layout containing navigation and global background.
- Route-aware scroll handling.
- Home returns to the opening screen on refresh. Direct section links bypass it.
- Global not-found route.
- Error-safe external integrations.

### Target Routes

| Route | Purpose |
| --- | --- |
| `/` | Single-screen menu with eight hash panels. |
| `/projects` | Project archive, currently a temporary GitHub link. |
| `/projects/:slug` | Detailed project case study. |
| `/blog` | Useful posts or deliberate empty state. |
| `/blog/:slug` | Article detail. |
| `/resume` | Redirect to or render the public resume. |
| `/contact` | Optional dedicated contact view. |
| `/owner/login` | Unlisted magic-link access for guestbook ownership controls. |
| `*` | Not-found page. |

There is no standalone `/guestbook` route in V1 unless the embedded section becomes too large.

## Data Models

### Project

```ts
type Project = {
  id: string;
  slug: string;
  name: string;
  year: string;
  category: string;
  summary: string;
  problem: string;
  role: string;
  contribution: string[];
  challenges: string[];
  outcome: string;
  lessons?: string[];
  image: string;
  gallery?: string[];
  techStack: string[];
  githubUrl?: string;
  externalUrl?: string;
  status?: 'Live' | 'Prototype' | 'Under development' | 'Archived';
  featured: boolean;
};
```

### Post

```ts
type Post = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  sections: Array<{
    heading: string;
    body: string[];
    list?: string[];
  }>;
  published: boolean;
};
```

### Guestbook Message

```ts
type GuestbookMessage = {
  id: string;
  name: string;
  message: string;
  createdAt: string;
  approved: boolean;
  likeCount: number;
  replies: GuestbookReply[];
};
```

### Guestbook Reply

```ts
type GuestbookReply = {
  id: string;
  messageId: string;
  name: string;
  message: string;
  createdAt: string;
  approved: boolean;
  likeCount: number;
};
```

Production rows also carry server-derived `authorRole`, `likedByMe`, and `ownerLiked` values. They are not accepted from visitor input.

## External Boundaries

- Resume: static public file or explicit public URL.
- Guestbook: Supabase Auth plus PostgreSQL RPC functions; table access is not exposed to the browser.
- Counter: Abacus through the provider-neutral [visit counter helper](../features/view_counter.md).
- No secret-backed API is called directly from the browser.

## Degradation Rules

- Counter failure hides the count or shows a neutral placeholder.
- Guestbook failure leaves the rest of Home usable.
- Missing Blog content does not produce an empty broken grid.
- Missing Resume configuration shows visitor-facing fallback copy.
- Motion failure never hides content.

## Deployment Assumptions

The application is a static Vite build. Hosting must:

- serve `dist/`,
- support HTTPS,
- redirect unknown application paths to `index.html`,
- cache hashed assets,
- avoid caching `index.html` permanently,
- preserve public resume and social-preview assets.

Cloudflare Pages runs `bun install --frozen-lockfile && bun run build`, publishes `dist/`, and provides its built-in SPA fallback when no top-level `404.html` exists. Production sets `SKIP_DEPENDENCY_INSTALL=1`.
