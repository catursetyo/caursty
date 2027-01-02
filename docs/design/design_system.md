# Design System

## Direction

A cinematic, dark, personal archive with restrained glass surfaces, clear project content, small metadata, and calm motion.

Reference sites may guide mood and pacing. They must not supply copied identity, artwork, layout measurements, CSS, or content.

## Brand Naming

Use:

- `caursty` as the primary handle and wordmark.
- `Catur Setyo Ragil` in metadata, resume, SEO, and formal introductions.
- `Catur` or `caur` in conversational copy.

Recommended hero line:

> IT student · backend developer · AI engineer

Do not present multiple job titles that the project evidence cannot support.

## Homepage Rhythm

The dark hero has an opening screen and an eight-link menu. Each section opens within the hero. Keep the homepage within one viewport. Only the selected panel or a menu too tall for the viewport may scroll internally.

## Color Tokens

```css
:root {
  --bg: oklch(0.14 0.018 268);
  --bg-deep: oklch(0.095 0.014 268);
  --surface: oklch(0.19 0.02 265);
  --surface-soft: oklch(0.23 0.022 260);
  --text: oklch(0.95 0.01 245);
  --muted: oklch(0.76 0.018 245);
  --faint: oklch(0.62 0.016 245);
  --line: oklch(0.92 0.012 245 / 0.13);
  --accent: oklch(0.82 0.11 220);
  --accent-warm: oklch(0.79 0.13 72);
}
```

Tokens may be tuned after testing on the final hero asset. Do not change them randomly per component.

## Contrast

- Main body text must remain readable on the darkest and brightest hero crops.
- Muted text is secondary, not nearly invisible.
- Metadata may be faint only when it is nonessential.
- Interactive text must not rely only on a subtle color shift.

## Glass

Base:

```css
.glass {
  background: oklch(0.17 0.018 265 / 0.68);
  border: 1px solid oklch(0.92 0.012 245 / 0.13);
  backdrop-filter: blur(16px);
}
```

Use for:

- compact navigation,
- guestbook rows,
- status chips,
- small functional panels.

Avoid for:

- entire sections,
- the body background,
- every nested element,
- large empty containers.

Glass is not the identity. Imagery, type, spacing, and content create the identity.

## Typography

Local families:

- Space Grotesk: route-level display text in 400, 600 and 700.
- Barlow Condensed: fixed-header navigation.
- Poppins: homepage navigation, identity, entry prompt and corner labels.
- Inter: section labels, panel metadata and form labels.
- DM Sans: homepage About copy, social values, guestbook content, and compact action text.
- FiraMono Nerd Font: social platform labels only, loaded from the local Basic Latin subset in `public/fonts/`.

All families load locally through `@fontsource` or a checked-in subset; do not add a remote Google Fonts request. Import only the Latin subset and weights used by the interface.

Roles:

- Hero wordmark: seven outlines from [Positions by arixbored](https://www.dafont.com/positions.font) without punctuation in `src/components/ui/Wordmark.jsx`.
- Condensed navigation: Barlow Condensed 700.
- Body and supporting headings: DM Sans 300–400.
- Hero: Poppins 300 for menu links and 400 for the lowercase signature, prompts and metadata. The corner labels use 12px primary and 10px secondary text at the default root size.

Guidelines:

- Wordmark should not cover the visual subject.
- Body text uses comfortable line height.
- Avoid uppercase for long paragraphs.
- Avoid very wide text lines.
- Use a consistent heading scale across routes.
- Use subtle tracking for the hero name, prompt and metadata. Keep the fixed navigation untracked.

## Hero imagery

- Frame the 3D wall on the right. Vary sheet size, angle and depth in overlapping layers. Scatter brief blue lightning strikes across the visible paper with a localized glow and keep digital fragments near the wall's edge. Leave the sky dark and starless. Reserve `public/background/fourth-wall.webp` for the static fallback.
- Shade the wordmark, menu and bottom-right contact area on narrow crops. Dim the artwork behind open panels.
- The archive fades from black to `#19191e`. The profile image remains an avatar.

## Imagery

Projects are temporarily unpublished. Show a short update and a link to Catur’s GitHub profile. When the archive returns, use real screenshots with explicit dimensions.

Avatar:

- Small and secondary.
- Use accurate alt text if informative.

Technology icons:

- Load the local SVG assets from `public/icons/`.
- Keep each icon in a stable square and allow the row to wrap on narrow screens.
- Preserve the curated order defined in the homepage data.

Guestbook:

- Use compact, unframed rows instead of cards.
- Use Inter for names, dates, counts, and controls; use DM Sans for message content.
- Keep the primary composer collapsed until the visitor activates the `leave a message` disclosure CTA.

## Layout

Desktop:

- Main width: 1100–1200px.
- Each section opens to the right of a compact left menu. Use the original night poster as a small profile banner.
- Generous section spacing.

Mobile:

- Validate at 360px.
- Single-column content.
- Hero copy must remain readable. On narrow or short screens, let the selected section use the full hero with its own scrolling and a close control.
- Navigation must not require horizontal precision.
- Tap targets should be comfortable.
- Do not preserve desktop card heights.

## Navigation

Homepage:

- The hero menu is the primary first-viewport navigation. See [homepage behavior](../features/homepage.md).
- Reserve fixed navigation for internal routes.

Internal pages:

- Fixed or sticky navigation is visible immediately.
- Active state works on nested routes.
- Home control has an accessible label.

## Motion

Allowed:

- short first reveal,
- slow page curls, draggable sheets, a single wave of pages flying past the camera on entry and a continuous water distortion across the wordmark, with stationary link targets,
- subtle opacity/position entrance,
- a short crossfade with a slide for the incoming panel,
- individual letters lifting and turning pale blue on hover,
- a single wordmark moving up and shrinking as the menu fades in,
- calm route transition,
- gentle background movement only when inexpensive.

Avoid:

- constant parallax,
- cursor replacement,
- long blocking preloaders,
- card movement that changes layout,
- heavy motion on every scroll,
- effects that conceal content.

Reduced-motion behavior:

- disable Lenis,
- remove nonessential transforms,
- remove long transitions,
- keep all content visible.

## Focus and Interaction

Use a visible focus indicator:

```css
:where(a, button, input, textarea, select):focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}
```

Hover may enhance an element, but focus must expose the same action.

## Component Rules

- Build a component for repeated real patterns, not hypothetical reuse.
- Project cards should have consistent information order.
- Chips are metadata, not primary calls to action.
- Buttons must look interactive.
- External links indicate they leave the site when useful.
- Do not put cards inside cards without a functional reason.

## Visual Acceptance Criteria

- Hero text is readable on desktop and mobile crops.
- The site still makes sense with blur unsupported.
- No horizontal overflow at 360px.
- Focus is visible.
- Reduced-motion mode is calm and usable.
- The temporary Projects message includes a working GitHub profile link.
- The page does not look like an exact clone of the reference.
