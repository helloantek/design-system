---
'@helloantek/ds-react': patch
'@helloantek/ds-angular': patch
---

Fixes from the review of stages 8 to 10:

- Retry Timeline: the countdown stops at 0 and asks for the try once, instead of counting below zero and calling `onRetry` / `(retry)` every second until the try arrives.
- Agent Terminal: with more than one command waiting, Enter and Esc answer the command whose well has focus (React answered the first one), and focus moves to the next waiting command after a decision.
- Cost Estimate: figures no longer stop halfway through their count when the same numbers arrive again (Angular), or when an effect runs twice in Strict Mode (React).
- Session Replay: a parent that passes new but equal `steps` no longer restarts the current step's wait, so playback keeps going.
- Command (Angular): Enter right after typing runs the first match of the new search, not the item selected before.
