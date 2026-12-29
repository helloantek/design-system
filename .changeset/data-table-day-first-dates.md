---
"@helloantek/ds-core": patch
"@helloantek/ds-react": patch
"@helloantek/ds-angular": patch
---

Data Table: a date cell opened and closed without a change keeps its day, and a typed or pasted date is read the way `formatDate` writes dates, so "12.03.2026" from a day-first format no longer turns into 3 December. ds-core adds `parseDateCell`.
