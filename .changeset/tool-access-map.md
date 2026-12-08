---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Tool Access Map (Patterns/Tool Access Map): one agent in the middle with every tool it can reach around it. Tools it was given sit on the left with their call count and last call, the one it calls right now pulses and a failed one turns red; tools it may use and tools it has no access to (dashed) sit on the right. Opening a tool lists its calls and replays the last one. Switch agents at the top. React `ToolAccessMap`, Angular `<section dsToolAccessMap>`; `toolAccessSides`, `toolAccessTotals` and `measureToolAccessLinks` in ds-core.
