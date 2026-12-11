---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Fallback Chain (Patterns/Fallback Chain): one request finding a model that answers. The request branches out to each model in its fallback order; the branch being tried is lit, a failed branch breaks off red with its reason, the answering model runs on to the response and later ones are not needed. Each model shows its time against the time-out and its cost; the header sums up the outcome, and Retry runs a request no model answered. React `FallbackChain`, Angular `<section dsFallbackChain>`; `fallbackOutcome`, `fallbackMarks` and `curvePath` in ds-core.
