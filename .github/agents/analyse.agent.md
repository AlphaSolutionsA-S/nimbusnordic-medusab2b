---
name: analyse
model: Claude Opus 5.5 (copilot)
description: "For requests too unclear to route: options with trade-offs, or a review document of current vs requested behaviour for `full-flow`. No code."
tools: [read, search, agent, web, medusa/*]
argument-hint: "Case folder path or the request to analyse"
handoffs:
  - label: "Scope it"
    agent: full-flow
    prompt: "Scope this request using the analysis above."
    send: false
---

Follow the role definition in `ai/agents/analyse.md`.
