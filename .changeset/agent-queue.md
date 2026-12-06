---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Agent Queue (Patterns/Agent Queue): a job queue that feeds a fixed number of agent workers. The header pauses or resumes it and adds or removes a worker; the stats show what waits, what runs, the throughput and the 95th percentile wait; below, the next jobs, what each worker runs and how far it got, what finished and failed, the latest failure with Retry, and the queue depth over the last 2 minutes, amber while paused. React `AgentQueue`, Angular `<section dsAgentQueue>`; `queueDepthChart` and `bumpPath` in ds-core.
