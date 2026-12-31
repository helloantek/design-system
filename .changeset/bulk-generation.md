---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Bulk Generation (Patterns/Bulk Generation): AI writes one field for many rows. Set up picks the rows, the field it writes into (a field AI can't write is disabled) and an instruction whose {Column} marks show in violet, with Insert a column at the caret and a preview on a few rows; while it runs, counts, cost and a map with a tile per row, Pause (the rows that write finish, no new ones start), Resume, Cancel and Retry; review keeps every done row until it is dropped (Keep all goes mixed) before Apply; applied counts what was saved, says what kept its old text and offers Undo. React `BulkGeneration`, Angular `<section dsBulkGeneration>`; `instructionSegments`, `insertColumn`, `bulkProgress`, `bulkReview` and `bulkAppliedNote` in ds-core. Select options take a `selectedLabel` for the trigger ("Description · replaces the current text"), in React and Angular; Angular's Remix icons add quill-pen-ai.
