---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Fan-out Grid (Patterns/Fan-out Grid): one agent hands a big job to many workers, and every task is a cell on a live grid (waiting, running, retrying, done or failed). The header sums up progress, cost and the time left (or how long it took); the legend counts each status; Retry failed sends the failed ones again, and once all are done Open results. Hovering a cell, or moving to it with the arrow keys (one tab stop for the whole grid), opens its card; Escape closes it. React `FanoutGrid`, Angular `<section dsFanoutGrid>`; `fanoutCounts`, `fanoutKeyTarget` and `fanoutTipPlace` in ds-core.
