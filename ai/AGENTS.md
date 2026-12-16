# AI base — Nimbus Nordic

This directory (`ai/`) is the single source of truth for this repository's AI assets: the
architecture contract, skills, agents and instructions. Every tool the team uses reads the same
content through thin pointer stubs in its own folder (`.claude/`, `.github/`, `.agents/`, `.codex/`,
root `CLAUDE.md` / `AGENTS.md`). Edit content here only; see [CONTRIBUTING.md](./CONTRIBUTING.md).
Run `pnpm ai:check` after any change to `ai/`.

This base was bootstrapped from the Alpha Solutions harness; `ai/harness.json` records the version.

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

## Architecture contract (Tier 0)

The files in `ai/architecture/` are the contract every agent works to, loaded in every session.
Edit them only there, then run `pnpm ai:check --fix`.

@architecture/layers.md
@architecture/boundaries.md
@architecture/medusa-boundary.md
@architecture/data-ownership.md
@architecture/decisions.md
@architecture/verification.md
@architecture/rules.md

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

## Agents

Every handoff between scope, plan and implementation needs an explicit, separate go-ahead from a
human; approving one stage's output does not start the next. Triage is the protocol under "Starting
work", run in the main session.

|Agent|Purpose|
|---|---|
|`light-flow`|Clear fixes and small changes: reproduce and find the cause (bugs), a short task, one worker and one review, local commit and change report; escalates when the work needs more.|
|`standard-flow`|Work within the existing architecture that needs a design choice: one short plan with implementation slices, one gate, then the dispatcher.|
|`full-flow`|The architect for work that changes the architecture or is on the always-full list: the scope, then the plan with its slices, a human gate after each.|
|`analyse`|For requests too unclear to route: options with trade-offs, or a review document of current vs requested behaviour for `full-flow`. No code.|
|`dispatcher`|Runs an approved plan slice by slice (worker, focused checks, fresh review, local commit), the whole-branch pass and the final gate, then fix commits, PR description and cleanup. Never pushes.|
|`worker`|Implements one slice, test-first where the risk is, and writes its section of the implementation record; a fresh one continues the slice for rework. Also runs consolidation. No commits.|
|`slice-reviewer`|Read-only review of one slice's complete diff: correctness, security, test intent, drift and the Tier 0 blockers.|
|`integration-reviewer`|Whole-branch review against the plan, wiring and stale references; writes the deviation report with its summary first. Read-only on source.|

## Instructions

Path-scoped conventions, applied automatically in each tool to matching files.

|Instruction|Applies to|
|---|---|
|`agent-discipline`|everything|
|`commit-messages`|everything|
|`typescript-style`|`**/*.{ts,tsx,mts,cts}`|
|`medusa-backend`|`apps/backend/**`|
