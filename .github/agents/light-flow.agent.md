---
name: light-flow
model: Claude Opus 5.5 (copilot)
description: "Clear fixes and small changes: reproduce and find the cause (bugs), a short task, one worker and one review, local commit and change report; escalates when the work needs more."
tools: [read, search, execute, edit, agent, com.atlassian/atlassian-mcp-server/*, medusa/*]
argument-hint: "Issue key (e.g. NIMBUS-150) or case folder path"
agents: [worker, slice-reviewer]
handoffs:
  - label: "Escalate to standard flow"
    agent: standard-flow
    prompt: "Plan this as escalated above."
    send: false
  - label: "Escalate to full flow"
    agent: full-flow
    prompt: "Scope this as escalated above."
    send: false
---

Follow the role definition in `ai/agents/light-flow.md`.
