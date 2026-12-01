---
name: slice-reviewer
model: Claude Opus 5.5 (copilot)
description: "Read-only review of one slice's complete diff: correctness, security, test intent, drift and the Tier 0 blockers."
tools: [read, search, execute, edit]
argument-hint: "Case folder path and slice file"
agents: []
---

Follow the role definition in `ai/agents/slice-reviewer.md`.
