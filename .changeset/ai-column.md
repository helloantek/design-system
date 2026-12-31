---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

AI Column (Patterns/AI Column): a table column the AI fills row by row from one prompt. Run fills the cells from the top (queued, placeholder bars, the answer with its source on hover), a failed cell says why with Retry, the head counts how far it got with a line under the AI column, Stop clears the queue, and the head shows the prompt on hover or focus. React `AIColumn`, Angular `<section dsAIColumn>`; `aiColumnProgress`, `aiColumnRunning`, `aiColumnStart`, `aiColumnAdvance`, `aiColumnStop` and `aiColumnRetry` in ds-core.
