# ADR 008 — Convex guestbook

Accepted by the portfolio owner. Supersedes the Supabase provider selection in ADRs 003 and 006.

A low-traffic production project paused on Supabase Free. Move guestbook persistence to Convex, keeping the same interface and Cloudflare Pages hosting. Free-tier availability is not guaranteed.

Expose a single Convex HTTP action with internal queries and mutations. Existing React components use fetch. No client database permissions are needed. Turnstile protects visitor session creation and owner email requests. Resend delivers a one-time link to the fixed owner mailbox. Store token digests server-side. The guestbook is small enough for a single transactional snapshot and a complete list read. Revisit pagination before growing beyond portfolio scale.

The old database stays intact for verification. Transfer guestbook entries and all vote rows, never passwords or session credentials. Optionally verify a prior anonymous session against the original Supabase project during the transfer window. Only identities already in the snapshot qualify. The owner always signs in again. Cutover and rollback are operator decisions.
