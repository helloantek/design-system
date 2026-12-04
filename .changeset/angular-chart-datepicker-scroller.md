---
'@helloantek/ds-angular': minor
'@helloantek/ds-core': minor
'@helloantek/ds-react': patch
---

Angular: Date Picker (`dsDatePicker`), Message Scroller (`dsMessageScroller` with `dsMessageScrollerItem`) and the charts (`dsBarChart`, `dsLineChart`, `dsAreaChart`, `dsPieChart`, `dsRadialChart`, with `dsChartLegend`, `dsChartTooltip`, `dsChartSwatch`, `dsChartGrid` and `dsChartAxis`), with the same markup as ds-react; ds-angular now has every ds-react component. The charts' scale, colours, line paths and keyboard targets move to ds-core (`niceMax`, `chartColor`, `linearPath`, `monotonePath`, `stepPath`, `chartIndexAt`, `chartKeyTarget`), so both adapters share them; ds-react still exports `niceMax` and `chartColor`. React's Date Picker with `input` inside a Field no longer lists the Field's description twice in `aria-describedby`.
