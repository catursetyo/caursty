# View Counter

Home displays total visits under the email. A visit is the first load of Home in a browser document on `caursty.space` or `www.caursty.space`. A reload counts again. This is a public page counter, not a count of unique people or a historical traffic report.

## Endpoint

[Abacus](https://v2.jasoncameron.dev/abacus/) stores the shared `caursty.space/home` counter. It was initialized from the previous counter when the domain changed.

- Live domains call `https://abacus.jasoncameron.dev/hit/caursty.space/home` to increment and read.
- Local development, previews and other hosts call `https://abacus.jasoncameron.dev/get/caursty.space/home` to read only.
- Leave `VITE_ABACUS_URL` blank for these defaults. A public URL override replaces both endpoints on that build. Never include a secret.

## Behavior

`src/lib/viewCounter.js` shares one request per document across Strict Mode effects, panel navigation and Home remounts. It returns `{ count, error }` and accepts a nonnegative integer or decimal integer string in `value`, `count` or `visits`. Zero displays as `0 visits`, one as `1 visit` and larger totals as `1,482 visits`.

Home renders immediately. It shows `— visits` while loading and on invalid responses, network failure or a five-second timeout. No automatic retry is made because a timed-out increment may already have succeeded.

## Privacy and limits

The browser contacts the provider directly without cookies, a referrer or an app-generated visitor ID. The provider sees network metadata including the IP address. Public increments, bots, blocked requests and provider downtime can affect accuracy. See [ADR 004](../decisions/004-view-counter.md).
