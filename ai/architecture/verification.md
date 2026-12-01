# Verification

What a test must prove and at which layer (commands: `ai/AGENTS.md`, Commands; failures that
predate the work: `ai/project-facts.md`, "Known test failures").

|Layer|Tool and location|Use for|
|---|---|---|
|Unit|Jest: backend `src/**/__tests__/*.unit.spec.ts`, admin `src/admin/**/__tests__/*.test.tsx`, storefront `src/__tests__/**` (mirrors `app/`, `lib/`, `modules/`). Vitest: CMS `src/**/*.test.ts`|pure decision functions on plain data|
|Contract|Jest: `apps/backend/integration-tests/http/<area>/*.spec.ts`, real Postgres|endpoint contracts|
|Integration|Jest: `apps/backend/src/modules/<m>/__tests__/*.spec.ts`; Playwright: `apps/storefront/e2e/visual/`|what a contract test can't see: lock order, partial failure, races|

- Test behaviour: business rules, error and edge handling, security boundaries, silently failing
  mechanisms (event vs direct call, lock order, diff vs delete-and-recreate). Skip pass-through
  mapping, framework guarantees, trivial rendering. Test volume is a signal, not a target.
- A failing test first for bugs, business rules, security properties, parsing and mapping, and
  failure handling. Configuration, wiring, generated migrations, documentation and trivial adapters
  use the check that fits, without a manufactured red test. One red check after writing the tests,
  one green check after the change.
- Public APIs (`/store`, `/admin`, `/orderapi`) have contract tests, so changing one breaks a test
  and changing that test is a visible decision in the diff.
- Assert at the depth the caller consumes: the type of each field it uses, not its container.
- Security work carries negative cases per property (membership, role, cross-company access) in
  `integration-tests/http/security/security-boundaries.spec.ts`; a vendor-dependent property is
  tested once against the real library.
- Never mock framework-resolved services to assert call order: test the extracted pure decision or
  move the case to integration; extract only pure logic (resolution and I/O stay put), never a
  `*Logic(input, deps)` mocking seam.
- Never read source files as text in a test (fixtures are fine); prefer a behaviour assertion, then
  the module's exports, then a lint rule for absence claims.
- During a slice: focused tests. At the end of each slice: only new or changed tests, lint,
  whole-app typecheck (at or below the known failures). Full suite, integration tests and build run
  once, at finalization.
- **Also update** (a slice's list in `plan.md`, or the light flow's `task.md`): every existing test
  (incl. contract and end-to-end), `docs/` section, `ai/` file (business-rule registry, Tier 0 rows,
  a skill's `project.md`) and user-facing doc describing the changed behaviour, plus the line in
  `ai/project-facts.md` for a known gap the work fixes (search names, routes, fields, messages, rule
  wording), or "none found"; fix a stale test's assertion, never delete it to pass.
- Backend tests abort unless `BUSINESS_CENTRAL_DISCOVERY_URL` and, when set,
  `BUSINESS_CENTRAL_NO_DISCOVERY_URL` target allowed test environments
  (`BUSINESS_CENTRAL_TEST_ENVIRONMENTS`, default `TestDK,TestNO`; `integration-tests/global-setup.ts`).

## Whole-branch checks

- New modules are registered in `apps/backend/medusa-config.ts`.
- Company-scoped store routes use `api/middlewares/ensure-role.ts`.
- New UI text is a translation key (`react/jsx-no-literals`).
- Only `NEXT_PUBLIC_*` variables reach client code; other secrets stay server-side.
