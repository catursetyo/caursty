# Homepage

The opening screen shows the caursty wordmark, the lowercase signature “catur setyo ragil”, Surabaya, UTC +7, email and total visits. The desktop prompt includes an Enter hint. Touch screens show only the continue prompt.

- Click or tap the opening area to enter. The email link remains independent. Press Enter from the opening screen or focus the button and press Space.
- The prompt fades, the same wordmark shrinks and rises, and links appear in sequence. Focus moves to About. Hidden navigation stays out of the tab order.
- Refreshing Home, including an open panel, returns to Click to Continue and clears the section hash. A fresh visit to a section link opens that panel directly.

## Menu and panels

The hero menu and internal header share the order in `src/data/sections.js`.

1. About me (`/#about`) shows the profile, tools and social links.
2. Projects (`/#projects`) links to GitHub while the archive is being updated. The old `/#work` link still works.
3. Experience (`/#experience`) describes Catur's current studies at ITS.
4. Achievements (`/#achievements`) has an explicit empty state until verified entries are available.
5. Blog (`/#blog`) shows published posts or an empty state.
6. Guestbook (`/#guestbook`) uses the embedded form or its unavailable state.
7. Contact (`/#contact`) lists social profiles and email.
8. Credits (`/#credits`) acknowledges akryst and links to the fonts, icons, tools and services used by the portfolio, including Abacus.

The opening screen and menu occupy one viewport. Scrolling the document cannot reveal content. Selecting a link opens the corresponding section beside the menu and hides the others. Narrow or short screens show just the selected panel. Overflow scrolls inside that panel. Keeping the same sections mounted preserves the guestbook draft.

When switching panels, the outgoing panel becomes inert immediately and fades out as the next panel appears. The latest selection controls focus, even during rapid navigation.

Each panel supports Back, Forward and opening in a new tab. Focus moves to its close link. Closing or pressing Escape returns focus to the corresponding menu link. Reduced motion skips transitions.

Direct visits to `/projects`, `/blog`, `/contact` and `/resume` remain supported. Resume is no longer part of navigation.

## Pointer motion

Two overlapping waves bend the vector contours across the seven letters of caursty on the opening screen and menu. The 12-second loop runs without hovering and stops while a panel is open. Only the lens flare background responds to mouse speed. Its movement fades at rest and stops when a panel opens. Hovering a letter lifts it and tints it pale blue. The hit areas stay fixed. Reduced motion keeps the tint and disables the lift, waves and background motion.
