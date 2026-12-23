---
'@helloantek/ds-angular': patch
---

Filter Bar (Angular): Escape and the × always empty the search field. When either came right after typing, before change detection had run, the phrase stayed in the field although the search was cleared.
