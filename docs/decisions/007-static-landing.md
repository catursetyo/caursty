# ADR 007 — Static artwork and interactive homepage menu

Status: Accepted

## Context

The owner approved a black lens flare background and serif wordmark for the opening screen and main menu.

## Decision

Use the two local SVG assets for the background and wordmark. Keep the identity, links and prompt in HTML. CSS transitions move one wordmark between states without a media download or loading gate.

## Consequences

Home uses a short mouse-driven shake and a temporary canvas for wordmark ripples. The SVG remains the accessible fallback. Home no longer plays video. The old video files remain available for a future background change. The poster remains in the social metadata and on internal routes.
