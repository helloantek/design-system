---
'@helloantek/ds-angular': patch
---

Dialog, Sheet and Drawer opened through `[(open)]` from outside: reopened right after Escape, they now stay open (the binding no longer misses the close and the reopen).
