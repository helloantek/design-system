---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Agent Handoff (Patterns/Agent Handoff): agents that hand work on to each other, in relay order. Each agent shows its model, cost, whether it works and what it does next; between two agents a column lists what was handed on, latest on top. An opened handoff shows the items that went along; a lost one says why and can be added back. A handoff can be dragged (or moved with Alt+→) only further down the relay, onto the agent that takes it. A narrow layout stacks an agent, its handoffs and the next agent. React `AgentHandoff`, Angular `<section dsAgentHandoff>` with `dsAgentHandoffIcon` templates; ds-core `handoffColumns`, `handoffTargets` and `giveHandoff`.
