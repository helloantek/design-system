---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Agent Lanes (Patterns/Agent Lanes): several agents side by side on one time axis. Each lane is an agent with its blocks of work over the last minutes (done, running up to now, needing you, failed), linked by dashed hand-offs; the header counts what runs, needs you and failed. A block that needs you opens its question with Approve and Reject (Escape closes it); a failed block offers Retry. React `AgentLanes`, Angular `<section dsAgentLanes>`; `laneBlockPlace`, `laneHandoffs`, `laneStatus` and `lanesSummary` in ds-core.
