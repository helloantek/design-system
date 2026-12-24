---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Agent Terminal (Patterns/Agent Terminal): the shell an agent works in, where every command waits behind Run or Deny. Finished commands show their status, time and output; the waiting one stands in a well with the agent's reason, Run (Enter), Deny (Esc) and a box to stop asking for that exact command. A running command has Stop, a denied one is struck through, a failed one shows its exit code and the error, and the agent's reply follows. React `AgentTerminal`, Angular `<section dsAgentTerminal>`; `agentTerminalState` in ds-core.
