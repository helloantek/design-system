---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Workflow Canvas (Patterns/Workflow Canvas): an automation drawn as steps linked left to right, a condition branching into Yes and No. While it runs the current step pulses and the link to it turns blue; done steps turn green, a broken one red, a branch the run skipped fades with dashed links. Steps drag (by touch after a short hold, so a swipe scrolls), Tidy up puts them back in columns, a click selects a step and the footer tells what it did; Plan B switch, Run and Retry. React `WorkflowCanvas`, Angular `<section dsWorkflowCanvas>`; `workflowLayout`, `workflowRoute`, `workflowPath`, `workflowLabelAt`, `workflowLinkState`, `workflowDrag`, `attachWorkflowDrag` and `sameLayout` in ds-core.
