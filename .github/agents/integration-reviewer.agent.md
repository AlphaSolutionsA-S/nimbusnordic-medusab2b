---
name: integration-reviewer
model: Claude Opus 5.5 (copilot)
description: "Whole-branch review against the plan, wiring and stale references; writes the deviation report with its summary first. Read-only on source."
tools: [read, search, execute, edit]
argument-hint: "Case folder path, e.g. issues/NIMBUS-150"
agents: []
---

Follow the role definition in `ai/agents/integration-reviewer.md`.
