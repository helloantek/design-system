---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Setup Guide (Patterns/Setup Guide): an onboarding panel for a corner of the dashboard. A bar with how many tasks are done, then groups of tasks that open one at a time; each task unlocks the next (locked ones have a dashed ring), a finished task and group strike through and the next group opens; Edit hides groups you do not need; it folds into a small bar and back, and says when everything is done. React `SetupGuide`, Angular `<ds-setup-guide>`; `guideTaskStates`, `guideGroupDone`, `guideOpenGroup` and `guideProgress` in ds-core.
