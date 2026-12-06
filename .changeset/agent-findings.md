---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Agent Findings (Patterns/Agent Findings): a swarm of agents checking something at once. One row per agent with what it checks now, its progress and how many critical issues and warnings it found, added up in the header. Below, the findings arrive in a short feed, newest on top, each with its severity, the agent, the place and when; once every agent is done the feed lists all of them, most severe first, or says all checks passed. A finding opens to its detail with Open in editor and Dismiss. React `AgentFindings`, Angular `<section dsAgentFindings>`; `findingTotals`, `findingsOrder`, `findingProgressStep` and `agentDone` in ds-core.
