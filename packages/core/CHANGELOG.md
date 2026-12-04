# @helloantek/ds-core

## 2.63.0

### Minor Changes

- 2710703: Angular: Date Picker (`dsDatePicker`), Message Scroller (`dsMessageScroller` with `dsMessageScrollerItem`) and the charts (`dsBarChart`, `dsLineChart`, `dsAreaChart`, `dsPieChart`, `dsRadialChart`, with `dsChartLegend`, `dsChartTooltip`, `dsChartSwatch`, `dsChartGrid` and `dsChartAxis`), with the same markup as ds-react; ds-angular now has every ds-react component. The charts' scale, colours, line paths and keyboard targets move to ds-core (`niceMax`, `chartColor`, `linearPath`, `monotonePath`, `stepPath`, `chartIndexAt`, `chartKeyTarget`), so both adapters share them; ds-react still exports `niceMax` and `chartColor`. React's Date Picker with `input` inside a Field no longer lists the Field's description twice in `aria-describedby`.
- 2141b03: Angular: AI Trace (`dsTrace`, `dsTraceLine`, `dsTraceCollapsible`, `dsTraceContent`, `dsTraceCode`), Diff (`dsDiff`, `dsDiffLine`, `dsDiffFold`, `dsDiffActions`, `dsDiffSplit` with `dsDiffSide`, `dsDiffToken`, `dsDiffWord`) and Carousel (`dsCarousel` with `*dsCarouselSlide`), with the same markup as ds-react. `diffLines`, `diffWords` and the Carousel's `toneUnder` move to ds-core, so both adapters share them; ds-react still exports `diffLines` and `diffWords`.

## 2.62.0

## 2.61.0

## 2.60.0

### Minor Changes

- 6de40eb: Attachment and File Icon for Angular, with the same markup as ds-react. `<div dsAttachment>` (`type`: file, file-sm, card, image; `state`: done, uploading, error; `title`, `description`, `error`, `uploadingLabel`, `typeLabel`, `src`, `href`, `target`) takes an icon marked `dsAttachmentIcon` (by default the File Icon for the title's extension) and buttons marked `dsAttachmentAction`; `<div dsAttachmentGroup>` lines several up (`direction`). `<svg dsFileIcon>` (`variant`, `size`, `title`) draws Figma's File Icons. `fileIconFor(name)` now lives in ds-core and is shared by both adapters (ds-react still exports it).
- 105e8ec: Slider and Calendar for Angular, with the same markup and behaviour as ds-react. `<ds-slider>` (a value or a `[from, to]` range, `min` / `max` / `step`, vertical, `block` and `scrubber` looks with marks and a thumb dot, a label row, form submission; Reactive Forms and `ngModel`) and `<div dsCalendar>` (single or range, several months, label or dropdown navigation, disabled days, locale and week start, footer and aside presets). The date and slider maths moves to ds-core (`calendarWeeks`, `calendarWeekdays`, `calendarKeyTarget`, `addMonths`… and `sliderSnap`, `sliderFraction`, `sliderKeyTarget`, `sliderNearestThumb`), which ds-react now uses too.

## 2.59.0

### Minor Changes

- 05e0e03: Angular Pagination (`<nav dsPagination [(page)]>` with `getHref`, `siblingCount`, `boundaryCount`, `iconsOnly`, `showFirstLast`, `align` and `labels`), with the same markup as ds-react. `paginationRange` moves to ds-core (ds-react still exports it). `<ds-select>` takes `triggerStyle`, the field box's inline style (React's `style`). Table gains the "Toolbar and pagination" story in Angular.

## 2.58.1

## 2.58.0

### Minor Changes

- badf009: The patterns Context Window, AI Answer, Cited Answer and Inline Diff for Angular, with the React components' markup and behaviour: `<section dsContextWindow>`, `<article dsAIAnswer>` (with `dsAIAnswerPoints`, `dsAIAnswerPoint`, `dsAIAnswerCitation`, `dsAIAnswerCaret`), `<article dsCitedAnswer>` and `<section dsInlineDiff>` (Y and N on the focused edit, Accept all, Reject all, Undo). The Context Window maths, `formatTokens` and `contextCells`, moved to ds-core (ds-react re-exports them as before).

## 2.57.0

## 2.56.0

### Minor Changes

- c354e7d: New package `@helloantek/ds-core`: the behaviour the adapters share, without a framework (ADR 0002). It starts with popup placement (`computePlacement`), list navigation (`moveEnabled`, `firstEnabled`, `lastEnabled`, `pageEnabled`), type-ahead (`Typeahead`) and `revealInList`. `@helloantek/ds-react` now uses it for every popup's placement, Select's keyboard navigation and type-ahead, and list scrolling in Select, Combobox and Command; its API and behaviour do not change. `ds-core` is installed with `ds-react` as a dependency.
