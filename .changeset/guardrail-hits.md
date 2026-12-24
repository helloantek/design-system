---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Guardrail Hits (Patterns/Guardrail Hits): the log of what an AI feature's safety filters caught, filtered by what was done (blocked or redacted). A hit opens to the words that set it off next to what the model was shown, and can be marked "Not a hit" with Undo; with no hits the card says how many messages were checked. React `GuardrailHits` and `GuardrailMatch`, Angular `<section dsGuardrailHits>`; `guardrailHitsShown`, `guardrailCounts` and `markGuardrailHit` in ds-core.
