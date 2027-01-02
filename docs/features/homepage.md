# Homepage

The opening screen shows the caursty wordmark, the lowercase signature “catur setyo ragil”, Surabaya, UTC +7, email and total visits. The desktop prompt includes an Enter hint. Touch screens show only the continue prompt.

- Activate Click to Continue or tap an empty area to enter. Sheets respond independently, as does the email link. Press Enter from the opening screen or focus the button and press Space.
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

## Hero background and motion

The Fourth Wall is a lazy Three.js scene. Waves lift the edges of overlapping sheets at different depths, sizes and angles. Translucent digital fragments drift near the edge of the wall. Moving the pointer shifts the camera and curls nearby corners.

Blue lightning strikes a different part of the visible wall roughly every two to five seconds. Thin arcs alternate between the near and distant parts of the visible wall. Some events contain a single strike and others contain two separately generated strikes in quick succession. The nearby edges shake briefly and up to three outer sheets (two at widths up to 640px) fly off in sequence. Replacement sheets slide up from behind the stack after these flights to prevent gradual depletion. Nearby sheets catch the light according to distance, surface orientation and edge position. The paper glow lingers after the arc fades.

On entry, up to 9 visible outer sheets on screens up to 640px wide or 18 on larger screens peel off in sequence and fly past the camera over about three seconds. The menu accepts input immediately. Direct panel links and closing a panel skip the burst.

Click or tap a sheet to send it flying. Hold and drag to pull it toward the pointer, then release to launch. This works on the wall and free pages both before entry and on the menu. Sheets removed by the visitor or the entry animation stay off the wall until the scene is rebuilt. The animation targets 60 fps during interaction and flight and 30 fps at rest.

Opening a panel freezes and dims the scene. Closing it resumes animation. Reduced motion and missing WebGL2 skip the renderer download. Only these cases, a failed renderer load or a lost WebGL context use the WebP fallback captured from the same 3D scene.

Two overlapping waves bend the vector contours across the seven letters of caursty on the opening screen and menu. The 12-second loop runs without hovering and stops while a panel is open. Hovering a letter lifts it and tints it pale blue. The hit areas stay fixed. Reduced motion keeps the tint and disables the lift, waves and background motion.
