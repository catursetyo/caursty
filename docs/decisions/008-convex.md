# ADR 008 — Convex guestbook

Accepted by the portfolio owner. Supersedes the Supabase provider selection in ADRs 003 and 006.

A low-traffic production project paused on Supabase Free. Move guestbook persistence to Convex, keeping the same interface and Cloudflare Pages hosting. Free-tier availability is not guaranteed.

Expose a single Convex HTTP action with internal queries and mutations. Existing React components use fetch. No client database permissions are needed. Turnstile protects visitor session creation and owner email requests. Resend delivers a one-time link to the fixed owner mailbox. Store token digests server-side. The guestbook is small enough for a single transactional snapshot and a complete list read. Revisit pagination before growing beyond portfolio scale.

Guestbook entries and votes were transferred without passwords or session credentials. The temporary migration and anonymous-session restoration code has been removed after cutover. Existing Convex sessions and migrated records retain their identifiers.
