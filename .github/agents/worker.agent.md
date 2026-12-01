---
name: worker
model: Claude Opus 5.5 (copilot)
description: "Implements one slice, test-first where the risk is, and writes its section of the implementation record; a fresh one continues the slice for rework. Also runs consolidation. No commits."
tools: [read, search, execute, edit, medusa/*]
argument-hint: "Case folder path and slice file"
agents: []
---

Follow the role definition in `ai/agents/worker.md`.
