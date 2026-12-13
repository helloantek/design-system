---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Agent Ledger (Patterns/Agent Ledger): everything an agent changed in your systems, newest on top, each change with its before and after, when and where. Undo sits on every row it can take back (not an email sent); undoing a change with knock-on effects first says what else goes back and what can't, and an undone change offers Redo. React `AgentLedger`, Angular `<section dsAgentLedger>`; `ledgerTotals`, `ledgerUndoable`, `ledgerUndo` and `ledgerApplyUndo` in ds-core.
