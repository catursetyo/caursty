# Homepage

The opening screen shows the caursty wordmark, Catur Setyo Ragil, Surabaya, UTC +7, email and copyright. There are no shortcut hints or location pin.

- Click or tap the opening area to enter. The email link remains independent. Keyboard users can tab to the continue button and activate it with Enter or Space.
- The prompt fades, the same wordmark shrinks and rises, and links appear in sequence. Focus moves to About. Hidden navigation stays out of the tab order.
- After entry, return visits in the same tab session open the menu directly. Hash links, reduced motion and unavailable session storage also skip the opening.

## Menu and panels

The hero menu and internal header share the order in `src/data/sections.js`.

1. About me (`/#about`) shows the profile, tools and social links.
2. Projects (`/#projects`) links to GitHub while the archive is being updated. The old `/#work` link still works.
3. Experience (`/#experience`) describes Catur's current studies at ITS.
4. Achievements (`/#achievements`) has an explicit empty state until verified entries are available.
5. Blog (`/#blog`) shows published posts or an empty state.
6. Guestbook (`/#guestbook`) uses the embedded form or its unavailable state.
7. Contact (`/#contact`) lists social profiles and email.

The opening screen and menu occupy one viewport. Scrolling the document cannot reveal content. Selecting a link opens the corresponding section beside the menu and hides the others. Narrow or short screens show just the selected panel. Overflow scrolls inside that panel. Keeping the same sections mounted preserves the guestbook draft.

Each panel supports reload, Back, Forward and opening in a new tab. Focus moves to its close link. Closing or pressing Escape returns focus to the corresponding menu link. Reduced motion skips transitions.

Direct visits to `/projects`, `/blog`, `/contact` and `/resume` remain supported. Resume is no longer part of navigation.

## Pointer motion

Two overlapping waves bend the vector contours across the entire wordmark and dot on the opening screen and menu. The 12-second loop runs without hovering and stops while a panel is open. Only the lens flare background responds to mouse speed. Its movement fades at rest and stops when a panel opens. The title, menu and hit areas stay fixed during pointer movement. Reduced motion disables both effects.
