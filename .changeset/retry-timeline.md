---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Retry Timeline (Patterns/Retry Timeline): a failing step and its tries, each wait twice as long as the last. A countdown leads to the next try, Hold stops it, Retry now skips it, and each try shows its error. After the last one come Use fallback and Retry. React `RetryTimeline`, Angular `<section dsRetryTimeline>`; `retryDelay`, `retryState` and `retryPositions` in ds-core.
