---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Agent Tree (Patterns/Agent Tree): who started whom. An orchestrator and its sub-agents as a live tree, each card with its status, model, task, the cost of its whole branch and its time; the header counts agents, who runs, needs you and failed, and the total cost. A branch folds to one line with how many agents it hides and what they cost. A failed sub-agent opens its branch and offers Retry. React `AgentTree`, Angular `<section dsAgentTree>`; `treeTotals`, `treeCost`, `treeBelow`, `treeAncestors` and `measureTreeLinks` in ds-core.
