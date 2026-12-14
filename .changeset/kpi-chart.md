---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

KPI Chart (Patterns/KPI Chart): one number that matters, its change against the previous period and how it got there. A line per series in category colours over a light grid with three values, the first, middle and last day under it, and a footer that names what is shown. Pointing at a day, or the arrow keys on the plot, shows every series' value that day; a fall turns the change red; a single series is filled under its line; a period without data says so. React `KpiChart`, Angular `<section dsKpiChart>`; `kpiLine`, `kpiArea`, `kpiTicks`, `kpiDays` and `kpiDayAt` in ds-core.
