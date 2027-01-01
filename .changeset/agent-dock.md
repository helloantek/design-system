---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Agent Dock (Patterns/Agent Dock): background agents in a corner. Folded, a pill with a ring of eighths per agent that needs you or runs and a count ("3 running · 1 needs you"); open, a card with a row per agent, what needs you first: its step, Approve and Deny for its question, Open once done, Retry once failed, Clear done and Collapse (Escape folds it, focus goes back to the pill). The Live Pill shows one agent's run in an app header: the pill opens a card with the steps, a progress bar, Stop, Hide and Open run, and once the run ends it shows the result with Undo. React `AgentDock` and `LivePill`, Angular `<div dsAgentDock>` and `<div dsLivePill>`; `agentDockOrder`, `agentDockSummary`, `agentDockRings`, `progressRing` and `livePillProgress` in ds-core.
