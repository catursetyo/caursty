# ADR 004 — Keep View Counter Optional and Provider-Neutral

Status: Accepted

## Context

The homepage needs a shared count without a login, private API credentials or a new application server.

The count is decorative metadata and should not tightly couple Home to a provider.

## Decision

Use [Abacus](https://v2.jasoncameron.dev/abacus/) with the domain namespace and a shared home key. Production increments once per document that opens Home. Previews only read the count. Keep a provider-neutral `getSiteViews()` contract:

```js
{
  count: number | null,
  error: string | null
}
```

Normalize provider responses inside the helper.

The counter:

- does not block rendering,
- preserves `0`,
- fails quietly,
- documents its counting semantics,
- avoids duplicate increments,
- keeps endpoint selection inside the helper.

## Alternatives

### Hard-code one provider into Home

Rejected because provider details would leak into presentation code.

### Remove the counter

Still acceptable if no reliable low-maintenance provider is selected.

## Consequences

- Provider selection can change without rewriting UI.
- The [visit count](../features/view_counter.md) is approximate. The endpoint is public and cannot verify unique visitors.

## Revisit When

Revisit if authenticated writes, unique visitor analytics or first-party hosting become requirements.
