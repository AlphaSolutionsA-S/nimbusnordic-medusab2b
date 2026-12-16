# Security review of the AI shopping-agent routes before they go live

- Tracker: Jira (NIMBUS) — https://alphasolutionsdk.atlassian.net/browse/NIMBUS-274
- Priority: Must
- Size: M
- Area: Storefront agent routes (UCP), cart and checkout hand-over
- Requested by: Klaus Petersen
- Requested at: 2026-12-16T19:55:43Z
- Jira: yes (the user asked to register it, 2026-12-16)

## Description
The upgrade to the latest Medusa B2B starter brought new entry points for AI shopping agents: a
catalogue search, carts and checkout sessions an agent can create and change, links that build a
cart and open checkout, and a link that hands an agent-built cart over to the web checkout. None of
them requires signing in. Review them before they are deployed, and decide which to keep, restrict
or switch off.

## Why
The customer portal relies on sign-in, company membership, approvals and spending limits. Entry
points that create and change carts without sign-in, or hand a cart over by link, could go around
those rules, expose company prices or let someone else read or change a cart.

## Acceptance criteria
- [ ] Each new agent entry point is listed with who can call it and what it can read or change.
- [ ] It is confirmed, with tests, that no order can be placed through these entry points without
      sign-in, company membership, the company's approvals and spending limits.
- [ ] It is confirmed, with tests, that a cart belonging to a company cannot be read, changed or
      taken over through them by anyone outside that company.
- [ ] It is decided whether anonymous visitors may see the catalogue and prices through them, and
      the result matches that decision.
- [ ] Every entry point not kept is switched off; the decisions are recorded.

## Out of scope
- Translating the agent-facing pages (NIMBUS-273).
- Building new agent features.

## Open questions
- Does Nimbus Nordic want AI shopping agents at all on a B2B portal behind sign-in? If not, the
  simplest outcome is removing the routes.
- May anonymous visitors (and agents) see the catalogue and prices?

## Mockups / references
- Merge commit `308dd8f`, branch `chore/merge-upstream-medusa`.
- Related: NIMBUS-177 (protect company-linked carts from access by cart ID alone), open security
  findings 7, 8 and 10 in `docs/security-remediation.md`.

## Technical notes
Starting points found at registration, all in `apps/storefront/src`; not yet reviewed:

- Discovery: `app/.well-known/ucp/route.ts`, `app/ucp/v1/route.ts`, `app/ucp/mcp/route.ts` (MCP
  endpoint), `app/llms.txt/route.ts`, `app/robots.ts`/`sitemap` and the product markdown routes;
  `next.config.js` adds `Link`/`ucp` headers.
- Catalogue: `app/ucp/v1/catalog/{search,lookup}/route.ts`. Prices shown to anonymous callers.
- Carts: `app/ucp/v1/cart/route.ts` and `cart/[cartId]/route.ts`: create, read and update a cart by
  ID without sign-in (`lib/ucp/operations.ts`).
- Checkout sessions: `app/ucp/v1/checkout-sessions/**`. Set the buyer email and shipping address
  (personal data) on a cart by ID; `complete` returns the session (no payment through the API) and
  escalates to `continue_url`; `cancel` marks the cart canceled in metadata.
- Hand-over links: `app/buy/[items]/route.ts` (build a cart from variant ids and open checkout),
  `app/[countryCode]/(main)/cart/add/route.ts`, `app/[countryCode]/(main)/cart/resume/[cartId]/route.ts`
  (sets the cart cookie from a cart ID in the URL, then redirects to checkout).
- `app/api/payment-return/route.ts` (payment provider return).
- Middleware changed upstream: cart cookie `sameSite` from `strict` to `lax`.

Questions for the review: can these carts reach company checkout without the backend's cart guard
(`B/workflows/cart/utils/cart-access.ts`, NIMBUS-177) applying; does `cart/resume` let a link
recipient take over another person's cart; do spending-limit and approval checks
(`B/workflows/hooks/validate-cart-completion.ts`) run for a cart that started anonymous. This is on
the always-full list (company authorization, spending limits and approvals, checkout payments).
