---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Changeset Review (Patterns/Changeset Review): every file an agent changed, with a decision per hunk. Each file shows how many of its hunks are decided; an open file lists its hunks as a diff with Accept and Reject, a decided hunk keeps its verdict with Undo, and a rejected one takes a reason for the agent. Apply takes only the accepted hunks and folds the card to a line with the commit. React `ChangesetReview`, Angular `<section dsChangesetReview>`; `changesetCount`, `changesetFileCount`, `decideHunk` and `rejectUndecidedHunks` in ds-core.
