---
name: standard-flow
model: Claude Opus 5.5 (copilot)
description: "Work within the existing architecture that needs a design choice: one short plan with implementation slices, one gate, then the dispatcher."
tools: [read, search, web, edit, agent, todo, com.atlassian/atlassian-mcp-server/*, medusa/*]
argument-hint: "Case folder path, e.g. issues/NIMBUS-150"
handoffs:
  - label: "Start Implementation"
    agent: dispatcher
    prompt: "Run the slices in the manifest above. Refuse unless the manifest states **Ready for Dispatch:** true."
    send: false
  - label: "Escalate to full flow"
    agent: full-flow
    prompt: "Scope this as escalated above."
    send: false
---

Follow the role definition in `ai/agents/standard-flow.md`.
