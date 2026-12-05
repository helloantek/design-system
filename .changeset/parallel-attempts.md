---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Parallel Attempts (Patterns/Parallel Attempts): an agent tries the same task several ways at once and the best one wins. Every attempt is a row with its model, approach, the step it is on and a live bar; when it finishes it gets a score. Once all have finished they are ranked: the best is marked and picked, a failed one says why, Use this one picks another, with Undo back to the best and Open the change. React `ParallelAttempts`, Angular `<section dsParallelAttempts>`; ds-core `bestAttempt`, `rankAttempts`, `attemptsSettled` and `attemptsFinished`.
