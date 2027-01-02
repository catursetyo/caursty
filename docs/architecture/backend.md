# Guestbook backend

The Vite frontend runs on Cloudflare Pages. The shared guestbook runs on Convex. See [ADR 008](../decisions/008-convex.md) and the [deployment guide](../konfigurasi.md).

## API and data

- `src/lib/guestbookApi.js` posts JSON to `VITE_CONVEX_SITE_URL/guestbook`. The optional Authorization header carries an opaque session token. The Abacus counter remains independent.
- `convex/http.js` validates the request origin, bounds input, verifies visitor and login challenges through Turnstile, sends owner links via Resend and hashes credentials before calling internal functions.
- `convex/guestbook.js` handles read, access, session, message, reply, like, delete and logout operations. Private administrative import cannot be invoked through the public endpoint.
- `convex/schema.js` defines entries (including one-level replies), active and inactive likes, session digests and the latest login challenge. External entry IDs survive migration. Public reads exclude author and voter IDs.
- Transactional mutations enforce message and like cooldowns of 60 seconds and 750 ms respectively. Parent deletion also removes its replies and related votes.
- The frontend refreshes rows after each mutation. Failed loads leave the rest of the portfolio available. Failed writes preserve drafts. A successful write followed by a failed refresh prompts a reload.

## Security

Session roles come from the database. A visitor cannot assign a role by submitting a name. Login links are single-use and expire after ten minutes. The server verifies Turnstile responses and hostnames. Only configure trusted origins. Never put server secrets in Vite variables or commit private snapshots.
