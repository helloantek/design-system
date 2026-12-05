---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Agent Checkpoints (Patterns/Agent Checkpoints): an agent's run as a line of checkpoints, like git for agents. Each has the tool's logo, what it did, the files it changed and when; the way to the current checkpoint is blue. Pointed at or focused, Rewind takes the place of a checkpoint's files and time; after a rewind the new attempt branches out and the checkpoints it left stay, faded. React `AgentCheckpoints`, Angular `<section dsAgentCheckpoints>` (logos through `<ng-template dsAgentCheckpointsIcon>`); the line is `checkpointLines` in ds-core.
