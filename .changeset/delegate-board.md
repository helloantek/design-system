---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Delegate Board (Patterns/Delegate Board): hand work to your agents by dragging it onto them. Unassigned tasks wait on the left; each agent shows its model, rate, queue (the running task first) and when it will be free. While a task is over an agent, the agent previews its new "busy until". With the keyboard, Enter picks a task up, the arrow keys choose an agent, Enter hands it over and Escape puts it back. Auto says new tasks go to whoever is free first; a task no agent can take says why. React `DelegateBoard`, Angular `<section dsDelegateBoard>`; `delegateBusyUntil` and `delegateKeyTarget` in ds-core.
