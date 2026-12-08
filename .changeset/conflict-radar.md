---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Conflict Radar (Patterns/Conflict Radar): agents working on their own branches, and where they get in each other's way. A row per file and a column per agent: a violet mark where the agent changed the file, amber marks joined by a line where agents changed the same lines, green for the way that was kept. The panel shows the first conflict to settle with each agent's way in one sentence; pick one and, once applied, the file is kept. Merge unlocks once every conflict is settled. React `ConflictRadar`, Angular `<section dsConflictRadar>`; `conflictRow`, `conflictTotals` and `openConflictFile` in ds-core.
