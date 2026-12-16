# AGENTS.md

The shared AI base for this repository lives in [`ai/`](./ai/AGENTS.md); see
[ai/CONTRIBUTING.md](./ai/CONTRIBUTING.md) to extend it. Because not every tool follows links, the
blocks below are copied from `ai/AGENTS.md`, `ai/instructions/` and `ai/architecture/`. Edit them
there and run `pnpm ai:check --fix`.

<!-- context:begin (generated from ai/AGENTS.md by ai:check --fix; do not edit) -->

## Project context

Nimbus Nordic's B2B customer portal: a Medusa backend (companies, spending limits, approvals,
quotes, Business Central sync, an order API, DB-backed UI translations), a Next.js storefront and a
Payload CMS. pnpm 9.15 workspace (`apps/*`), Turborepo, Node 22+.

|App|Path|Stack|
|---|---|---|
|Backend + Admin (`@b2b-starter/backend`)|`apps/backend`|Medusa 2.24.2, TypeScript (only `strictNullChecks`), PostgreSQL|
|Storefront (`@b2b-starter/storefront`)|`apps/storefront`|Next.js 16.5, React 19, Medusa JS SDK, next-intl 4, TypeScript strict|
|CMS (`@dtc/cms`)|`apps/cms`|Payload 3.90 on Next.js 16, own PostgreSQL|

Integrations: Business Central, an Azure Logic App calling `/orderapi/orders`, Stripe and PayPal.
Hosting: Medusa Cloud (backend, storefront); Azure App Service (CMS).

Facts the code cannot show (who calls our APIs, who owns config, known gaps, known test failures)
are in `ai/project-facts.md`; read it when a decision depends on them and recheck an entry first.

Local tools: node, pnpm (via corepack), git, rg, pwsh 7 and Windows PowerShell 5.1, az, dotnet,
python; no `gh`. Write helper scripts in Node.

### Commands

Run from the repo root, one command at a time. `<path>` is a test file or pattern; `<f>` is
`pnpm --filter <package>` (package from the table above).

|App|Scoped tests|Full tests|Lint / typecheck / build|
|---|---|---|---|
|Backend|`<f> test:unit -- <path>`; admin: `<f> test:admin -- <path>`|`pnpm test:unit`, `pnpm test:integration:modules`, `pnpm test:integration:http` (local Postgres), `<f> test:admin`|`<f> lint`; `<f> exec tsc --noEmit`; `<f> build`|
|Storefront|`<f> test -- <path>`|`<f> test`; visual: `<f> test:visual`|as backend|
|CMS|`<f> test -- <path>`|`<f> test`|as backend|

Dev server: `<f> dev`. Architecture check: none (`medusa lint` covers Medusa's own rules).

### Tools and vendor documentation

- `atlassian` MCP: Jira. `medusa` MCP: Medusa docs and API signatures (token:
  `MEDUSA_MCP_TOKEN` user env variable, never an MCP config; set it with
  `set-medusa-mcp-token.ps1` (repo root)). `mcloud` CLI: Medusa Cloud. Check a
  skill's signature against the vendor docs server before relying on it.
- MCP servers are configured once, in `ai/mcp.json`; `pnpm ai:check --fix` writes each tool's
  config from it. Never edit `.mcp.json` or another tool's file.

Use the file tools, not shell `grep`/`cat`/heredocs (25x slower; heredocs mangle backslashes on
Windows). The shell may be PowerShell 5.1 (no `grep`, no `&&`): use the Commands table's forms.

### Exploring the code

- Search in your own session: the agent that searched writes the result. List matching files
  first, then read only the lines you need.
- A helper agent only for a verbose side task you won't need again (installed framework source,
  logs, a long test run); keep working meanwhile. Several in parallel only for wide, independent
  areas.
- A helper may not read this file: copy this section and "Do not read" word for word into its prompt.

### Starting work

Work starts in the main session with triage: "let's start working on <key>", or paste the request.
Triage registers the work and routes it to a flow; it designs and implements nothing, and its code
look stops once it can name the area.

1. **Existing issue.** Fetch it with the tracker skill; read `issues/<key>/` if it exists. A
   `manifest.md` with slices `TODO` or `IN_PROGRESS` means a run is under way: offer to resume the
   `dispatcher`.
2. **New request.** Pull out the facts (who, tried, expected, actual, where, attachments), marking
   what is missing. Classify: bug, feature, change, question or support (answered, not an issue
   unless asked). Only a business change (behaviour the customer decides), not a technical necessity
   or a defect, needs the customer's or project manager's go first. Search Jira for duplicates. Draft
   the intake file with `bug-reporting` or `feature-requests` (personal data only as the case needs),
   ask "Track this case in Jira?" and record the answer there; an issue waits for a yes.
