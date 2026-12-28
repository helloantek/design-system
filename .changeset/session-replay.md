---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Session Replay (Patterns/Session Replay): a finished run played back step by step. The timeline is a slider with a block per step (LLM calls violet, tools cyan, failures red) to drag or move with the arrow keys; Play runs through the steps at 1× or 2×, and the list and the output follow. A failed step can open in the logs. React `SessionReplay`, Angular `<section dsSessionReplay>`; `replayWindow`, `replayStepAt`, `replayWait` and more in ds-core.
