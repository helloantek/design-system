---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Trace Waterfall (Patterns/Trace Waterfall): where the time and money of an agent run go. Every LLM call, tool call and sub-agent is a bar on a timeline, nested under the agent that made it, with its time and cost; the header adds up duration, cost, tokens, calls and errors. A live run grows into now, the slowest call is marked once it is done, a failed call is red and opens to its error and input, and an agent folds into one row of segments. React `TraceWaterfall`, Angular `<section dsTraceWaterfall>`; `traceTotals`, `traceRows`, `traceSlowest`, `timeAxis` and `formatSeconds` in ds-core.
