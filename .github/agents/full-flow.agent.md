---
name: full-flow
model: Claude Opus 5.5 (copilot)
description: "The architect for work that changes the architecture or is on the always-full list: the scope, then the plan with its slices, a human gate after each."
tools: [read, search, web, edit, agent, todo, com.atlassian/atlassian-mcp-server/*, medusa/*]
argument-hint: "Case folder path, e.g. issues/NIMBUS-150"
handoffs:
  - label: "Start Implementation"
    agent: dispatcher
    prompt: "Run the slices in the manifest above. Refuse unless the manifest states **Ready for Dispatch:** true."
    send: false
  - label: "Hand down to standard flow"
    agent: standard-flow
    prompt: "Plan this as handed down above."
    send: false
  - label: "Hand down to light flow"
    agent: light-flow
    prompt: "Fix this as handed down above."
    send: false
---

Follow the role definition in `ai/agents/full-flow.md`.