3. **Questions, only when a signal fires,** in one message, each with a recommended answer, leaving
   out what `ai/project-facts.md` answers: for a contract between apps or with a vendor, who calls it,
   who owns its config and pipelines, which sibling repo sets the pattern, whether real test data can
   be read, whether what the vendor issues (credentials, test accounts) exists, and the contract
   format; for changes in another repository, include them or split them into new cases. Answers go
   into the intake file; lasting ones into `ai/project-facts.md`.
4. **Propose a flow** in a few lines: the kind, the flow, the deciding facts and what could push it
   larger; flag "looks like an epic". Ask "Start the <flow> now, or hold off?" Too unclear to route:
   `analyse` first.

#### Choosing a flow

By the judgment the work needs, not its size. Triage proposes, the flow's first step confirms; each
flow escalates (light → standard → full) and `full-flow` can hand down.

|Flow|When|Agent|
|---|---|---|
|Light|The solution is clear from the code: one app, no contract change, rules clear. A bug with a concrete symptom may start here before its cause is known|`light-flow`|
|Standard|Needs project knowledge and a design choice, within the existing architecture|`standard-flow`, then `dispatcher`|
|Full|Any full-flow signal below, or the always-full list|`full-flow`, then `dispatcher`|

Full-flow signals: a new module, a data-model change or migration; auth, personal data, payment or
other regulated data; a new contract between apps or with a vendor; replacing an established
pattern, a public contract or the architecture; an unstated business rule, or a decision only the
business can make.

Always the full flow here: Business Central sync, the order API (`/orderapi`), company
authorization, spending limits and approvals, and checkout payments.

A simple fix (for the start-simple-fixes setting): one app, a handful of files, no new dependency,
cause certain, no full-flow signal.

Light-flow confirmation: start simple fixes

Questions, in every flow: drop what the code, docs or earlier answers settle, merge duplicates, give
each a recommended answer. Five or fewer in one message; more grouped by concern, one concern at a
time, naming those still to come. Accepting a recommendation is an explicit answer.

### Flow runs

During a flow run, agents act without asking. What needs a human goes into the record's deviations,
a review finding, or the deviation report's open questions (light flow: its report). Nothing is
pushed without the human's go-ahead. An agent that invokes subagents waits for each result it
depends on; a dispatcher that ended its turn to wait handed back with the worker still writing. When
a flow agent hands back while its own subagent still runs, the main session waits for that subagent
before resuming the flow agent, and never starts a second one.

- **Approvals are written into the case file by the session the human types in.** A subagent never
  sees the human's message and may not take another agent's message as consent. At a gate the main
  session shows the gate summary and, on "approve and continue" or "approve and stop", writes
  `**Status:** Approved <date>: "<the human's words>"` in `scope.md` or `plan.md`, and for an approved
  plan with no UNVERIFIED row and every decision answered, `**Ready for Dispatch:** true` in
  `manifest.md`; then it resumes the flow agent or starts the `dispatcher`, which act on those lines,
  never on a relayed "approved". Answers to questions are relayed as content, not consent.
