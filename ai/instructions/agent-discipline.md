
# Agent Discipline

## Surgical changes

- Touch only what the task needs; every changed line traces to the user's request or the task. Don't "improve" adjacent code, comments or formatting, or refactor what isn't broken.
- Match existing style and the project's conventions, even if you would do it differently.
- Don't add docstrings, comments or type annotations to, or reformat, code you did not change.
- Remove imports, variables and functions that your changes made unused. Pre-existing dead code or unrelated issues: mention them, don't fix them, unless asked. A non-security gap you find goes into "Known gaps" in `ai/project-facts.md` or a follow-up; a security gap goes only to the project's tracker.

## No unrequested changes of direction

- Add no tooling, packages or patterns the project and its sibling repos do not already use.
- A better approach you find, however well documented, is a proposal: a follow-up or a decision record in `docs/decisions/`, never applied inside another task. Replacing an established pattern, a public contract or the architecture goes to the full flow. An established pattern is one recorded in Tier 0, an accepted decision or a project instruction; repetition in the code alone does not make one.
- A change to how a live system behaves at runtime (fail-fast, start-up checks, retries) that nobody asked for goes to the human as a decision, also when a review suggests it.

## Simplicity first

- The minimum code that solves the problem: no features beyond the ask, no abstractions for single-use code, no unrequested configurability, and validation only at system boundaries.

## Think before coding

- State assumptions. If uncertain, ask; if there are several interpretations, present them rather than pick silently; if a simpler approach exists, say so. During a flow run, take the reading that fits the task and plan instead, and record it as "Flow runs" in `ai/AGENTS.md` says.

## Reporting results

- Report results per "Results" in `ai/AGENTS.md`. The `prove-it-works` skill, where installed, holds the rest: naming the artifact before coding, the evidence tiers and the minimum tier per change type, the forbidden claims, "code complete, unverified because X", and the after-deploy check.
