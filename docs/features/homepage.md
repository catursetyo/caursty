# Homepage

The opening screen shows the caursty wordmark, Catur Setyo Ragil, Surabaya, UTC +7, email and copyright. There are no shortcut hints or location pin.

- Click or tap the opening area to enter. The email link remains independent. Keyboard users can tab to the continue button and activate it with Enter or Space.
- The prompt fades, the same wordmark shrinks and rises, and links appear in sequence. Focus moves to About. Hidden navigation stays out of the tab order.
- After entry, return visits in the same tab session open the menu directly. Hash links, reduced motion and unavailable session storage also skip the opening.

## Menu and archive

The hero menu, header and scrolling archive share the order in `src/data/sections.js`.

1. About me (`/#about`) shows the profile, tools and social links.
2. Projects (`/#projects`) links to GitHub while the archive is being updated. The old `/#work` link still works.
3. Experience (`/#experience`) describes Catur's current studies at ITS.
4. Achievements (`/#achievements`) has an explicit empty state until verified entries are available.
5. Blog (`/#blog`) shows published posts or an empty state.
6. Guestbook (`/#guestbook`) uses the embedded form or its unavailable state.
7. Contact (`/#contact`) lists social profiles and email.

Scrolling from the landing screen reveals the same sections in order, followed by the footer. Selecting a link opens the corresponding section beside the menu and hides the others. Narrow or short screens show just the selected panel. Overflow scrolls inside that panel. Keeping the same sections mounted preserves the guestbook draft.

Each panel supports reload, Back, Forward and opening in a new tab. Focus moves to its close link. Closing or pressing Escape returns focus to the corresponding menu link. Reduced motion skips transitions.

Direct visits to `/projects`, `/blog`, `/contact` and `/resume` remain supported. Resume is no longer part of navigation.

## Pointer motion

Mouse movement briefly shakes the identity and menu labels. The links have wide, stationary hit areas. Passing over the wordmark sends a circular ripple through the lettering. Both effects stop at rest and are disabled for touch, reduced motion and open panels.
