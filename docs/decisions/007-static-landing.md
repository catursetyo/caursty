# ADR 007 — Hero artwork and interactive homepage menu

Status: Accepted

## Context

The opening screen and menu share a single viewport. On 2027-01-02 the owner approved The Fourth Wall in place of the black lens flare and pointer shake.

## Decision

Render the layered paper wall in Three.js. Keep the wall and airborne pages in separate instanced meshes. Picking or entering the menu transfers sheets from the wall into flight with the same initial pose and variation. Generate the manuscript, blue lightning and digital fragments locally. Reserve the WebP for fallback. Keep the wordmark in inline SVG and the identity, links and prompt in HTML. CSS transitions move one wordmark between states without waiting for the renderer.

## Consequences

Home uses one viewport with menu-driven panels. The browser interpolates SVG path coordinates for two waves in a shared coordinate system. This keeps edges sharp at menu size. The WebP stands alone when motion is reduced or WebGL2 is unavailable. Home no longer plays video. Unused video exports have been removed. The poster remains in the social metadata and on internal routes.