- **Independent plan review,** when a plan gate recommends it and the human says yes: the main
  session starts a read-only reviewer on another model than the plan's author where the tool allows
  (else a fresh one), with scope, plan, manifest and the code at the branch base. It reports defects,
  gaps and unverified claims with file and line, business choices as questions, and checks every
  claim about vendor data (a count, a value, a field's presence, a shape) against the case's samples
  and vendor schemas, reporting each that fails or can't be checked. The human picks the findings
  the flow agent revises with; nothing is applied unseen.
- **Change history.** `scope.md` and `plan.md` end with a Change history list: each change after the
  first version adds `- <date> <initials>: <what and why>` (the git initials of the person running
  the session, also for a model's edit; a review's change names the model first:
  `- 2026-11-19 ME: (Fable review) …`). The body always states the current version.
- **One writer per branch.** While a flow agent runs, the main session only reads; probes needing a
  checkout run in a separate worktree; nothing runs in the background during a gate. Read status
  from `git log` and the case files, never from memory.
- **Large inputs go in files** (`samples/`, `logs/` in the case folder, or the scratchpad),
  referenced by path, never pasted.

### Results

A result is a value read from the real system after the change ran; tests prove logic, not delivery.
Report what tests verified and what is not yet verified after deploy separately.

Proof after deploy: off

Effort estimates for standard and full cases: off.

### Tracker

Work items live in Jira (NIMBUS), the source of truth for what is agreed and how it changed.
`tracker-workflow` holds the procedure, `jira-workflow-dev` how each step is done in Jira, and its
`project.md` this project's rules (component `Customer Portal` on every issue and search).
Integration branch: `develop`; work branches `feature/NIMBUS-<number>`.

Tracker writes: standing authorisation. The tracker is customer-visible: the project manager owns
its structure (epics, releases, labels, priorities), the team the truth of the work (status,
findings, closing comments), the customer the decisions. Never hours, prices, margins, estimate
reasoning or internal notes. Reach it only through the project's own MCP server.

Write it only at milestones: the case starts, an approved scope or plan changes the issue, a blocker
needs someone outside the flow, and the final result. A tracked case the tracker can't reach gets a
paste-ready block per milestone in the case folder; an untracked case gets neither.

### Case folders

Each tracked piece of work has one folder, `issues/<key>/` (`NIMBUS-150`; a kebab-case slug until
the issue exists, then renamed), committed with the work:

|File|Written by|Kept|
|---|---|---|
|`feature.md` / `bug.md`|`feature-requests` / `bug-reporting`|yes|
|`scope.md`|`full-flow` (full flow only)|yes|
|`plan.md`|`full-flow` or `standard-flow`, with its slices|yes|
|`deviation-report.md`|`integration-reviewer`, with the human's answers|yes|
|`change-report.md`|`light-flow`, after the fix|yes|
|`analysis.md`|`light-flow` in bug mode, or anyone investigating|yes|
|`PROGRESS.md`|every flow agent or skill finishing a stage|yes|
|`notes.md`, `samples/`, `logs/`, `mockups/`|anyone|yes|
|`manifest.md`, `implementation-record.md`, `NN-<slug>.md`, fix briefs|the dispatcher's run|no: deleted after the final gate|
|`task.md`|`light-flow`|no: the change report replaces it|

`PROGRESS.md`: read it first if present; its latest entry is the current state and handover.
Before finishing a stage, append a dated entry (outcome, next owner, handover prompt), creating
the file if needed; never replace earlier ones. Folders up to NIMBUS-176 keep v1 upper-case names.

One folder per unit of work through a flow, not per tracker issue: an epic run as one scope has one
folder; delivery issues split off from it each get their own.

A shipped case folder is a frozen record of why: never update it or treat it as current behaviour.
The code and `docs/architecture/` describe the system (read the doc for the area you change); what
must stay current goes there, in the tracker, commits or the PR, never a case folder or code comment.

### Shared skill catalog

Before writing a new skill, and when `harness_released` is over a month old, suggest checking the
Alpha Solutions catalog; after creating or largely changing one, ask whether to contribute it
(`ai/CONTRIBUTING.md`).

### Code comments

Comment only the why: invariants, vendor quirks, deviations from the obvious. Never cite slice,
decision, test-case or scope ids from plans (reused every case); cite the issue key or a
`docs/architecture/` section. Back any security claim in a comment with a test.

### Do not read

- `README.md` (root): upstream boilerplate with wrong versions.
- `docs/security-review-handover.md`: context only; status is in `docs/security-remediation.md`.
- `apps/storefront/messages/*.json` as runtime UI text (import material only).

## Skills

Load the matching skill before planning or implementing in its domain (a layer skill with its
technology skill). A skill's `project.md` is read with it and wins on conflict.

|Skill|When to use|
|---|---|
|`tracker-workflow`|Any tracker step; the case history|
|`jira-workflow-dev`|How tracker steps are done in Jira (NIMBUS)|
|`commit-messages`|Committing|
|`bug-reporting`|Registering a bug|
|`feature-requests`|Registering a feature request|
|`secure-coding-owasp`|Any code change or review|
|`memory-discipline`|Before writing agent memory|
|`design-interview`|Interviewing about a plan or design|
|`code-review`|Reviewing a PR or diff outside the flows|
|`vendor-data-spike`|Reading real vendor test data when the docs don't cover what a design needs|
|`unattended-run`|A headless runner's session on a case (autofix or analyse): no questions, a result file on every exit|
|`medusa-backend`|Any backend work in `apps/backend`|
|`medusa-module-and-data`|Models, services, links, migrations (L0–L1)|
|`medusa-infra-adapter`|Vendor API clients, e.g. Business Central (L2)|
|`medusa-workflow-and-steps`|Workflows, steps, hooks, rule helpers (L3–L5)|
|`medusa-api-route`|API routes (L6)|
|`medusa-triggers`|Subscribers and jobs (L7)|
|`medusa-admin`|Admin UI|
|`medusa-cloud`|`mcloud` and Medusa Cloud deployments|
|`medusa-storefront`|Storefront code calling the backend|
|`nextjs-data-layer`|Storefront data fetching and actions (S0–S2)|
|`storefront-best-practices`|Storefront UI/UX, cart, checkout, SEO|

## Instructions

Path-scoped conventions, applied automatically in each tool to matching files.

|Instruction|Applies to|
|---|---|
|`agent-discipline`|everything|
|`commit-messages`|everything|
|`typescript-style`|`**/*.{ts,tsx,mts,cts}`|
|`medusa-backend`|`apps/backend/**`|

<!-- context:end -->

<!-- always:begin (generated from ai/instructions by ai:check --fix; do not edit) -->


## Agent Discipline

### Surgical changes

- Touch only what the task needs; every changed line traces to the user's request or the task. Don't "improve" adjacent code, comments or formatting, or refactor what isn't broken.
- Match existing style and the project's conventions, even if you would do it differently.
- Don't add docstrings, comments or type annotations to, or reformat, code you did not change.
- Remove imports, variables and functions that your changes made unused. Pre-existing dead code or unrelated issues: mention them, don't fix them, unless asked. A non-security gap you find goes into "Known gaps" in `ai/project-facts.md` or a follow-up; a security gap goes only to the project's tracker.

### No unrequested changes of direction

- Add no tooling, packages or patterns the project and its sibling repos do not already use.
- A better approach you find, however well documented, is a proposal: a follow-up or a decision record in `docs/decisions/`, never applied inside another task. Replacing an established pattern, a public contract or the architecture goes to the full flow. An established pattern is one recorded in Tier 0, an accepted decision or a project instruction; repetition in the code alone does not make one.
- A change to how a live system behaves at runtime (fail-fast, start-up checks, retries) that nobody asked for goes to the human as a decision, also when a review suggests it.

### Simplicity first

- The minimum code that solves the problem: no features beyond the ask, no abstractions for single-use code, no unrequested configurability, and validation only at system boundaries.

### Think before coding

- State assumptions. If uncertain, ask; if there are several interpretations, present them rather than pick silently; if a simpler approach exists, say so. During a flow run, take the reading that fits the task and plan instead, and record it as "Flow runs" in `ai/AGENTS.md` says.

### Reporting results

- Report results per "Results" in `ai/AGENTS.md`. The `prove-it-works` skill, where installed, holds the rest: naming the artifact before coding, the evidence tiers and the minimum tier per change type, the forbidden claims, "code complete, unverified because X", and the after-deploy check.


## Commit Message Rules

Every commit message follows the Nimbus Nordic convention: `NIMBUS-<number>: <concise description>`.

The rules (subject length, mood, confirming the key, the flow's key, staging) live in the [`commit-messages` skill](ai/skills/commit-messages/SKILL.md); load it before committing.

<!-- always:end -->

<!-- tier0:begin (generated from ai/architecture by ai:check --fix; do not edit) -->

## Layers (`ai/architecture/layers.md`)

Every file belongs to one layer and calls only what its row allows (`boundaries.md`). Paths are
relative to `apps/backend/src/`, `apps/storefront/src/` and `apps/cms/src/`.

### Backend

|#|Layer|Location|Owns|May call|Must never|
|---|---|---|---|---|---|
|L0|Data model|`modules/<m>/models/*.ts`|its tables (`data-ownership.md`)|—|be imported outside its module|
|L1|Module service|`modules/<m>/service.ts`|CRUD + invariants on its own tables|its own L0, its module's L2 client|resolve another module, do HTTP itself or while holding a transaction, know a workflow exists|
|L2|Infra adapter|`modules/business-central/service.ts`; notification provider `notification-local` (`medusa-config.ts`)|exactly one external system|that vendor's HTTP API|hold a domain rule|
|L3|Step|`workflows/<domain>/steps/*.ts`|one compensatable unit|L1, L2, L5, Query|orchestrate other steps|
|L4|Workflow|`workflows/<domain>/workflows/*.ts`; core-flow hooks in `workflows/hooks/*.ts`|logic spanning modules; compensation|L3, L5 inside `transform()`, other workflows via `runAsStep`|`await`, branch outside `when()`, `new Date()`|
|L5|Decision fn|`workflows/<domain>/utils/*.ts`, `utils/*.ts` (pure only)|one pure business rule|nothing|any I/O|
|L6|API route|`api/{store,admin,orderapi,internal}/**/route.ts`, `api/**/middlewares.ts`, `api/middlewares/*.ts`|validate → L4 or Query → shape the response|L4, Query, event bus|branch on a business condition; mutate via L1|
|L7|Trigger|`subscribers/*.ts`; `jobs/*.ts`|call one workflow|L4|hold logic|

L5 names a business rule, never a mocking seam. Admin UI (`admin/**`) calls the backend only over
HTTP via `admin/lib/client.ts`. `limit-route-body`: an L6 route body is at most 40 lines, with no
`if` on a domain value; `limit-service-one-module`: no L1 method touches more than one module's data.

### Storefront (Next.js App Router, Medusa JS SDK)

|#|Layer|Location|Must never|
|---|---|---|---|
|S0|Transport client|`lib/config.ts` (the single `sdk`); `middleware.ts` uses raw `fetch` (Edge cannot load the SDK)|map, validate, decide|
|S1|Mapper|`lib/util/*.ts` (pure helpers; no mapper files yet, UNVERIFIED as a layer)|fetch|
|S2|Data fn / action|`lib/data/*.ts`: `"use server"` actions and `server-only` loaders (`bound-sf-server-only`)|hold a domain rule|
|S3|Route / server component|`app/[countryCode]/**`, `app/api/**`, `i18n/request.ts`|fetch vendor APIs directly|
|S4|Feature component|`modules/<feature>/{components,templates}/**`|fetch, or import `lib/` beyond S1 helpers and S2 actions|

### CMS (Payload, `apps/cms`)

`collections/*.ts` and `blocks/*.ts` define the schema, registered in `payload.config.ts`;
migrations in `migrations/`. The storefront reads the CMS only through `lib/data/cms.ts`.

Legacy files breaking these rows (not retrofitted): "Do not copy" in each layer skill's
`project.md`; new code never copies them.

## Boundaries (`ai/architecture/boundaries.md`)

Import edges of `layers.md`. `B` = `apps/backend/src`, `S` = `apps/storefront/src`, `<m>` one
module, `<other>` any other. Tests (`**/__tests__/**`, `*.spec.ts`, `*.test.ts`) are exempt; "value"
excludes `import type`. Review enforces every row (no import-boundary lint); `medusa lint`
(`@medusajs/eslint-plugin`) backs `bound-module-isolation` and `bound-route-no-service` with
`link-no-cross-module-relationship` (error) and `no-service-mutations-in-api-route` (warning).

|ID|From|To (forbidden unless noted)|
|---|---|---|
|`bound-model-private`|`B/**` outside `B/modules/<m>/**`|`B/modules/<m>/models/**`|
|`bound-module-isolation`|`B/modules/<m>/**`|`B/modules/<other>/**`|
|`bound-module-no-upward`|`B/modules/**`|`B/{workflows,api,subscribers,jobs,links}/**`|
|`bound-links-index-only`|`B/links/**`|only `B/modules/*/index.ts`, `@medusajs/medusa/*` allowed|
|`bound-workflow-no-upward`|`B/workflows/**`|`B/{api,subscribers,jobs}/**`|
|`bound-helper-pure`|`B/workflows/<domain>/utils/**`|`B/modules/*/service.ts`, `B/**/steps/**`, `@medusajs/framework/workflows-sdk` (all value)|
|`bound-route-no-service`|`B/api/**`|`B/modules/*/service.ts` (value)|
|`bound-api-private`|`B/**` outside `B/api/**`|`B/api/**`|
|`bound-trigger-thin`|`B/{subscribers,jobs}/**`|`B/modules/*/service.ts` (value), `B/**/steps/**`|
|`bound-app-isolation`|any app (`apps/backend`, `apps/storefront`, `apps/cms`)|another app's source|
|`bound-sf-transport-private`|`S/**` outside `S/lib/config.ts`, `S/lib/data/**`, `S/middleware.ts`|`@medusajs/js-sdk`, `S/lib/config.ts`|
|`bound-sf-server-only`|`S/lib/data/cms.ts`, `S/lib/data/ui-translations.ts`, `S/lib/data/country-languages.ts`|`server-only` required|

Baseline: `bound-route-no-service` in `B/api/store/ui-translations/[locale]/route.ts`,
`B/api/admin/ui-translations/*`;
`bound-sf-transport-private` in `S/app/[countryCode]/(main)/products/[handle]/page.tsx`.

### Locks

No Redis: locks are in memory, not shared across instances (unverified in production,
`docs/security-remediation.md`).

- `lock-single-run`: a lock keeping a sync or batch to one run is taken in the L7 trigger: try
  once, skip if held, release in `finally`.
- `lock-critical-section`: a lock around changing specific data is taken by a step whose
  compensation releases it, and released by a later step (or try/finally in one step).
  `acquireLockStep` skips itself under `runAsStep` unless `executeOnSubWorkflow: true`.
- `lock-ttl`: every lock has a TTL above the worst-case run, and an `ownerId` where a release could
  free another run's lock.
- `NO_LOCKING_IN_ROUTES`: no `.acquire()` in `B/api/**`.

## Medusa boundary (`ai/architecture/medusa-boundary.md`)

Where our code meets Medusa (2.24.2, every `@medusajs/*` package in `apps/backend`) and vendor
packages; examples in the `medusa-backend` skill (`reference/medusa-boundary.md`,
`reference/querying-data.md`).

### Verify, don't assume

- Verify each framework or vendor behaviour a design relies on before use (installed source or
  the `medusa` MCP, else the Medusa docs); record the primitive, evidence and behaviours checked
  (repeated calls, invalid or missing input, concurrent races); an unverified claim is marked
  UNVERIFIED in the plan and blocks dispatch.
- Security-relevant vendor claims: from dist code or a runnable probe, never docs.
- Installed source: `apps/backend/node_modules/@medusajs/<pkg>/dist/...` (`node-linker=hoisted`,
  `apps/backend/.npmrc`), else `node_modules/.pnpm/@medusajs+<pkg>@*/node_modules/@medusajs/<pkg>`;
  a no-match grep counts only once it provably searched a real path.

### OOTB first

Use Medusa's workflow or step before your own (core workflows emit events raw service calls skip);
add no pre-check, dedup, retry or compensation around it without evidence it lacks that guarantee.
Extend core flows through `apps/backend/src/workflows/hooks/`, never by copying them.

`data-core-write-workflows`: a create, update or delete of a core entity (product, variant,
category, sales channel, price, order) goes through its core workflow from a step with `runAsStep`,
never the module service, so its events, links and hooks run; a bulk sync uses the batch workflow.
A service write needs verified evidence that no workflow covers it, and a comment saying so.

### Reading core data

- `data-schema-vs-model`: generated types don't prove `query.graph()` resolves a field; where it is
  computed does (module service: yes; core-flows workflow: never, e.g. `order.payment_status`). A
  wrong `query.graph` path is a silent `undefined` (e.g. `items.detail.quantity` on an order):
  verify the shape once on real data and mock only that.
- `data-core-read-workflows`: a substantive read of a core entity uses its core read workflow
  (`getOrderDetailWorkflow`, `getOrdersListWorkflow`); `query.graph()` suits our own models and
  narrow existence or scope checks, each commented as a deliberate exemption.
- `data-no-core-internals`: call the workflow, not the core internal it wraps.
- Pitfall: `fields` expansions deeper than Medusa's relation-depth limit fail at runtime
  (`api/store/quotes/query-config.ts`).

### Types

- Never `as unknown as` (`NO_UNKNOWN_CAST`); an unavoidable escape is exactly one, in a named
  helper, commented with the verified runtime shape.
- A declared type matches the runtime value: `model.dateTime()` is a `Date`.
- `apps/backend/tsconfig.json` sets only `strictNullChecks` (not `strict`), so implicit `any`
  compiles: review enforces `type-no-any`.

### Module-service constraints

- `data-service-async`: every public module-service method is `async` or returns a Promise.
- `data-service-transaction`: a custom method touching the database is a public `@InjectManager()`
  method calling a protected `name_` method with `@InjectTransactionManager()`, both taking a last
  optional `@MedusaContext() sharedContext?: Context`.

### Workflow failures

A failed workflow rejects with a serialised object, not an `Error`: in a test assert
`rejects.toMatchObject({ message })`; when logging, read `.message` defensively.

## Data ownership (`ai/architecture/data-ownership.md`)

Every table has one owning module (core tables: their Medusa module). The CMS (`apps/cms`) has its
own Postgres database (`DATABASE_URI`), owned by Payload; no other app touches it.

- Only the owner's L1 service reads or writes its tables, raw SQL included; other modules read
  them through `query.graph()` (or `query.index()` to filter by linked-module fields).
- Cross-module relationships are module links in `apps/backend/src/links/`, never foreign keys.
- Migrations are generated (`medusa db:generate <module>`, then `medusa db:migrate`; CMS:
  `payload migrate:create`), never hand-written; a hand-written one is a blocking deviation.
- Personal data: company and employee contact, address, VAT and credit data (company module, from
  Business Central) and Medusa customers. Never log it: errors log the message only
  (`apps/storefront/src/lib/util/customer-error.ts`); page paths stored with missing translation
  keys are sanitized first (`apps/storefront/src/i18n/request.ts`).
- BC-managed company fields (`apps/backend/src/admin/routes/companies/bc-managed-fields.ts`):
  Business Central is their source of truth; never edited.

### Registry (`apps/backend/src/modules`)

|Module (container key)|Tables|Migrations|
|---|---|---|
|`company`|`company`, `employee`|`modules/company/migrations/`|
|`quote`|`quote`, `message`|`modules/quote/migrations/`|
|`approval`|`approval`, `approval_settings`, `approval_status`|`modules/approval/migrations/`|
|`orderIngestion`|`order_external_reference`, `shipment_notice`, `shipment_tracking`, `shipment_notice_state`|`modules/order-ingestion/migrations/`|
|`storefrontTranslation`|`storefront_translation`, `translation_missing_key`, `country_language_configuration`|`modules/storefront-translation/migrations/`|
|`businessCentral`|none (HTTP client for Dynamics 365 Business Central)|—|

Legacy exceptions: `medusa-module-and-data` `project.md`.

## Business-rule registry (`ai/architecture/decisions.md`)

One home per rule; consumers render its verdict. Check here before adding one.
`B`, `S` as in `boundaries.md`.

|Rule|Owning file|Verdict via|Consumers|Status|
|---|---|---|---|---|
|Password recovery: 15-min customer proof, latest link, sequential single use (NIMBUS-133)|Medusa Auth; `B/api/auth/middlewares.ts` (validation); `B/workflows/customer/workflows/send-password-reset.ts` (email)|Core Auth reset/update; Notification `email`|`S/lib/data/password-recovery.ts`|ok; concurrent reuse/token persistence/logging accepted; default sessions|
|Spending limit (per order only, finding 7)|`B/utils/check-spending-limit.ts`|checkout error (`B/workflows/hooks/validate-cart-completion.ts`)|storefront cart, checkout|duplicate: `S/lib/util/check-spending-limit.ts`|
|Cart approval status|`B/utils/get-cart-approval-status.ts`, `validate-cart-approvals.ts`|cart approvals|storefront cart, checkout, approvals|divergent duplicate: `S/lib/util/get-cart-approval-status.ts` (approved = all vs any)|
|Cart access, verified cart–company association|`B/workflows/cart/utils/cart-access.ts`|404 (`authorizeCartAccessWorkflow`)|cart guard; approvals list and decision|ok|
|Store order read and return: owner, or company admin of the approved source cart (NIMBUS-177)|`B/workflows/order/utils/order-access.ts`|404 (`B/api/middlewares/ensure-order-access.ts`)|`GET /store/orders/:id`, `POST /store/returns`|ok|
|Order API enabled per company (NIMBUS-217)|`B/utils/order-api-access.ts`|403|order API; shipment jobs; Admin retry|ok|
|Business Central environment of a company: stored `country` `NO` (trimmed, any case) → NO, else DK (NIMBUS-261)|`B/utils/business-central-environment.ts`|environment (`B/workflows/company/workflows/resolve-business-central-account.ts`)|store BC routes, return creation, company sync, Admin BC customer routes|ok|
|Order transfer only without an account owner (NIMBUS-177)|`B/workflows/order/utils/order-transfer.ts`|400|`POST /store/orders/:id/transfer/request`|ok|
|BC company sync: fields written; updated/skipped/failed; customer not found writes the not-found record (time, environment, number; reported `skipped`), a found card clears it; blank currency → the environment's local currency (NIMBUS-261)|`B/workflows/company/steps/prepare-company-bc-sync.ts`; LCY: `B/workflows/company/utils/resolve-currency-code.ts`|workflow status|login sync, store company read, Admin sync route|ok|
|BC-managed company fields are read-only|`B/admin/routes/companies/bc-managed-fields.ts`|admin form; BC sync|storefront company card|ok|
|Company credit/blocked/reset fields and colleague spending limits: admin-only|`B/api/store/companies/company-projection.ts`|store profiles|storefront|ok; quotes: name and its `id`, message authors' `id` accepted (NIMBUS-269; `B/api/store/quotes/query-config.ts`)|
|Sent or recorded BC orders: duplicate protection and a force warning|`B/modules/order-ingestion/bc-integration-state.ts` (`hasBusinessCentralOrder`)|pure verdict|Admin widget; submission guard|ok|
|BC submission skips existing orders unless forced|`B/workflows/business-central-order/utils/admin-bc-integration.ts` (`shouldSkipBcSubmission`)|preparation outcome|automatic and Admin workflows|ok|
|Order line barcode resolution to BC item and size|`B/workflows/business-central-order/utils/resolve-order-line-item.ts`|line failures|BC order prepare step|ok|
|Shipment notice match, netting, revision, check schedule, line size (`TRCShipmentLine`), undo pairing|`B/workflows/shipment-notice/utils/`|pure verdicts|shipment discovery and check workflows|ok|
|BC order line name, extra description, size (NIMBUS-255)|`S/lib/util/bc-order-line-display.ts`|pure helper|BC order detail, return table|ok|
|Free-shipping threshold|`B/api/store/free-shipping/utils.ts`|`/store/free-shipping/prices`|`S/lib/data/fulfillment.ts`|ok|
|Supported and reference (`en`) locales|`B/modules/storefront-translation/service.ts`|`/store/ui-translations/:locale`; `default_locale` of `/store/country-languages`|`B/admin/lib/translations.ts`, `S/lib/data/country-languages.ts`|duplicates: `REFERENCE_LOCALE` (admin); `DEFAULT_LOCALE` in `S/lib/i18n/country-language-map.ts` (cold-outage fallback only)|
|Country-language deploy bootstrap skips countries with an unavailable legacy language (English default)|`B/workflows/storefront-translation/utils/country-language-scope.ts` (`skipUnavailableAssignments`)|`skipped` in the workflow result|`B/migration-scripts/seed-country-languages.ts`|ok|
|Runtime UI text from the DB, not `S/messages/*.json`|`B/modules/storefront-translation`|`/store/ui-translations/:locale` (300 s cache)|`S/lib/data/ui-translations.ts`|ok|
|Country language assignment and deactivation guard|`B/modules/storefront-translation/country-languages.ts`, `service.ts`|`/admin/country-languages`, `/store/country-languages`|Admin Translations page; `S/lib/data/country-languages.ts`|ok; `COUNTRY_LANGUAGE_MAP` (beside `DEFAULT_LOCALE`): approved cold-outage fallback|
|Email language, link country, text fallback|`B/workflows/transactional-email/utils/email-language.ts`, `email-texts.ts`|pure verdicts|reset, invitation emails|ok; built-in English `Emails` copy: approved fallback|
|Formatting tag and hreflang key of a country's language|`S/lib/i18n/formatting-locale.ts`, `S/lib/seo/locale-alternates.ts`|pure helpers|prices, dates; product, collection, category metadata|ok|

Domain types are duplicated in `B/types/` and `S/types/` (no shared package).

## Verification (`ai/architecture/verification.md`)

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

### Whole-branch checks

- New modules are registered in `apps/backend/medusa-config.ts`.
- Company-scoped store routes use `api/middlewares/ensure-role.ts`.
- New UI text is a translation key (`react/jsx-no-literals`).
- Only `NEXT_PUBLIC_*` variables reach client code; other secrets stay server-side.

## Rules (`ai/architecture/rules.md`)

Every rule ID, its severity and enforcement. Only findings that predate a rule are baselined (not
retrofitted); anything new fails, and a baseline is never regenerated to clear a finding. A
violation is a design error: never suppress it or weaken the rule to pass a task.

An exception to a rule is a human's decision, recorded in the plan's decisions with the rule, the
reason and who approved it; a worker that meets an approved exception does not stop on it again.

|Rule IDs|Severity|Enforced by|
|---|---|---|
|`bound-*` (`boundaries.md`)|high, blocker|review; `medusa lint` for module relationships|
|`lock-*`, `NO_LOCKING_IN_ROUTES` (`boundaries.md`)|high, blocker|review|
|`NO_UNKNOWN_CAST`, `data-schema-vs-model`, `data-core-read-workflows`, `data-no-core-internals`, `data-service-*` (`medusa-boundary.md`)|high|review|
|`data-core-write-workflows` (`medusa-boundary.md`)|high|review; baseline (order and fulfillment writes through the module service): `workflows/order/steps/update-order.ts`, `workflows/order-ingestion/steps/{create-ingested-order,update-order-ingestion-state}.ts`, `workflows/business-central-order/steps/record-bc-order-outcome.ts`, `migration-scripts/{initial-data-seed,add-missing-region-countries}.ts`|
|`limit-route-body`, `limit-service-one-module` (`layers.md`)|medium|review|
|`arch-*`, `data-*`, `type-*`, `file-*`, `logic-*`, `sdk-*` (Medusa skills)|as the skill states|review; `medusa lint` for workflow composition|
|`type-no-any`|high|review; baseline: 16 storefront files, `workflows/order/steps/update-order.ts`|
|`no-plan-id-comments` (task, slice, decision, test-case or scope ids in comments)|high|review|
|One home per business rule|high|`decisions.md`; review|
|`trust-no-client-company`: never authorize from client `metadata.company_id`|high, blocker|review; baseline: `workflows/hooks/order-created.ts`|
|`ui-text-translated`: storefront UI text is a translation key|medium|`react/jsx-no-literals` (warn)|

Open security findings 7 (spending limit per order only), 8 (client company id), 10 (claims live
preview bypasses login): read `docs/security-remediation.md` before touching carts, checkout or
company access.

<!-- tier0:end -->
