# Project facts — Nimbus Nordic

<!-- For agents, not for human reading: read on demand, not loaded in every session. What discovery
     needs and the code cannot show. One terse line per entry, no prose, no history. Every entry ends
     with its source and when it was last verified (a date or a commit). An entry is a lead, not an
     authority: recheck it when the current decision depends on it. Bootstrap writes the first
     version from discovery; agents keep it current. -->

## Consumers and ownership

- `/orderapi/**` (order intake, shipment notices) is called only by an Azure Logic App behind APIM with one secret API key; APIM checks the customer key (NIMBUS-178); source: `docs/architecture/order-api/overview.md`, 2026-12-01
- Who owns the Logic App and APIM configuration: UNVERIFIED (not in this repo); source: discovery, 7dd3d2c
- The storefront calls the backend only through the Medusa JS SDK (`apps/storefront/src/lib/config.ts`) and reads the CMS only through `apps/storefront/src/lib/data/cms.ts`; source: discovery, 7dd3d2c
- Hosting: backend and storefront on Medusa Cloud (`mcloud`, environment variables set there), CMS on Azure App Service; no infrastructure as code in this repo; source: harness 2.1.2 bootstrap, re-read 2026-12-01
- CI: only `.github/workflows/update.yaml` (manual "Update Medusa"); no CI runs backend or storefront tests; source: discovery, 7dd3d2c
- Contracts: no OpenAPI; described in `docs/architecture/` (order API in `docs/architecture/order-api/`, canonical order schema `apps/backend/src/modules/order-ingestion/canonical-order-schema.ts`); domain types duplicated in `apps/backend/src/types/` and `apps/storefront/src/types/`; source: discovery, 7dd3d2c
- Real test data: the Business Central test environments `TestDK` and `TestNO` (`BUSINESS_CENTRAL_TEST_ENVIRONMENTS`, `apps/backend/integration-tests/global-setup.ts`); source: discovery, 7dd3d2c
- Sibling repo that sets the pattern for new work: UNVERIFIED; source: discovery, 7dd3d2c

## Known gaps

- No skill yet for Payload CMS (`apps/cms`), the Business Central API, or the Stripe and PayPal clients; source: harness 2.1.2 bootstrap, 2026-09-30
- Root `pnpm test` skips the backend (no `test` script); root `backend:dev` and `storefront:dev` filter package names that don't exist; source: harness 2.1.2 bootstrap, 2026-09-30

## Known test failures

- `pnpm --filter <app> exec tsc --noEmit` fails in backend and storefront (`next build` hides it); re-measure before relying on it; source: `docs/security-remediation.md`, 2026-09-20
- One BC module test, 3 storefront tests and 1 CMS test fail; re-measure; source: `docs/security-remediation.md`, 2026-09-20
- `pnpm test:integration:modules`: the BC `listOrders` guardrail test fails, counted twice (`src` and the compiled `.medusa/server` copy); fails on develop bee94df; source: NIMBUS-269 run, 2026-11-23
- `pnpm test:integration:http`: the default Node heap runs out after 21 of 22 suites; with `--max-old-space-size=8192` all 489 pass (`jest.config.js` pins `JWT_SECRET` and `STORE_CORS`, as config loads before a suite's `env`); same run: `test:unit` 1202 and `test:admin` 96 pass; source: NIMBUS-269 run on bee94df, 2026-11-23

## Estimation

<!-- General calibration patterns from the estimate follow-up session, never one case's effort.
     Example:
- Vendor integrations without a sandbox have run about one size bucket over estimate; source: follow-up 2026-Q4
- Code review: about 400 changed lines an hour; source: follow-up 2026-Q4
     The flows build an estimate from four parts (gates, code review, testing, deploy) and use the
     rates here where they exist. -->
