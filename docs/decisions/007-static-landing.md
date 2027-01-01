# ADR 007 — Static artwork and interactive homepage menu

Status: Accepted

## Context

The owner approved a black lens flare background and serif wordmark for the opening screen and main menu.

## Decision

Use a local SVG background and inline vector lettering. Keep the identity, links and prompt in HTML. CSS transitions move one wordmark between states without a media download or loading gate.

## Consequences

Home uses one viewport with menu-driven panels. The browser interpolates SVG path coordinates for two waves in a shared coordinate system. This keeps edges sharp at menu size and runs independently of mouse-driven shake. The SVG remains the accessible fallback. Home no longer plays video. Unused video exports have been removed. The poster remains in the social metadata and on internal routes.
