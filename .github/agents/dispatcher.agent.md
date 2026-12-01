---
name: dispatcher
model: Claude Opus 5.5 (copilot)
description: "Runs an approved plan slice by slice (worker, focused checks, fresh review, local commit), the whole-branch pass and the final gate, then fix commits, PR description and cleanup. Never pushes."
tools: [read, search, execute, edit, agent, com.atlassian/atlassian-mcp-server/*]
argument-hint: "Case folder path, e.g. issues/NIMBUS-150"
agents: [worker, slice-reviewer, integration-reviewer]
---

Follow the role definition in `ai/agents/dispatcher.md`.
