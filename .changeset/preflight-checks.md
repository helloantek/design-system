---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Preflight Checks (Patterns/Preflight Checks): the checks before a run that is hard to undo, each with its status and what it found. Run waits for them, a warning lets it run anyway with the reason in view, a failure holds it back with the details open and Check again. React `PreflightChecks`, Angular `<section dsPreflightChecks>`; `preflightSummary` in ds-core.
