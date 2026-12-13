---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Scheduled Runs (Patterns/Scheduled Runs): agent tasks sorted into a week of usage-limited sessions. Each task shows its agent, what it touches and how much of a session it needs; each session fills up to its limit, and a big task is split across two. Auto places everything; in Manual you pick up a task (or drag it) and see the session fill before you drop it. A session over its limit says so. React `ScheduledRuns`, Angular `<section dsScheduledRuns>`; `sessionUsage`, `scheduleRowHeight`, `scheduleShareHigh` and `autoPlace` in ds-core.
