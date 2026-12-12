---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Root Cause Tree (Patterns/Root Cause Tree): an agent working out why something failed. Hypotheses hang under the failure through AND / OR gates, each with the files it points at and where its check stands; the way to the ones still in play is lit (blue while checking, red once the cause is found) and ruled-out ones fade. A node opens its evidence and next steps below the tree; when every hypothesis is ruled out, the agent says what it needs. React `RootCauseTree`, Angular `<section dsRootCauseTree>`; `causeLayout`, `causeState` and `causeTotals` in ds-core.
