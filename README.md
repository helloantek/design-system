# @helloantek design system

One UI kit, many brands, any platform. Components are designed in Figma, implemented once, verified against Figma in CI and themed per brand through tokens.

| Package | What it is | Who uses it |
|---|---|---|
| [`@helloantek/ds-tokens`](packages/tokens) | Figma variables → CSS, JS, Swift, Kotlin for every brand | every project |
| [`@helloantek/ds-css`](packages/css) | Component styles as plain CSS classes, built only on tokens | every web project |
| [`@helloantek/ds-core`](packages/core) | Framework-free behaviour the adapters share: popup placement, list navigation, type-ahead ([ADR 0002](docs/adr/0002-angular.md)) | `ds-react` and `ds-angular`; installed with them |
| [`@helloantek/ds-react`](packages/react) | React components (markup + classes) | React / Next.js |
| [`@helloantek/ds-angular`](packages/angular) | Angular 22 components (markup + classes, the same as `ds-react`): every `ds-react` component and pattern ([ADR 0002](docs/adr/0002-angular.md)) | Angular |
| [`apps/storybook`](apps/storybook) | Documentation with brand and colour-scheme switchers; composes the Angular Storybook ([`apps/storybook-angular`](apps/storybook-angular)): the toolbar's **React / Angular** switch shows each story from either build | design, development |

Why it is split this way: [ADR 0001](docs/adr/0001-layered-packages.md). How an Angular adapter fits in: [ADR 0002](docs/adr/0002-angular.md). It is based on the [Button pilot](docs/pilot/2026-10-button/REPORT.md).

**Source of truth:** Figma file Sort UI 2.0 (`4JnqgEbdlnKgiFrfmiwEZw`); Badge and Status Badge stay on Sort UI 1.3 (`4tiBR2hKd4yvQehtKhM9OY`), see the [migration plan](docs/migration-sort-ui-2.md). **Components:** Alert, Alert Dialog, Avatar (with Avatar Badge, Avatar Group and Status Badge), Badge, Button, Button Group, Card, Checkbox, Combobox, Context Menu, Dropdown Menu, Input, Marker, Radio, Select, Sonner, Switch, Textarea, Tooltip. Planned: see [backlog](docs/backlog.md). **Brands:** `theme-1`.

## Using it in a project

Packages are published to GitHub Packages. Add an `.npmrc` with a token that can read packages:

```ini
@helloantek:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

### React / Next.js

```sh
npm i @helloantek/ds-tokens @helloantek/ds-css @helloantek/ds-react @fontsource/inter
```

```tsx
// once, at the app root
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@helloantek/ds-tokens/css/theme-1.css'; // the project's brand
import '@helloantek/ds-css';

import { Button } from '@helloantek/ds-react';

<Button variant="secondary" leadingIcon={<RiAddLine />}>Add</Button>
```

Colour scheme: `data-ds-scheme="dark"` on `<html>` (or any section), `"system"` to follow the OS. Light is the default.

Icons: Remix Icons (`@remixicon/react`) first, lucide (`lucide-react`, installed by the project) for the few Remix lacks ([docs/icons.md](docs/icons.md)). Every icon slot takes either: the component sizes it and colours it with `currentColor`, and ds-css draws lucide's lines at Sort UI 2.0's 1.25 px at any size (`--icon-stroke-width` on the icon or a parent changes it). Storybook: Playground → Remix and lucide.

```tsx
import { RiShareLine } from '@remixicon/react';
import { Telescope } from 'lucide-react';

<Button variant="outline" leadingIcon={<RiShareLine />}>Share</Button>
<TraceLine icon={<Telescope />}>Planned 5 questions</TraceLine>
```

On phones, components turn off the browser's grey tap highlight (they draw their own states); `-webkit-tap-highlight-color` on your own element brings it back.

### Angular

Angular 22, with the same markup and classes as `ds-react` (each Angular story is checked against its React twin):

- **Components (61):** Accordion, AI Chat Composer, AI Trace, Alert, Alert Dialog, Aspect Ratio, Attachment, Avatar, Badge, Breadcrumb, Bubble, Button, Button Group, Calendar, Card, Carousel, Chart, Checkbox, Collapsible, Combobox, Command, Context Menu, Date Picker, Dialog, Diff, Drawer, Dropdown Menu, Empty, Field, File Icon, Filter Chip, Hover Card, Input, Input OTP, Item, Kbd, Marker, Menubar, Message, Message Scroller, Navigation Menu, Pagination, Popover, Progress, Radio, Select, Separator, Sheet, Sidebar, Slider, Sonner, Spinner, Stepper, Switch, Table, Tabs, Textarea, Toggle, Toggle Group, Tooltip, Usage Bar.
- **Patterns (118):** Agent Builder, Agent Card, Agent Checkpoints, Agent Cursors, Agent Dock, Agent Findings, Agent Fleet, Agent Gallery, Agent Graph, Agent Handoff, Agent Inbox, Agent Lanes, Agent Ledger, Agent Monitor, Agent Plan, Agent Queue, Agent Recap, Agent Steering, Agent Terminal, Agent Trail, Agent Tree, AI Answer, AI Column, Approval Card, Approval Gates, Artifact Panel, Automation Card, Autonomy Dial, Away Summary, Billing Schedule, Branch Switcher, Breakdown Chart, Browser Frame, Bulk Generation, Change Preview, Change Summary, Changeset Review, Cited Answer, Collaboration Stream, Comment Thread, Comments Panel, Compact Breakdown, Conflict Radar, Context Map, Context Window, Conversation List, Cost Estimate, Cost Waterfall, Data Table, Date Range Picker, Decision Card, Decision Inbox, Decision Tree, Delegate Board, Dropzone, Email Draft, Eval Compare, Eval Scorecard, Experiment Card, Extracted Fields, Fallback Chain, Fan-out Grid, Filter Bar, Guardrail Hits, Injection Warning, Inline Diff, Integration Picker, Integration Settings, Judge Bracket, KPI Chart, MCP Servers, Memory Panel, Mention Menu, Message Actions, Model Picker, NL Filter, Notification Stack, Parallel Attempts, Permission Request, Pinned Context, Plan vs Actual, Policy Block, Preflight Checks, Profile Menu, Progress Tracker, Project Card, Prompt Library, Prompt Playground, Prompt Versions, Reaction Bar, Research Progress, Response Variants, Retry Timeline, Review Center, Root Cause Tree, Run Logs, Running Now, Scheduled Runs, Session Replay, Setup Guide, Smart Recommendation, Source Viewer, Stepper Form, Tag Input, Thinking Loader, Thinking State, Tips Panel, Token Budget, Tool Access Map, Tool Call Card, Tool Catalog, Trace Waterfall, Trust Levels, Usage Meter, Voice Input, Welcome Screen, Workflow Canvas, Writing Assistant.
In Storybook, the toolbar's **Framework** switch shows each story from either build.

Usage:

```sh
npm i @helloantek/ds-tokens @helloantek/ds-css @helloantek/ds-angular @fontsource/inter
```

Load the same two CSS files (in `angular.json` `styles`, or `@import` them in your global stylesheet), then import the standalone components. They sit on native elements, so the markup is the same as React's:

```ts
import { DsBadge, DsButton, DsLeadingIcon } from '@helloantek/ds-angular';

@Component({
  imports: [DsButton, DsBadge, DsLeadingIcon],
  template: `
    <button dsButton variant="outline"><svg dsLeadingIcon …></svg>Share</button>
    <span dsBadge color="blue">New</span>
  `,
})
```

Inputs are named after the Figma properties, as in React (`variant`, `size`, `badge`, `color`, `dot`…). Icon slots are marked on the projected element: `dsLeadingIcon`, `dsTrailingIcon`, `dsIcon` (an icon-only button, named with `aria-label`), `dsImage`. A badge's Close Icon is `removable` with the `(remove)` output. Storybook: switch **Framework** in the toolbar to **Angular**. Kbd is `<kbd dsKbd>` (`<kbd dsKbdGroup>` for a shortcut, `label` for a symbol's spoken name), Spinner `<span dsSpinner>` (`decorative`), Toggle `<button dsToggle [(pressed)]>`, Toggle Group `<div dsToggleGroup type="single" [(value)]>` with `<button dsToggle value="…">` items (one Tab stop, arrow keys), Avatar `<span dsAvatar>` inside `<span dsAvatarGroup>` (`max`, `total`), with badges marked `dsAvatarBottomBadge` (Figma "badge": `<span dsAvatarBadge>`) or `dsAvatarTopBadge` (the Sort UI 1.3 `<span dsStatusBadge variant>`). Stepper is `<ol dsStepper>` with `[steps]` and `[current]`, or with `<li dsStepperItem>` children (numbered by their place). Attachment is `<div dsAttachment>` (`type`, `state`, `title`, `description`, `error`, `typeLabel`, `src`, `href`) with an icon marked `dsAttachmentIcon` and buttons marked `dsAttachmentAction`, in a `<div dsAttachmentGroup>`; File Icon is `<svg dsFileIcon>` (`variant`, `size`, `title`), and `fileIconFor(name)` (from `ds-core`) picks the variant. Alert Dialog is `<ds-alert-dialog [(open)]>` (`size`, `variant`, `title`, `description`) with `dsAlertDialogTrigger`, `dsAlertDialogMedia`, `dsAlertDialogCancel` and `dsAlertDialogAction`; Collapsible is `<div dsCollapsible [(open)]>` with `<button dsCollapsibleTrigger>` (or `dsCollapsibleToggle` on any button, React's `asChild`) and `<div dsCollapsibleContent>` (`contentStyle`, `keepMounted`). Aspect Ratio is `<div dsAspectRatio>` (`ratio`, `rounded`); Marker `<div dsMarker>` (`variant`, `loading`) with icons marked `dsMarkerIcon` and `dsMarkerTrailingIcon`; Item `<div dsItem>` (or `<a>`, `<button>`, `<label>` for a whole-row action; `variant`, `size`, `title`, `description`, `flush`) with slots marked `dsItemHeader`, `dsItemMedia` (`<span dsItemMedia>`, or `dsItemStart` on an Avatar or a Radio), `dsItemTitle`, `dsItemActions` and `dsItemFooter`, listed in `<ul dsItemGroup>` as `<li dsItemEntry>` with `<li dsItemSeparator>` between them. Message is `<div dsMessage>` (`align`, `sender`, `footer`, `avatarSpace`) with `dsMessageAvatar`, `dsMessageBadge`, `dsMessageHeader` and `dsMessageFooter`; `<div dsMessageGroup>` takes its avatar as an `ng-template[dsMessageGroupAvatar]`; `<p dsMessageTyping>`. Usage Bar is `<div dsUsageBar>` (`axis`) with `<span dsUsageBarSegment>` (`value`, `variant`, `active`, `color`, `label`; for a tooltip, inside `<span dsUsageBarCell [value]>` and a `ds-tooltip`), `<span dsUsageBarTick>`, `<ul dsUsageBarLegend>` (`columns`) and `<li dsUsageBarLegendItem>` (`variant`, `color`, `value`). Input OTP is `<ds-input-otp [(value)]>` (`length`, `layout`, `groups`, `separator`, `pattern`, `invalid`, `disabled`, `fullWidth`, `(complete)`), also with Signal Forms, Reactive Forms and `ngModel`. Hover Card is `<span dsHoverCard>` (`side`, `align`, `width`, `openDelay`, `closeDelay`, `[(open)]`) with its link marked `dsHoverCardTrigger`; Context Menu `<div dsContextMenu aria-label>` (`menuStyle`, `menuClass`, `disabled`, `(openChange)`) with the area marked `dsContextMenuTrigger` and the Dropdown Menu items; Menubar `<div dsMenubar [(value)]>` with `<div dsMenubarMenu label value>` menus of Dropdown Menu items. Navigation Menu is `<nav dsNavigationMenu [(value)]>` with `<li dsNavigationMenuItem label value>` (`href`, `active`, `disabled`, `width`, `align`, `flush`, `(openChange)`), panels of `<ul dsNavigationMenuList columns>` and `<li><a dsNavigationMenuLink title description></a></li>` (an icon marked `dsIcon`, `iconPlacement`, `active`); Sonner is `<ds-toaster>` (`position`, `duration`, `closeButton`, `visibleToasts`, `stacked`, `label`) with `toast()`, `toast.success` · `info` · `warning` · `error` · `loading` · `promise` · `dismiss`, and `<div dsToast>` (`type`, `title`, `description`, `closeButton`, `(close)`, `<div dsToastActions>`) for one toast. AI Trace is `<div dsTrace>` with `<div dsTraceLine>` steps (`status`, `description`, `statusLabel`; an icon marked `dsIcon`, a trailing one `dsTrailingIcon`; on an `<a>` a link, on a `<button>` an action) and `<div dsTraceCollapsible title [(open)]>` (`<pre dsTraceCode>` for output). Diff is `<figure dsDiff title>` (`added`, `removed`, `numbers`, an icon marked `dsIcon`) with `<div dsDiffLine>` (`type`, `oldNumber`, `newNumber`, `number`, `code` or highlighted content with `<span dsDiffToken="…">` and `<mark dsDiffWord>`, `indent`), `<button dsDiffFold label>`, `<div dsDiffActions>`, or `<div dsDiffSplit>` with two `<div dsDiffSide>`; `diffLines` and `diffWords` come from `ds-core`. Carousel is `<section dsCarousel aria-label [(index)]>` (`orientation`, `perView`, `gap`, `slideSize`, `controls`, `indicators`, `controlsTone`, `slideLabel`) with its slides marked `*dsCarouselSlide` (`data-tone` for overlay controls). Date Picker is `<div dsDatePicker>` (`mode`, `[(value)]`, `[(open)]`, `placeholder`, `format`, `parse`, `showIcon`, `input`, `align`, `fullWidth`, `name`, and the Calendar's `min`, `max`, `isDateDisabled`, `captionLayout`, `startMonth`, `endMonth`, `weekStartsOn`, `locale`, `numberOfMonths`, `calendarWidth`), inside a `<div dsField>` for its label. Message Scroller is `<div dsMessageScroller aria-label>` (`fade`, `scrollToEndButton`, `scrollToStartButton`, `autoScroll`, `defaultScrollPosition`, `anchorOffset`, `animation`, `(scrollStateChange)`, `(anchorChange)`) with `<div dsMessageScrollerItem>` turns (`scrollAnchor`, an `id` to jump to); export it (`#scroller="dsMessageScroller"`) for `scrollToStart()`, `scrollToEnd()` and `scrollToItem(id)`. The charts sit on a `<figure>`: `dsBarChart` (`layout`, `variant`, `stacked`, `labels`), `dsLineChart` (`curve`, `dots`, `area`, `min`, `ticks`) and `dsAreaChart` take `[data]`, `index` and `[series]` (`height`, `max`, `grid`, `references`, `yAxis`, `formatValue`, `tooltipLabel`, `tooltip`, `[(activeIndex)]`, `defaultActiveIndex`); `dsPieChart` (`variant`) and `dsRadialChart` (`variant`, `max`) take `[data]` (`size`, `value`, `caption`); `<ul dsChartLegend>`, `<div dsChartTooltip>` and `<span dsChartSwatch>` work on their own. The scale and line paths come from `ds-core` (`niceMax`, `chartColor`). The patterns sit on a native element too (`<article dsApprovalCard>`, `<section dsAgentTrail>`, `<section dsAgentMonitor>` (tool logos `<ng-template dsAgentMonitorIcon="GitHub">`), `<section dsAgentPlan>` (`[(steps)]`), `<div dsToolCall>`, `<article dsPermissionRequest>`, `<section dsDecisionCard>`, `<section dsApprovalGates>` with `<div dsApprovalGate>`, `<section dsDecisionInbox>`, `<section dsReviewCenter>`, `<section dsAutonomyDial>`), take React's props as inputs and its callbacks as outputs (`(approve)`, `(deny)`, `(allow)`, `(retry)`…); an output that only shows a button when React gets its handler is paired with a boolean input (`undoable`, `retryable`, `revocable`, `laterable`, `changeable`; Review Center's item takes `actions`). Their parts are directives on native elements (`<dl dsApprovalCardDetails>`, `<div dsPermissionScope>`), and their icon slots are marked (`dsApprovalCardIcon`, `dsToolCallIcon`, `dsPermissionToolIcon`).

Fields work with every Angular form API: `<ds-input>`, `<ds-textarea>`, `<ds-checkbox>`, `<ds-select>` and a radio group (`<fieldset dsRadioGroup>` with `<ds-radio>`s) take Signal Forms (`[formField]`), Reactive Forms (`formControlName`, `[formControl]`) and `ngModel`, or plain two-way binding (`[(value)]`, `[(checked)]`). A form's disabled state, and with Signal Forms its `invalid`, `required` and `name`, reach the native input. With Signal Forms an invalid value is flagged once the user leaves the field (`touched`); an `error` message, or `invalid` set by hand, shows at once. `<ds-input>`, `<ds-checkbox>` and `<ds-select>` render no box of their own (`display: contents`); the T-slot button is `<button dsInputAction>` (marked `dsPrefix` or `dsSuffix` it sits beside the text, as a stepper's), a menu button `<button dsInputDropdown>` as a Dropdown Menu's trigger (the menu marked `dsInputAction`), and `inputStyle` styles the native input, a group of checkboxes `<fieldset dsCheckboxGroup label="…">`. A Field is `<div dsField label="…" description="…" error="…">` around the control: `<ds-input>`, `<ds-select>` and `<ds-textarea>` take its id, description and state (the `DS_FIELD` token, React's `useField()`), and a native element marked `dsFieldControl` gets them as attributes; with it come `<ds-field-label>`, `<div dsFieldGroup>`, `<fieldset dsFieldSet legend="…">` and `<div dsFieldSeparator text="or">`. Card is `dsCard` on a `div`, `article`, `section` or `li`, with `<div dsCardMedia>`, `<div dsCardHeader title="…">` (`dsCardIcon`, `dsCardAction`, `dsCardTitle` mark projected content), `<div dsCardContent>` and `<div dsCardFooter>`. Tabs are `<div dsTabs [(value)]>` with `<div dsTabsList>` of `<button dsTabsTrigger value="…">` (an icon marked `dsTabsIcon`) and `<div dsTabsContent value="…">` panels; Accordion is `<div dsAccordion [(value)]>` (`type="multiple"` for a list) of `<div dsAccordionItem value="…">`, each with `<ds-accordion-trigger>` and `<ds-accordion-content>`. Dropdown Menu is `<div dsDropdownMenu [(open)]>` with a trigger marked `dsDropdownMenuTrigger` and `<div dsDropdownMenuItem>`, `dsDropdownMenuCheckboxItem`, `dsDropdownMenuRadioGroup` / `dsDropdownMenuRadioItem`, `dsDropdownMenuSub`, `dsDropdownMenuGroup`, `dsDropdownMenuLabel`, `dsDropdownMenuSeparator` and `dsDropdownMenuUserProfile` (an item's icon is marked `dsDropdownIcon`; `<div dsDropdownMenuContent>` is the menu on its own). Table is `<ds-table>` around plain `<thead>`, `<tbody>` and `<tfoot>`, with `<tr dsTableRow>`, `<th dsTableHead>` (`sort`, `(sortClick)`) and `<td dsTableCell>`. Sidebar is `<div dsSidebarLayout [(collapsed)]>` with `<aside dsSidebar>`, `dsSidebarHeader` / `dsSidebarContent` / `dsSidebarFooter`, `<div dsSidebarGroup>`, `<li dsSidebarMenuItem>` (sub items go in an `<ng-container>`, since an `<li>` closes the open one in a template), `<button dsSidebarTrigger>` and `dsSidebarInset`. Empty is `<div dsEmpty title="…" description="…">` (`titleAs`) with an icon marked `dsEmptyIcon` or other media marked `dsEmptyMedia`, actions marked `dsEmptyAction` and content under them marked `dsEmptySlot`. Breadcrumb is `<nav dsBreadcrumb separator="…">` of `<li dsBreadcrumbItem>` (`href`, `current`, menu items in `<ng-container dsBreadcrumbMenu>` with `menuLabel`, an icon marked `dsBreadcrumbIcon`, a router link marked `dsBreadcrumbLink`) and `<li dsBreadcrumbEllipsis>` around the menu items of the steps left out; it draws the separators between the items. Pagination is `<nav dsPagination [(page)]="page" [pageCount]="12">` with the React props as inputs (`getHref`, `siblingCount`, `boundaryCount`, `iconsOnly`, `showFirstLast`, `align`, `labels`). `<ds-select>` takes `triggerStyle` for the field box's inline style (React's `style`), e.g. its width. Alert is `<div dsAlert title="…" description="…" variant="…">` with an icon marked `dsAlertIcon`, buttons marked `dsAlertAction` and a richer description marked `dsAlertDescription` (a live region: `status`, `alert` when destructive, `[role]="null"` for none). Progress is `<div dsProgress [value] [max] label="…" valueLabel="…" description="…">` (`variant="dashed"` for steps, indeterminate without a value) and `<div dsProgressCircle [value] size thickness label>`. Sheet and Drawer are `<ds-sheet side="…">` and `<ds-drawer direction="…" [swipeHandle]>`, built like `<ds-dialog>` (all three share one modal panel): a trigger marked `dsSheetTrigger` / `dsDrawerTrigger` (or `[(open)]`), the content, a footer in `<ng-container dsSheetFooter>` / `dsDrawerFooter`, and `dsSheetClose` / `dsDrawerClose` on buttons that close it. `panelStyle` styles the panel (the `<dialog>`), e.g. its `max-height`. Separator is `<div dsSeparator>` (`orientation`, `[decorative]`) and Button Group `<div dsButtonGroup aria-label="…">` (`orientation`, `<span dsButtonGroupText>`). Combobox is `<ds-combobox [options] [(value)]>` (the Select's items; `multiple` for chips, `dsLeadingIcon` and `dsComboboxMedia` for the leading icon and picture, `emptyMessage`, `filter`; Signal Forms, Reactive Forms and `ngModel`). Command is `<div dsCommand [(search)]>` with `<div dsCommandInput>`, `<div dsCommandList>` of `<div dsCommandGroup heading>`, `<div dsCommandItem (select)>` (an icon marked `dsCommandIcon`, `value`, `keywords`, `description`, `shortcut`, `checked`, `disabled`) and `<div dsCommandSeparator>`, and a `<div dsCommandEmpty>`; `<ds-command-dialog [(open)]>` opens one as a modal palette. Slider is `<ds-slider [(value)]>` (a number, or `[from, to]` for a range; `min`, `max`, `step`, `orientation`, `variant` `block` / `scrubber` with `marks` and `thumbDot`, `label` and `valueText`, `getAriaValueText`, `name`, `sliderStyle`; Reactive Forms and `ngModel`). Calendar is `<div dsCalendar [(selected)] [(month)]>` (`mode` single or range, `numberOfMonths`, `orientation`, `captionLayout`, `min`, `max`, `disabledDays`, `weekStartsOn`, `locale`, `variant`), with presets in content marked `dsCalendarFooter` or `dsCalendarAside`. Their date and value maths is in `ds-core` (`calendarWeeks`, `calendarKeyTarget`, `sliderSnap`…), shared with React.

```ts
import { DsCheckbox, DsInput } from '@helloantek/ds-angular';
import { FormField, form, required } from '@angular/forms/signals';

@Component({
  imports: [DsInput, DsCheckbox, FormField],
  template: `
    <ds-input label="Email" caption="We never share it." [formField]="signup.email" />
    <ds-checkbox label="Send me product news" [formField]="signup.news" />
  `,
})
class Signup {
  model = signal({ email: '', news: false });
  signup = form(this.model, (p) => required(p.email));
}
```

`<ds-select>` takes its options as data, as React's Select does (groups, separators, captions, descriptions, badges, disabled options); an option's `icon` or `media` is an `<ng-template>` that gets the option as context. Its value is a string or `null`, or a list with `multiple`:

```html
<ng-template #globe><svg …></svg></ng-template>
<ds-select label="Region" placeholder="Select a region" [options]="[{ value: 'eu', label: 'Europe', icon: globe }, { value: 'us', label: 'North America', icon: globe }]" [(value)]="region" />
<ds-select label="Reviewers" [options]="people" multiple tags [formField]="form.reviewers" />
```

Overlays behave as in React. `<ds-tooltip content="…">` goes around its trigger and describes it; `<ds-dialog>` is a native modal `<dialog>`, opened by the element marked `dsDialogTrigger` (or `[(open)]`), with its actions in `<ng-container dsDialogFooter>` and `dsDialogClose` on a button that closes it:

```html
<ds-tooltip content="Search payments" [shortcut]="['⌘', 'K']"><button dsButton variant="outline">Search</button></ds-tooltip>

<ds-dialog title="Edit profile" description="Make changes to your profile.">
  <button dsButton dsDialogTrigger variant="outline">Edit profile</button>
  <ds-input label="Name" [(value)]="name" />
  <ng-container dsDialogFooter>
    <button dsButton dsDialogClose variant="outline">Cancel</button>
    <button dsButton (click)="save()">Save</button>
  </ng-container>
</ds-dialog>
```

### Other web frameworks (Vue, Svelte, Angular, plain HTML)

Load the same two CSS files and use the classes; each component's markup is documented at the top of its CSS file, and Storybook's **HTML** panel shows the markup of any story (it follows its controls) to copy:

```html
<button class="ds-button ds-button--default ds-button--size-default">
  <span class="ds-button__label">Save</span>
</button>
```

### iOS / Android

`@helloantek/ds-tokens` ships `ios/DSColor.swift` + `ios/<Brand>Tokens.swift` and `android/<Brand>Tokens.kt` (plain values, no UI framework dependency). Native components are not part of the system yet.

## Breadcrumb

The path to the current page: the Sort UI 2.0 **Breadcrumb** with **Breadcrumb Item**, **Breadcrumb Separator** and **Breadcrumb Ellipsis**.

```tsx
<Breadcrumb>
  <BreadcrumbItem href="/">Home</BreadcrumbItem>
  <BreadcrumbEllipsis>
    <DropdownMenuItem>Documents</DropdownMenuItem>
  </BreadcrumbEllipsis>
  <BreadcrumbItem menu={<DropdownMenuItem>Archive</DropdownMenuItem>}>Projects</BreadcrumbItem>
  <BreadcrumbItem current>Onboarding flow</BreadcrumbItem>
</Breadcrumb>
<BreadcrumbItem asChild><Link to="/projects">Projects</Link></BreadcrumbItem>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Breadcrumb Item type=link | `href` (or `asChild` for a router link) | `ds-breadcrumb__link` |
| type=active | `current` | `ds-breadcrumb__page` |
| type=dropdown | `menu` (DropdownMenuItems), `menuLabel` | `ds-breadcrumb__link--menu` |
| state=hover | `:hover` | — |
| Icon / Icon swap | `icon` | — |
| Breadcrumb Separator Type | `separator` on the Breadcrumb: `chevron` (default), `slash`, `dot` | `ds-breadcrumb__separator`, `--slash`, `--dot` |
| Breadcrumb Ellipsis | `BreadcrumbEllipsis` with DropdownMenuItems (`aria-label`, default "Show more pages") | Ghost xs icon Button |

It is a `nav` landmark (named "Breadcrumb" unless you pass `aria-label`) holding an ordered list. Breadcrumb draws the separators between the items; they are `aria-hidden`, so a screen reader lists only the steps. The current page is text with `aria-current="page"`. The Ellipsis and a dropdown item open a Dropdown Menu (Enter, Space or Down; Escape returns focus). Long trails wrap.

## Bubble

A chat message: Sort UI 2.0 **Bubble** (Variant, Text, Reactions) and **Bubble Reactions**.

```tsx
<BubbleGroup>
  <Bubble variant="muted">Morning! Is the 2.4 build ready?</Bubble>
  <Bubble variant="muted" reactions="😍">QA signed off on the new checkout.</Bubble>
</BubbleGroup>
<BubbleGroup align="end" footer="Sent 9:51 AM · Read by Mira">
  <Bubble>Rolling out now</Bubble>
</BubbleGroup>
<Bubble variant="ghost">A long answer as plain text across the width…</Bubble>
<Bubble collapsible>A very long message…</Bubble>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Variant = Default · Muted · Ghost · Destructive | `variant`: card with a 1 px border and a soft shadow (yours) · fill-2 (theirs) · plain text across the width · destructive border at 70 % (Figma 30 %) and text | `ds-bubble` · `--muted` · `--ghost` · `--destructive` · `ds-bubble__content` |
| Text | children: 13/20, up to 320 px wide (`--bubble-max-width`), line breaks kept | `ds-bubble__text` |
| Reactions · Bubble Reactions | `reactions` (emoji, a count, a short reply) in a muted pill 7 px over a corner; `reactionsPlacement` `bottom-end` (default) · `bottom-start` (default for end bubbles) · `top-start` · `top-end` | `ds-bubble__reactions` · `ds-bubble--reactions-…` |
| "Long message" demo | `collapsible` (`true` = 8 lines, or a number): the text is clamped and a "Show more" / "Show less" toggle (`moreLabel`, `lessLabel`) with `aria-expanded` appears when it is cut | `ds-bubble__text--clamped` · `ds-bubble__more` |
| Bubble Group (demos) | `<BubbleGroup align footer>`: one sender's bubbles 8 px apart, at the start or the end, with a 12/16 meta line | `ds-bubble-group` · `--end` · `__footer` |

Bubbles are plain text containers; put a conversation in an element with `role="log"` and a name so new messages are announced.

## Button

Sort UI 2.0 ([Figma `40:2125`](https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=40-2125)), built on the 2.0 tokens.

```tsx
<Button>Save</Button>
<Button variant="outline" leadingIcon={<PlusIcon />} badge="2">Add</Button>
<Button variant="ghost" size="sm" icon={<MoreIcon />} aria-label="More" />
```

| Figma property | React prop | CSS class |
|---|---|---|
| Variant | `variant`: `default` · `outline` · `secondary` · `ghost` · `destructive` | `ds-button--<variant>` |
| Size | `size`: `xl` (40) · `lg` (36) · `default` (32) · `sm` (28) · `xs` (24); radius 8, 6 at `xs` (`--btn-radius`) | `ds-button--size-<size>` |
| Icon only | `icon` + required `aria-label` | `ds-button--icon-only` |
| State = Hover / Focus | CSS | `:hover` · `:focus-visible` |
| State = Disabled | `disabled` | `:disabled` (or `aria-disabled="true"`) |
| Leading Icon / Trailing Icon / Badge | `leadingIcon` · `trailingIcon` · `badge` | `__icon` · `__badge` |

Changed from 1.3: variants `primary` → `default`, `soft`/`dashed`/`ghost-muted` are gone (closest: `secondary`, `outline`, `ghost`); sizes `lg`/`md`/`sm`/`xs`/`2xs` → `xl`/`lg`/`default`/`sm`/`xs`; `shape` (one radius now), `loading` (no Figma state; use a Spinner next to the label once it exists) and the Press state are gone; `leadIcon`/`tailIcon` → `leadingIcon`/`trailingIcon`.

## Approval Card

A pattern from the Sort UI 2.0 **Patterns** page: an agent asks before it acts (**Approval Card**, node `6090:1725`).

```tsx
<ApprovalCard
  icon={<RiMailLine />}
  title="Send the October newsletter"
  description="Newsletter · Marketing agent"
  risk="medium"
  state={state}                      /* pending · approving · approved · denied · expired */
  alwaysAllow={allow}
  onAlwaysAllowChange={setAllow}
  onApprove={approve}
  onDeny={() => setState('denied')}
  outcome="By you at 9:02 · sending to 412 people"
  onUndo={() => setState('pending')}
>
  <ApprovalCardDetails items={[['Subject', 'What’s new in October'], ['Sends', 'Today, 9:00']]} />
</ApprovalCard>
```

| Figma | React prop | CSS class |
|---|---|---|
| Header: Tile, title, description | `icon`, `title`, `description` | `ds-approval-card__header` · `__icon` · `__title` · `__description` |
| Risk badge (Low / Medium / High risk) | `risk`: `low` (green) · `medium` (amber) · `high` (red), a Tint Badge; `riskLabel` | `ds-badge--tint` |
| Body | children: `ApprovalCardRecipients` (`people`, `total`: overlapping avatars, the first names and "+N more"), `ApprovalCardDetails` (name–value rows), `ApprovalCardSummary`, `ApprovalCardPreview` (Mono, 8 px from the edge) or your own | `ds-approval-card__body` · `__recipients` · `__details` · `__summary` · `__preview` |
| Always allow this action | `alwaysAllow` + `onAlwaysAllowChange` (shown when given) | `ds-approval-card__always` |
| Countdown ("Denies itself in 0:45") | `countdown` (replaces "Always allow"; the app counts and sets `state="expired"`) | `ds-approval-card__countdown` (`role="timer"`) |
| Deny (Esc) · Approve (↵) | `onDeny` · `onApprove`; Esc and Enter work anywhere in the card (Enter not on buttons, links or text fields); `aria-keyshortcuts` on both | Button + Kbd |
| Approving | `state="approving"`: the card is `aria-busy`, Approve holds a spinner, clicks and keys are ignored | — |
| Decided: approved, denied, denied by itself | `state` `approved` · `denied` · `expired`: one line (`role="status"`) with a green check, a red cross or a muted clock, the `outcome` and an optional Undo (`onUndo`) | `ds-approval-card--decided` · `__status--approved` · `--denied` · `--expired` |
| Texts | `labels` (approve, approving, deny, alwaysAllow, undo, approved, denied, expired) for other languages | — |

## Approval Gates

A pattern from the Sort UI 2.0 **Patterns** page: the approvals of one agent run as a stack (**Approval Gates**, node `6112:1728`).

```tsx
<ApprovalGates run="Launch the new pricing page" waiting={3} decided={2} total={5} progress="Paused at step 4">
  <ApprovalGate
    agent="Release agent" agentIcon={<RiClaudeFill />} meta="Step 4 of 7 · asks because it cannot be undone"
    risk={<Badge variant="tint" color="amber">Medium risk</Badge>}
    title="Publish 2.4.0 to npm" why="All tests passed and the changelog is ready."
    args={'npm publish --tag latest\npackage: @acme/ui@2.4.0'} behind={2}
    onApprove={approve} onReject={reject} onApproveWithChanges={(args) => approve(args)}
  />
  <ApprovalGatesDecided>
    <ApprovalGatesDecidedItem title="Tag v2.4.0" outcome="approved" agent="Release agent" time="12:01" reason="…" />
  </ApprovalGatesDecided>
</ApprovalGates>
```

| Figma | React | CSS class |
|---|---|---|
| Summary: Approvals · the run, status badge; Waiting on you · Decided · Run | `ApprovalGates`: `run`, `status` (`waiting` amber · `stopped` red · `running` blue), `waiting` (amber while above 0), `decided` / `total`, `progress` (red when stopped); `labels` | `ds-gates` · `__summary` · `__head` · `__stats` |
| The gate: who asks, what and why, the arguments | `ApprovalGate`: `agent`, `agentIcon`, `meta`, `risk`, `title`, `why`, `args` (Mono); `behind` (up to 2 strips peek out under it) | `ds-gate` · `__who` · `__what` · `__args` · `ds-gates__behind` |
| Change it · Reject (R) · Approve (A) | `onApproveWithChanges` (shows Change it), `onReject`, `onApprove`; A and R work anywhere in the gate (not while typing) | `ds-gate__actions` |
| Change it first: the arguments as a field, "Edited: --tag latest → next", Cancel (Esc), Approve with changes (↵) | the field opens on Change it (or `defaultEditing`, `defaultDraft`); the edit is described from the first words that differ; Enter approves, Shift+Enter adds a line | `ds-gate--editing` · `__args--edit` · `__edited` |
| Rejected: the run stopped | `ApprovalGatesStopped` (`title`, `description`; a status) | `ds-gates__stopped` |
| All decided | `ApprovalGatesDone` (`title`, `description`; a status) | `ds-gates__done` |
| Decided list | `ApprovalGatesDecided` with `ApprovalGatesDecidedItem` (`title`, `outcome` approved · rejected · stopped, `outcomeLabel`, `agent`, `time`, `reason`: the row opens to it) | `ds-gates__decided` · `__item` · `__row` · `__reason` |

## Decision Inbox

A pattern from the Sort UI 2.0 **Patterns** page: the open decisions that wait on you, each with two quick answers (**Decision Inbox**, node `6114:1780`).

```tsx
<DecisionInbox count={3}>
  <DecisionInboxAnswered title="Sent · €48 to Ana Silva" description="Support agent goes on with the ticket"
    onUndo={undo} dismissAfter={5000} onDismiss={remove} />
  <DecisionInboxItem question="Roll out the new onboarding to everyone?"
    context="Test won with +8% activation · 2 weeks of data · Growth agent"
    answers={[{ label: 'Roll out', onSelect: rollOut }, { label: 'Keep testing', onSelect: keep }]} />
</DecisionInbox>
<DecisionInbox count={3} folded meta="· oldest 2 h ago" onOpen={open} />
<DecisionInbox count={0} emptyDescription="3 decided today · the agents go on by themselves" />
```

| Figma | React | CSS class |
|---|---|---|
| Header: amber alert, "3 need your input" | `DecisionInbox`: `count` (names the region); `labels` | `ds-inbox` · `__header` · `__title` |
| A decision: what to decide, why now · the agent, two answers | `DecisionInboxItem`: `question` (names the row and its answers), `context`, `answers` (the first is the filled one, the rest outline; `onSelect`) | `ds-inbox__item` · `__text` · `__question` · `__context` · `__answers` |
| Just answered: confirms in place with Undo, then folds away | `DecisionInboxAnswered`: `title`, `description` (a status), `onUndo`; focus moves to Undo when the answer was chosen in the inbox; `dismissAfter` / `onDismiss` fold it away (paused while hovered or focused) | `ds-inbox__item--answered` · `__answered` · `__done` |
| Folded: one line in a sidebar | `folded`, `meta`, `onOpen` (the line is one button) | `ds-inbox--folded` · `__fold` · `__meta` |
| Nothing open | `count={0}`, `emptyDescription` (a status) | `ds-inbox__empty` |

## Review Center

A pattern from the Sort UI 2.0 **Patterns** page: one place to review what the agents want to do (**Review Center**, node `6116:2050`).

```tsx
<ReviewCenter
  reviewed={26} total={33} meta="oldest 14m"
  lastDecision="Approved with edits · Split customers.name" onUndo={undo}
  filters={[{ label: 'All', count: 7 }, { label: 'High risk', count: 1 }, { label: 'Unsure', count: 3 }]}
  filter={filter} onFilterChange={setFilter}
  queue={items.map((item) => (
    <ReviewCenterQueueItem key={item.id} icon={item.icon} title={item.title} meta={item.meta} time={item.time}
      selected={item.id === current.id} onClick={() => show(item.id)} />
  ))}
>
  <ReviewCenterItem
    agent="Finance agent" agentIcon={<RiGeminiFill />} model="Gemini Pro" risk={<Badge variant="tint" color="red">High risk</Badge>}
    title="Pay INV-2207 from Acme Logistics" why="Amount and line items match PO-118. …"
    fields={[{ label: 'Amount', value: '$12,480.00' }, { label: 'IBAN', value: 'DE89 •••• 3000', changed: true, note: 'New since the last payment' }]}
    attachments={[{ label: 'INV-2207.pdf', href: '/files/inv-2207.pdf' }]}
    reasons={['Incorrect', 'Too risky', 'Not allowed', 'Other…']}
    onApprove={approve} onReject={(reason) => reject(reason)} onEdit={edit} onSkip={skip}
  />
</ReviewCenter>
<ReviewCenterDone description="29 approved · 3 rejected · 1 skipped" onUndo={undo} />
```

| Figma | React | CSS class |
|---|---|---|
| Top bar: Review center, progress, "26 of 33 reviewed · oldest 14m", the last decision, Undo (Z) | `ReviewCenter`: `reviewed` / `total` (a progressbar), `meta`, `lastDecision` (a status), `onUndo`; `labels` | `ds-review` · `__bar` · `__progress` · `__count` · `__last` |
| Queue: All · High risk · Unsure, the proposals | `filters` (`aria-pressed` buttons), `filter`, `onFilterChange`; `queue` of `ReviewCenterQueueItem` (`icon`, `title`, `meta`, `time`, `selected` → `aria-current`) | `ds-review__queue` · `__filters` · `__filter` · `__items` · `__entry` · `__mark` |
| The item: who asks, title, Why, fields (the unusual one amber), attachments | `ReviewCenterItem`: `agent`, `agentIcon`, `model`, `risk`, `title`, `why`, `fields` (`changed`, `note`), `attachments` (`icon`, `href`) | `ds-review__detail` · `__who` · `__heading` · `__why` · `__fields` · `__field--changed` · `__attachments` |
| Skip (S) · Reject (R) · Edit (E) · Approve (A) | `onSkip`, `onReject`, `onEdit`, `onApprove` (each shows with its handler); a key named by a button presses it from anywhere in the center, not while typing | `ds-review__actions` |
| Reject: Why? 1–4, Cancel (Esc) | `reasons` (Reject asks first, `onReject(index)`), `defaultRejecting`; focus goes to the first reason, and back to Reject on Cancel | `ds-review__actions--reasons` |
| All reviewed | `ReviewCenterDone` (`title`, `description`: a status; `onUndo`, Z) | `ds-review--done` · `__done` · `__status` |

Narrower than 640 px, the queue goes above the item.

## Autonomy Dial

A pattern from the Sort UI 2.0 **Patterns** page: how much one agent may do on its own (**Autonomy Dial**, node `6115:1920`).

```tsx
<AutonomyDial
  agent="Support agent"
  value={level} onValueChange={setLevel}
  actions={[
    { label: 'Draft replies', icon: <RiMailLine aria-hidden /> },
    { label: 'Send replies', icon: <RiMailLine aria-hidden />, risk: 'risky' },
    { label: 'Give refunds', icon: <RiGoogleFill aria-hidden />, risk: 'destructive', locked: 'Locked by your admin: refunds always ask.' },
  ]}
/>
```

| Figma | React | CSS class |
|---|---|---|
| The agent: mark, name, "What it may do without asking you" | `agent` (names the region), `agentIcon` (default a robot), `description` | `ds-autonomy` · `__header` · `__agent` · `__mark` |
| The dial: Always ask · If risky · Full auto | `value` / `defaultValue` (`ask` · `risky` · `auto`, default `risky`), `onValueChange`; the library Toggle Group, which never empties | `ds-toggle-group` |
| Runs on its own · Asks you first, with counts | `actions` split by `runsOnItsOwn(action, level)`: nothing at Always ask, `safe` actions at If risky, all but `locked` at Full auto; an empty list says "Nothing – it asks before every action." | `ds-autonomy__lists` · `__group` · `__title` · `__empty` |
| An action: tool, label, Risky / Destructive, lock | `label`, `icon`, `risk` (`risky` amber, `destructive` red), `locked` (the reason: a focusable lock with a Tooltip; the label is muted) | `ds-autonomy__action` · `__action--locked` · `__lock` |
| `labels` | every text, for other languages | |

## Thinking Loader

A pattern from the Sort UI 2.0 **Patterns** page: the small pill an AI reply shows before its first word (**Thinking Loader**, node `6126:2130`).

```tsx
<ThinkingLoader>Reading 4 files…</ThinkingLoader>
<ThinkingLoader status="done">Thought for 10 s</ThinkingLoader>
<ThinkingLoader status="slow" elapsed="0:48" onStop={stop} />
<ThinkingLoader status="stopped">Stopped after 52 s</ThinkingLoader>
```

| Figma | React | CSS class |
|---|---|---|
| The pill: spinner in the running blue, what it is doing | `ThinkingLoader` (`status="thinking"`, default); `children` is read out as it changes (`role="status"`) | `ds-thinking` · `__label` |
| Done: a green check, "Thought for 10 s" | `status="done"` | `ds-thinking--done` |
| Taking long: "Taking longer than usual · 0:48", Stop | `status="slow"`, `elapsed`, `onStop` (a Secondary xs Button); `labels` | `ds-thinking--slow` · `__time` |
| Stopped: a clock, "Stopped after 52 s" | `status="stopped"` | `ds-thinking--stopped` |

## Thinking State

A pattern from the Sort UI 2.0 **Patterns** page: the AI at work, step by step, right where the answer will appear (**Thinking State**, node `6127:2219`).

```tsx
<ThinkingState>
  <ThinkingStep icon={<RiSparkling2Fill aria-hidden />} label="Thought about the question" time="2 s" />
  <ThinkingStep icon={<RiGlobalLine aria-hidden />} label="Searched 6 sources" time="4 s">
    <ThinkingSources sources={[{ label: 'Notion – Refund policy', icon: <RiNotionFill aria-hidden />, href: url }]} more={3} />
    <ThinkingNote>Couldn’t open GitHub – went on without it</ThinkingNote>
  </ThinkingStep>
  <ThinkingStep status="running" label="Writing the answer" time="0:01" />
</ThinkingState>
<ThinkingState status="done" title="Thought for 14 s" summary="6 sources · 4 steps">…</ThinkingState>
```

| Figma | React | CSS class |
|---|---|---|
| The steps, as they happen | `ThinkingState` (`status="working"`, default): an ordered list named "Steps", read out as it grows (`aria-live="polite"`) | `ds-thinking-state` · `__steps` |
| A step: icon, words, time; running with a spinner in blue | `ThinkingStep`: `icon`, `label`, `detail` ("3 matches"), `time`, `status="running"` | `ds-thinking-step` · `__line` · `__label` · `__detail` · `__time` · `ds-thinking-step--running` |
| Sources as chips with their logos, "+3 more" | `ThinkingSources`: `sources` (`label`, `icon`, `href` → a link), `more`; `labels` | `ds-thinking-state__sources` · `__source` |
| A source it could not reach, in amber | `ThinkingNote` | `ds-thinking-state__note` |
| Done: "Thought for 14 s · 6 sources · 4 steps", opens to the steps | `status="done"`, `title`, `summary`, `open` / `defaultOpen` / `onOpenChange` (a button with `aria-expanded`) | `ds-thinking-state--done` · `__head` · `__title` · `__meta` |

## Message Actions

A pattern from the Sort UI 2.0 **Patterns** page: the quiet bar under an AI message (**Message Actions**, node `6126:2162`).

```tsx
<MessageActions
  copyText={answer}
  onRegenerate={regenerate}
  version={2}
  versions={3}
  onVersionChange={setVersion}
  onRatingChange={rate}
  onReason={sendFeedback}
  onReadAloudChange={setReading}
  reading={reading}
  readTime="0:07"
/>
```

| Figma | React | CSS class |
|---|---|---|
| The bar: Ghost Buttons and Toggles, sm, muted, 2 px apart | `MessageActions`: a group named "Message actions"; `children` adds actions at the end | `ds-message-actions` |
| Copy; Copied: a green check for 2 s | `copyText` (written to the clipboard), `onCopy`; "Copied" is read out | `ds-message-actions__copied` · `__status` |
| Regenerate, ‹ 2 / 3 › | `onRegenerate`; `version`, `versions` (more than one), `onVersionChange` | `ds-message-actions__versions` · `__version` |
| Thumbs up and down; Rated up | Toggles: `rating` / `defaultRating` / `onRatingChange` (`'up' \| 'down' \| null`) | `ds-toggle` |
| Thumbs down: What was wrong? | The library Popover from thumbs down: `reasons` (default Not true, Not helpful, Too long, Other…; `[]` asks nothing), `onReason` | `ds-message-actions__reasons` |
| Reading aloud: a wave and Pause | `onReadAloudChange`, `reading`, `readTime` (the wave holds still with reduced motion) | `ds-message-actions__reading` · `__wave` · `__time` |
| Texts | `labels`, for other languages | |

## Model Picker

A pattern from the Sort UI 2.0 **Patterns** page: the model menu of an AI chat, opened from the composer (**Model Picker**, node `6128:2365`).

```tsx
<AIChatComposer
  model={
    <ModelPicker
      models={[{ value: 'opus', label: 'Opus 4.1', description: 'Hard problems, long documents', icon: <RiClaudeFill />, speed: 1, quality: 5, cost: 5, note: 'First word in ~2 s · $15 per 1M tokens' }, …]}
      value={model}
      onValueChange={setModel}
      thinking={thinking}
      onThinkingChange={setThinking}
    />
  }
/>
```

| Figma | React | CSS class |
|---|---|---|
| In the composer: the model and, when on, "· Thinking" | The trigger: a Ghost sm Button for AIChatComposer's `model` slot | `ds-button` |
| The menu (Select Content, 320 px) | A Popover named "Model" (`aria-label`), `align` (default `end`), `open` / `defaultOpen` / `onOpenChange` | `ds-model-picker` |
| Each model: logo, label, what it is for, the check | `models` (`value`, `label`, `description`, `icon`), `value` / `defaultValue` / `onValueChange`: a listbox named "Models"; arrows point, Enter or a click chooses and closes | `ds-model-picker__models` · `__model` · `__item` · `__check` |
| Pointing at one: speed, quality and cost | `speed`, `quality`, `cost` (1–5), shown for the model pointed at (mouse or arrows), read as "1 of 5" | `ds-model-picker__model--open` · `__bars` · `__dash` |
| Extended thinking, its effort | `thinking` / `defaultThinking` / `onThinkingChange` (a Switch sm); `effort` / `defaultEffort` / `onEffortChange`, `efforts` (a Toggle Group, default Low, Medium, High) | `ds-model-picker__thinking` |
| What the choice means | `note` of the model pointed at (else chosen), "+ thinking" when on | `ds-model-picker__note` |
| Texts | `labels`, for other languages | |

## Context Window

A pattern from the Sort UI 2.0 **Patterns** page: what fills the model's context (**Context Window**, node `6128:2518`).

```tsx
<ContextWindow
  total={200_000}
  model="sonnet-4-5"
  modelIcon={<RiClaudeFill />}
  parts={[
    { id: 'system', label: 'System prompt', tokens: 4_200 },
    { id: 'files', label: 'Files', tokens: 68_900, items: [{ id: 'refund', label: 'refund-policy.md', tokens: 18_200 }, …] },
    { id: 'conversation', label: 'Conversation', tokens: 46_600, onCompact: compact, compacting },
    …
  ]}
  onRemoveItem={removeFile}
  onNewChat={newChat}
/>
```

| Figma | React | CSS class |
|---|---|---|
| The card: title and the model's Badge | `ContextWindow`: a region named "Context window"; `model`, `modelIcon` | `ds-context-window` · `__header` |
| How much is used of how much, the share | `total` and the parts' `tokens`, written by `format` (default `formatTokens`: "136.4K") | `ds-context-window__used` · `__amount` · `__share` |
| The grid: every cell a slice of the window, coloured by what fills it | `cells` (default 200), split by `contextCells` (largest remainder); each part's `color` (default foreground, muted, blue, light blue, green) | `ds-context-window__grid` · `__cell` · `__cell--free` |
| Each part with its swatch and size | `parts`: `id`, `label`, `tokens`, `color`; a list named "What fills the context" | `ds-context-window__part` · `__row` · `__swatch` · `__size` |
| Files opened: remove one to free its room | A part's `items` (`id`, `label`, `tokens`, `icon`): a button with `aria-expanded` opens them; `onRemoveItem` (Ghost xs buttons) | `ds-context-window__toggle` · `__items` · `__item` |
| Compact, Compacting… | A part's `onCompact` (Ghost xs), `compacting` (a small Spinner, read out) | `ds-context-window__compacting` |
| What is left, New chat; nearly full in amber, New chat first | `onNewChat` (Outline xs, Default from `warnAt`, default 0.85) | `ds-context-window__footer` · `ds-context-window--full` |
| Texts | `labels`, for other languages | |

## AI Answer

A pattern from the Sort UI 2.0 **Patterns** page: an answer with its sources (**AI Answer**, node `6127:2351`).

```tsx
<AIAnswer
  question="How long does a refund to a card take?"
  sources={[{ name: 'Notion', title: 'Refund policy – timelines', icon: <RiNotionFill />, href: url }, …]}
  moreSources={3}
  related={['What if the card has expired?', …]}
  actions={<MessageActions copyText={text} onRegenerate={regenerate} />}
  meta="Answered in 3.4 s"
>
  <p><strong>5–10 working days</strong> after we send it, depending on the bank. <AIAnswerCitation>Notion +1</AIAnswerCitation></p>
  <AIAnswerPoints>
    <AIAnswerPoint lead="Sent the same day:" cite="Help center">refunds approved before 16:00 leave that evening.</AIAnswerPoint>
  </AIAnswerPoints>
</AIAnswer>
```

| Figma | React | CSS class |
|---|---|---|
| The card, the question | `AIAnswer`: an article named by its `question` | `ds-ai-answer` · `__question` |
| Sources as small cards with their numbers, "+3 more" | `sources` (`name`, `title`, `icon`, `href` → a link), numbered in order; `moreSources`, `onMoreSources` | `ds-ai-answer__sources` · `__source` · `__more` |
| Searching… while they load | `searching`: that many cards in their place | `ds-ai-answer__source--searching` |
| The answer, its key words in bold, a citation after each claim | `children`: paragraphs with `<strong>`, `AIAnswerCitation` (a tint Badge), `AIAnswerPoints` / `AIAnswerPoint` (`lead`, `cite`) | `ds-ai-answer__answer` · `__citation` · `__points` · `__point` |
| Streaming: the caret, Stop | `status="streaming"` (`aria-busy`), `AIAnswerCaret`, `onStop` | `ds-ai-answer__caret` |
| Stopped early: says so, Continue | `status="stopped"`, `onContinue` | `ds-ai-answer__stopped` |
| Related questions | `related`, `onRelated`: a group named "Related" (shown when done) | `ds-ai-answer__related` · `__related-item` |
| The actions, how long it took | `actions` (Message Actions), `meta` | `ds-ai-answer__footer` · `__meta` |
| Texts | `labels`, for other languages | |

## Cited Answer

A pattern from the Sort UI 2.0 **Patterns** page: an answer wired to its sources (**Cited Answer**, node `6127:2541`).

```tsx
<CitedAnswer
  meta="3 sources · 12 pages read"
  sources={[{ name: 'Help center', icon: <RiGlobalLine />, title: 'Refunds and returns', quote: <>… <strong>within 5–10 working days</strong> …</> }, …]}
  paragraphs={[
    [{ text: 'Card refunds usually reach your account within 5–10 working days,', cite: 1 }, ' depending on your bank. ', …],
    …
  ]}
  onFollowUp={followUp}
/>
```

| Figma | React | CSS class |
|---|---|---|
| The sources' logos, how much it read | `sources` (`name`, `icon`), `meta` | `ds-cited-answer__header` · `__mark` · `__meta` |
| Each claim ends in its numbered citation | `paragraphs`: words and `{ text, cite }` claims; a citation is a button ("Source 2, Refund policy") | `ds-cited-answer__claim` · `__cite` |
| Pointing at citation 2: its sentences and source light up, the rest fades | Hover or focus on a citation or a source | `ds-cited-answer--focused` · `__claim[data-lit]` · `__cite[data-active]` |
| Clicked: the passage it quotes opens under the answer | A click on a citation or source (`aria-expanded` / `aria-pressed`); `open` / `defaultOpen` / `onOpenChange`; a source's `title` and `quote` | `ds-cited-answer__passage` · `__quote` |
| The sources as chips with their numbers | A list named "Sources" | `ds-cited-answer__sources` · `__source` |
| "Refund policy · cited in 2 sentences", Follow up | The footer follows the source in view; `onFollowUp` (Outline xs) | `ds-cited-answer__footer` · `__status` |
| Texts | `labels`, for other languages | |

## Inline Diff

A pattern from the Sort UI 2.0 **Patterns** page: AI edits to prose, shown in place (**Inline Diff**, node `6130:2467`).

```tsx
<InlineDiff
  label="Suggested by AI · Make it shorter"
  segments={[
    'Hi everyone, ',
    { id: 'intro', removed: 'we are very excited to announce that' },
    ' the new dashboard is live. It loads ',
    { id: 'speed', removed: 'a lot faster than before', added: 'twice as fast' },
    …
  ]}
  onDecisionsChange={save}
/>
```

| Figma | React | CSS class |
|---|---|---|
| The card, "Suggested by AI · Make it shorter" | `InlineDiff`, `label` (read out as a status, and the summary when done) | `ds-inline-diff` · `__header` · `__label` |
| Struck words in red, new words in green | `segments`: words and `{ id, removed, added }` edits, as `<del>` and `<ins>` in a group named "Edit 1 of 3" (Tab moves between them) | `ds-inline-diff__edit` |
| The focused edit, darker, with Accept Y / Reject N | Y and N on the focused edit (`aria-keyshortcuts`), or the popover's Ghost / Default xs buttons with Kbd; focus moves to the next edit | `ds-inline-diff__edit--focused` · `__popover` |
| "3 suggestions", ‹ ›, Reject all, Accept all | The footer while reviewing | `ds-inline-diff__count` · `__footer` |
| All decided: plain text, "3 edits accepted", Undo ⌘ Z | Undo steps back one decision (or all of them); `decisions` / `defaultDecisions` / `onDecisionsChange` | `ds-inline-diff--done` |
| Texts | `labels`, for other languages | |

## Agent Trail

A pattern from the Sort UI 2.0 **Patterns** page: the steps of one agent run as a quiet trail (**Agent Trail**, node `6150:2956`).

```tsx
<AgentTrail
  title="Refund Ana Silva’s order"
  meta="3 / 5"
  steps={[
    { label: 'Found the order', status: 'done', time: '4s' },
    { label: 'Issuing the refund', status: 'running', activity: 'Issuing', time: '0:12',
      substeps: [{ label: 'Created the refund', detail: 're_1Q8x…' }, { label: 'Waiting for the bank', status: 'running', time: '0:10' }] },
    { label: 'Email Ana', status: 'pending', needsYou: true },
    { label: 'Close the ticket', status: 'pending' },
  ]}
  approveLabel="Send email"
  onApprove={send}
  onDecline={decline}
  onRetry={retry}
  onSkip={skip}
/>
```

| Figma | React | CSS class |
|---|---|---|
| Header: the run, "3 / 5" or "Planning…" | `AgentTrail`: a region named by its `title` (an `h3`), `meta` on the right | `ds-agent-trail` · `__header` · `__title` · `__meta` |
| Needs you · Failed in the header | `status="needs-you"` / `"failed"`: an amber or red tint Badge instead of `meta` | |
| A line joining the steps; done in green with its time | `steps` (an ordered list named "Steps"): `label`, `status`, `time`; each circle is named (Done, Running, Waiting for you, Failed, Not started); the line after a done step is green | `__steps` · `__step` · `__step--done` · `__rail` · `__status` · `__connector` |
| The step at work: Spinner, its words medium, "Issuing" in blue, a live timer | `status: 'running'`, `activity`, `time` (the app counts) | `__step--running` · `__step--current` · `__activity` · `__time` |
| Sub-steps: a dot, blue for the one going on, an id in mono | `substeps`: `label`, `status`, `detail`, `time` | `__substeps` · `__substep` · `__dot` · `__detail` |
| A step not started that will ask: dashed amber ring, Needs you | `needsYou` | `__status--waiting` |
| Waiting for you: what it will do, Decline Esc, Send email ↵ | `status: 'waiting'`, `description`; Outline and Default sm Buttons with Kbd; Esc declines and Enter sends anywhere in the trail but on another control (`onDecline`, `onApprove`, `approveLabel`) | `__step--waiting` · `__description` · `__actions` |
| Failed: what went wrong in red, Retry step, Skip | `status: 'failed'`, `description`; Outline (refresh icon) and Ghost sm Buttons (`onRetry`, `onSkip`) | `__step--failed` |
| Long run: "6 earlier steps", "2 more steps" | `foldDone` keeps the last done steps, the earlier ones fold into a button that opens them (focus stays in the trail); `foldAhead` keeps the steps after the one at work, the rest become "2 more steps" | `__fold` · `__step--earlier` · `__step--more` |
| Done: one line that opens back into the trail | `status="done"`: the green circle, `title`, `meta`, a Ghost xs chevron button "Show steps" / "Hide steps" (`open` / `defaultOpen` / `onOpenChange`) | `ds-agent-trail--done` · `--open` · `__summary` |
| Texts | `labels`, for other languages | |

## Agent Monitor

A pattern from the Sort UI 2.0 **Patterns** page: one agent at work, as a compact card (**Agent Monitor**, node `6150:3218`).

```tsx
<AgentMonitor
  name="Release agent"
  description="Sonnet · design-system"
  cost="$0.04"
  status="running"
  now={{ label: 'Drafting the release notes', icon: <RiDriveFill />, clock: '0:42', seconds: 42 }}
  steps={[
    { label: 'Collected 14 merged pull requests', tool: 'GitHub', icon: <RiGithubFill />, time: '1.9s', seconds: 1.9 },
    { label: 'Matched them to 6 cards', tool: 'Trello', icon: <RiTrelloFill />, time: '3.2s', seconds: 3.2,
      description: 'Linked each pull request to its card on the Design system board.', detail: 'board: Design system · 6 cards' },
  ]}
  progress="4 / 6"
  onPause={pause}
  onCancel={cancel}
  onLog={openLog}
/>
```

| Figma | React | CSS class |
|---|---|---|
| Header: the agent's tile, name and model, the bill, a status badge, a chevron | `AgentMonitor`: a region named by its `name` (an `h3`), `description`, `icon` (a robot by default), `cost`; `status` puts a tint Badge (Running blue, Needs you amber, Paused grey, Finished green, Failed red) | `ds-agent-monitor` · `--running` · `--needs-you` · `--paused` · `--finished` · `--failed` · `__header` · `__avatar` · `__name` · `__model` · `__cost` |
| Well: the step it is on, its tool's tile, its clock in mono | `now`: `label`, `icon`, `clock` (the app counts); a live region (`role="status"`). Paused shows a pause tile, Finished a green well with a check, Failed a red one with a warning | `__well` · `__tile` · `__now` · `__clock` |
| Needs you: the exact command, Decline Esc, Allow ↵ | `ask`: `title`, `icon`, `command`; Outline and Default sm Buttons with Kbd; Esc declines and Enter allows anywhere in the card but on another control (`onDecline`, `onAllow`, `allowLabel`) | `__ask` · `__ask-title` · `__command` · `__actions` |
| Time strip | One segment per finished step, its length after the square root of `seconds`, then the current one (blue, amber, grey or red; none when finished); hidden from assistive tech | `__strip` · `__segment` · `--current` · `--selected` |
| Finished steps: the tool's logo, what it did, how long | `steps` in the order they ran, the last `shownSteps` (3) listed ("Finished steps"); each is a button that opens its details in a Popover | `__steps` · `__step` · `__logo` · `__label` · `__time` |
| Step details: the tool and its time, what it did, the value in mono | The Popover (a dialog named by the tool, 260 px): `tool`, `time`, `description`, `detail`; a click on the step's segment opens it too; `defaultOpenStep` | `__details` · `__tool` · `__description` · `__detail` |
| Footer: Pause / Resume / Cancel / Retry / Run again, "4 / 6", Log › | Ghost xs Buttons by `status` (`onPause`, `onResume`, `onCancel`, `onRetry`, `onRunAgain`), `progress`, `onLog` | `__footer` · `__progress` · `__log` |
| Folded: one bar with a Spinner, the step, the tools used, the clock, the bill | The chevron folds it (`open` / `defaultOpen` / `onOpenChange`); the bar keeps the name for assistive tech and opens back | `--folded` · `__bar` · `__mark` · `__tools` |
| Texts | `labels`, for other languages | |

## Agent Plan

A pattern from the Sort UI 2.0 **Patterns** page: the steps an agent means to take, to review before it starts and to follow while it runs (**Agent Plan**, node `6150:3487`).

```tsx
<AgentPlan
  title="Move the help center to the new domain"
  summary="~6 min"
  steps={steps}
  onStepsChange={setSteps}
  onRun={run}
  onCancel={close}
/>

<AgentPlan
  title="Move the help center to the new domain"
  status="running"
  summary="Running · 2:02"
  steps={[
    { id: 'export', label: 'Export every article', description: '312 articles with their images', tool: 'drive.export', status: 'done', time: '48s' },
    { id: 'import', label: 'Import into the new help center', tool: 'cms.import', status: 'running', activity: 'Importing', time: '1:02' },
    { id: 'check', label: 'Check for broken links', tool: 'links.check' },
  ]}
  onPause={pause}
  onCancel={cancel}
/>
```

| Figma | React | CSS class |
|---|---|---|
| Header: "Plan · 5 steps", where it stands, what it is for | `AgentPlan`: a region named by its `title` (an `h3`); the count of `steps`; `summary` in the colour of `status` (review grey, running blue, failed red, done green) | `ds-agent-plan` · `--review` · `--running` · `--failed` · `--done` · `__header` · `__meta` · `__summary` · `__title` |
| Steps: number, name, what it covers, the tool in a badge | `steps` (`id`, `label`, `description`, `tool`), an ordered list ("Steps"); the tool is a neutral tint Badge | `__steps` · `__step` · `__number` · `__text` · `__row` · `__label` · `__detail` · `__description` |
| Edit: hover shows the grip and Remove; double-click renames | In review the name is a button: a double-click (or Enter) puts it in an Input, Enter saves and Esc cancels; the grip and Remove (ghost xs) show on hover or focus and stay in the tab order; `onStepsChange` gets the new steps (controlled `steps`, or `defaultSteps`); `defaultRenaming` | `__grip` · `__remove` |
| Dragging: the step lifted and tilted, a blue line where it lands, "Drop to move step 4" | A drag on the grip lifts the step and shows the line; Escape cancels; ArrowUp / ArrowDown on the grip move it from the keyboard ("Moved to step 1" in the hint) | `__step--lifted` · `__drop` |
| Add step | Appends "New step" with its name in an Input | `__add` |
| Running: done, the spinner and what it is doing, still to do; each with its time | `status` per step (`done`, `running`, `failed`, `pending`), `activity`, `time` | `__mark` · `__step--done` · `--running` · `--failed` · `--pending` · `__activity` · `__time` |
| Failed: why, Retry from here, Show links | `error`; Outline xs Retry from here (`onRetry` with the step's id) and an optional ghost `stepAction` (`onStepAction`) | `__error` · `__actions` |
| Done: one line per step | Descriptions and tools hide | |
| Footer: the hint or how far it is; Cancel and Run plan ⌘↵ / Pause and Cancel / Edit plan and Cancel / Run again | A live hint ("Drag to reorder", "Enter to save · Esc to cancel", "2 of 5 done", "All 5 steps done"); sm Buttons by `status` (`onCancel`, `onRun` with the steps, also on ⌘↵ / Ctrl+Enter anywhere in the card, `onPause`, `onEdit`, `onRunAgain`) | `__footer` · `__hint` |
| Texts | `labels`, for other languages (counts and positions are functions) | |

## Running Now

A pattern from the Sort UI 2.0 **Patterns** page: the work agents do in the background, from the app header (**Running Now**, node `6155:3741`).

```tsx
<RunningNow
  tasks={[
    { id: 'refunds', title: 'Refund queue', detail: 'Refunding 18 of 24 orders', status: 'running', done: 3, total: 4 },
    { id: 'ana', title: 'Refund for Ana Silva', detail: 'Approve a $240 refund to her card', status: 'needs-you', done: 3, total: 8 },
    { id: 'translate', title: 'Translate the help center', detail: 'Paused · 41 of 160 articles', status: 'paused', done: 1, total: 4 },
  ]}
  onPause={pause}
  onResume={resume}
  onRetry={retry}
  onOpen={openTask}
  onOpenAll={openTasksPage}
/>
```

```html
<div dsRunningNow [tasks]="tasks" (pause)="pause($event)" (resume)="resume($event)" (retry)="retry($event)" (openTask)="openTask($event)" (openAll)="openTasksPage()"></div>
```

| Figma | React | CSS class |
|---|---|---|
| Trigger: "3 running · 2 need you", "5 paused", "No tasks running" | A 28 px pill that opens the panel (a Popover, end-aligned): the running tasks with a blue ring and the ones that need you with an amber dot; only paused ones with a clock; none with a grey ring. Muted while open | `ds-running-now` · `__trigger` · `__group` · `__ring` · `--idle` · `__dot` · `__separator` |
| Background tasks: the heading and how many | The panel (a dialog named "Background tasks"), 348 px | `__panel` · `__header` · `__heading` |
| Task: progress, what it is, its step, its count | `tasks` (`id`, `title`, `detail`, `status`, `done`, `total`): the progress icon in eighths of `done`/`total` in the status's colour (blue running, amber needs you, grey paused, green done; a red cross failed), the count "3/4"; filled under the pointer | `__tasks` · `__task` · `--running` · `--needs-you` · `--paused` · `--done` · `--failed` · `__progress` · `__text` · `__title` · `__detail` · `__count` |
| Pause / Resume / Retry; Needs you and Open | Ghost xs icon Buttons named after the task (`onPause`, `onResume`, `onRetry` with its id); a task that needs you has an amber tint Badge and an Outline xs Open, a done one a ghost Open (`onOpen`) | |
| Open Tasks | A button under a 1 px line (`onOpenAll`) | `__all` |
| Empty | "No tasks running" and what shows up here, centred | `__empty` · `__empty-title` |
| — | `open` / `defaultOpen` / `onOpenChange` (Angular `[(open)]`); `labels`, for other languages (counts and names are functions) | |

## Agent Steering

A pattern from the Sort UI 2.0 **Patterns** page: steer an agent while it works (**Agent Steering**, node `6155:3326`).

```tsx
<AgentSteering
  title="Update the pricing page"
  meta="Sonnet · step 2 of 5"
  statusText="Running · 1:31"
  steps={[
    { id: 'read', label: 'Read the current pricing page', status: 'done', time: '6s' },
    { id: 'draft', label: 'Draft the new plan table', status: 'running', activity: 'Drafting', time: '0:48' },
    { id: 'faq', label: 'Update the FAQ', status: 'pending' },
  ]}
  queued={[{ id: 'prices', text: 'Use the 2026 prices from the finance sheet, not the old ones' }]}
  onQueue={queue}
  onInterrupt={interrupt}
  onSendNow={sendNow}
  onRemove={removeNote}
  onPause={pause}
/>
```

```html
<section dsAgentSteering title="Update the pricing page" meta="Sonnet · step 2 of 5" statusText="Running · 1:31" [steps]="steps" [queued]="queued"
  (queue)="queue($event)" (interrupt)="interrupt($event)" (sendNow)="sendNow($event)" (remove)="removeNote($event)" (pause)="pause()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header: the robot, the task, "Sonnet · step 2 of 5", the status and Pause | A region named by its `title` (an `h3`), `meta`; `status` (`running`, `replanning`, `paused`, `done`) with `statusText` ("Running · 1:24") after a 6 px dot, blue at work and grey paused; an Outline xs icon Pause (`onPause`), or Resume when paused (`onResume`) | `ds-agent-steering` · `--running` · `--replanning` · `--paused` · `--done` · `__header` · `__avatar` · `__task` · `__title` · `__meta` · `__status` · `__dot` |
| Steps: done, at work (the Spinner and what it is doing), paused, stopped, not yet; each with its time | `steps` (`id`, `label`, `status`: `done`, `running`, `paused`, `stopped`, `pending`; `activity`, `time`, `description`), an ordered list ("Steps"); each mark is an image named after its status | `__steps` · `__step` · `--done` · `--running` · `--paused` · `--stopped` · `--pending` · `__rail` · `__mark` · `__connector` · `__body` · `__row` · `__label` · `__activity` · `__time` · `__description` |
| Writing a note: Interrupt now (Ctrl ↵), Queue for next step (↵) | A textarea ("Note for the agent"): Enter queues it (`onQueue`), Ctrl+Enter or ⌘+Enter interrupts (`onInterrupt`), Shift+Enter is a new line; the field then empties and keeps focus. `note` / `defaultNote` / `onNoteChange`; paused it says "Notes wait until you resume" | `__steer` · `__field` · `__input` · `__actions` |
| Queued: "Joins the next step", Now and ×, under the step it will join | `queued` (`id`, `text`), under the first step not started yet, each a group named by its heading; Now (`onSendNow`) and Remove (`onRemove`) with its id | `__queued` · `__queued-head` · `__queued-label` · `__queued-text` |
| Picked up / Interrupted / Done | A step's `note` (`text`, `state`): `picked-up` ("Your note: …", Picked up), `used` once done ("With your note: …", in blue); an interrupt is a step of its own with `description` "Your note, sent as an interrupt" | `__picked` · `__used` |
| Done: the Done badge and Open pull request; no field | A green tint Badge and `doneAction` (`onDoneAction`), an Outline xs Button | |
| Texts | `labels`, for other languages | |

## Plan vs Actual

A pattern from the Sort UI 2.0 **Patterns** page: a run's steps on a timeline, the plan against what each step took (**Plan vs Actual**, node `6155:3862`). The layout comes from `planTimeline` in `@helloantek/ds-core`: done steps where they ran, the step at work from where it started, the rest after it.

```tsx
<PlanVsActual
  task="Migrate the billing tables"
  steps={[
    { id: 'schema', label: 'Read the schema', status: 'done', planned: 20, actual: 16 },
    { id: 'copy', label: 'Copy the invoices', status: 'done', planned: 60, actual: 78 },
    { id: 'count', label: 'Check the row counts', status: 'running', planned: 20 },
    { id: 'switch', label: 'Switch reads', status: 'pending', planned: 40 },
  ]}
  now={108}
  cost={{ spent: '$0.21', budget: '$0.60' }}
/>
```

```html
<section dsPlanVsActual task="Migrate the billing tables" [steps]="steps" [now]="108" [cost]="{ spent: '$0.21', budget: '$0.60' }"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header: "Plan vs actual", the run, Time 1:48 / 3:20, Cost $0.21 / $0.60 and a badge (14s behind, 18s ahead, 13s over plan) | A region named by its `title` ("Plan vs actual", an `h3`) and `task`; the time is `now` (finished, when it ended) against the plan's total; `cost` (`spent`, `budget`) already formatted; an amber or green tint Badge | `ds-plan-vs-actual` · `--behind` · `--ahead` · `--finished` · `__header` · `__heading` · `__title` · `__task` · `__figure` · `__value` |
| Chart: STEP, the axis (0:30 … 3:30) and a grid line every tick | The axis ends on a round tick past the plan and the ETA, at most 8 ticks (`scale` to set it) | `__chart` · `__grid` · `__gridline` · `__axis` · `__step-head` · `__ticks` · `__tick` |
| Rows: a mark, the step, the plan as a dashed bar, what it took in blue, over plan in amber; "1:18 +18s" | `steps` (`id`, `label`, `status`: `done`, `running`, `pending`; `planned` and, done, `actual`, in seconds), an ordered list ("Steps"); each mark is an image named after its status; after the time a hidden "planned 1:00" | `__rows` · `__row` · `--done` · `--running` · `--pending` · `__step` · `__mark` · `__label` · `__track` · `__planned` · `__actual` · `__over` · `__figures` · `__time` · `__delta` · `--over` · `--under` |
| Lines: now (with a dot), the planned finish, the ETA (dashed, amber when late, green when early) | Hidden from screen readers; the legend says the ETA and the plan | `__lines` · `__now` · `__plan-line` · `__eta-line` |
| Legend: Plan, Actual, Over plan; ETA 3:34 (or Finished 3:33) and Plan 3:20 | | `__legend` · `__key` · `--eta` · `--finished` · `__swatch` |
| Texts | `labels`, for other languages (the badge's are functions of the gap: `behind`, `ahead`, `overPlan`, `underPlan`) | |

## Agent Checkpoints

A pattern from the Sort UI 2.0 **Patterns** page: an agent's run as a line of checkpoints, like git for agents (**Agent Checkpoints**, node `6155:3908`). The line comes from `checkpointLines` in `@helloantek/ds-core`.

```tsx
<AgentCheckpoints
  task="Update the pricing page"
  meta="4 checkpoints · $0.13"
  checkpoints={[
    { id: 'brief', label: 'Read the brief in #pricing', icon: <RiSlackFill />, time: '0:09' },
    { id: 'table', label: 'Built the plan table', icon: <RiGithubFill />, files: 3, time: '1:02' },
    { id: 'tests', label: 'Tests failing – 4 of 12', icon: <RiTerminalBoxLine />, status: 'failed', time: '2:31' },
  ]}
  onRewind={rewind}
/>
```

```html
<section dsAgentCheckpoints task="Update the pricing page" meta="4 checkpoints · $0.13" [checkpoints]="checkpoints" (rewind)="rewind($event)">
  <ng-template dsAgentCheckpointsIcon="GitHub"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header: the branch icon, "Checkpoints", the run, "4 checkpoints · $0.13" | A region named by its `title` ("Checkpoints", an `h3`) and `task`; `meta` | `ds-agent-checkpoints` · `__header` · `__title` · `__task` · `__meta` |
| Checkpoints: a line with dots, the tool's logo, what it did, the files and the time | `checkpoints` (`id`, `label`, `icon`, `files`, `time`, `status`: `done`, `running`, `failed`, `stopped`), an ordered list ("Checkpoints"); the current one (`current`, by default the last not left behind or stopped) has `aria-current="step"` | `__list` · `__checkpoint` · `--done` · `--running` · `--failed` · `--stopped` · `__body` · `__logo` · `__label` · `__files` · `__time` |
| The line: blue up to the current checkpoint, grey after it; the current dot 8 px, red when it failed | An SVG beside each checkpoint, hidden from screen readers | `__line` · `__seg` · `--path` · `--off` · `__dot` · `--current` · `--failed` · `__ring` |
| Hover: Rewind takes the place of the files and the time | `onRewind` (with the id) on every checkpoint but the current one, those left behind and those still running or stopped; an Outline xs Button, there for the keyboard and shown on hover or focus; it is described by its checkpoint | `--rewindable` · `__rewind` |
| Failed: a red badge | A red tint Badge, never colour alone | |
| Rewound: the new attempt branches out; the checkpoint it left fades back but stays | `abandoned`: on the old lane, faded, read out as "left behind"; the ones after it run on a second lane | `--abandoned` · `__hidden` |
| Stopped: you rewound while it worked | `status: 'stopped'`: "Stopped" before its time, faded | `__stopped` |
| Texts | `labels`, for other languages (`files` is a function of the count) | |

## Smart Recommendation

A pattern from the Sort UI 2.0 **Patterns** page: a suggestion card with a confidence signal, alternatives to switch to and Accept with Undo (**Smart Recommendation**, node `6157:3968`).

```tsx
<SmartRecommendation
  options={[
    { value: 'team', label: 'Team plan', reason: 'Acme used 9 to 11 seats every month this year – moving to Team plan saves about €96 a year.', signal: 'strong' },
    { value: 'team-yearly', label: 'Team, billed yearly', reason: 'Paying for the year up front – Team, billed yearly saves about €140, but locks in 10 seats.', signal: 'fair' },
  ]}
  onAccept={switchPlan}
  onUndo={switchBack}
/>
```

```html
<section dsSmartRecommendation [options]="plans" (accept)="switchPlan($event)" (undo)="switchBack($event)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header: the sparkle and "Smart recommendation" | The heading is the button that folds the card (`aria-expanded`); folded, the heading alone | `ds-smart-recommendation` · `--folded` · `__heading` · `__toggle` · `__body` |
| Reason | The shown option's `reason`, muted; the first mention of its `label` stands out (`markTerm` in ds-core) | `__reason` |
| Signal: bars and words | `signal` (`strong`, `fair`, `weak`): three bars, three, two or one lit, and the words next to them | `__signal` · `ds-signal` · `--strong` · `--fair` · `--weak` · `__bar` |
| Alternatives menu | An Outline sm Button opening a Dropdown Menu (260 px, end-aligned) of radio items with no check column: each option's name, the `recommended` one's blue tint Badge, its signal in its tone (green, grey, amber) and in words for screen readers. Picking one (`value` / `defaultValue` / `onValueChange`) closes the menu | `__menu` · `__option` · `ds-signal--toned` |
| Accept | A Default sm Button, "Accept Team plan" (`onAccept` with the value) | |
| Accepted and Undo | A green chip (`role="status"`) and an Outline sm Undo (`onUndo`); focus moves between Accept and Undo | `__accepted` |
| — | `accepted` / `defaultAccepted`, `open` / `defaultOpen` / `onOpenChange`, `menuOpen` / `defaultMenuOpen` (Angular `[(value)]`, `[(accepted)]`, `[(open)]`, `[(menuOpen)]`); `labels`, for other languages | |

## Parallel Attempts

A pattern from the Sort UI 2.0 **Patterns** page: an agent tries the same task several ways at once and the best one wins (**Parallel Attempts**, node `6157:3552`).

```tsx
<ParallelAttempts
  task="Speed up the search page"
  cost="$0.54"
  summary="the fastest page with every test passing"
  attempts={[
    { id: 'a', mark: 'A', model: 'Sonnet', approach: 'Add a search index', status: 'done', detail: 'Page loads in 0.4 s · all tests pass', score: 92, time: '3:10', cost: '$0.21' },
    { id: 'b', mark: 'B', model: 'Opus', approach: 'Cache the results', status: 'failed', detail: 'Failed: 3 tests broke', progress: 64, time: '2:41', cost: '$0.24' },
  ]}
  onOpen={openChange}
/>
```

```html
<section dsParallelAttempts task="Speed up the search page" [attempts]="attempts" [(picked)]="picked" (open)="openChange($event)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header: "Best of 3", the task, "2 of 3 done" and the cost | `title` (by default "Best of" the count), `task`, `cost`; the card is named by the heading and the task | `ds-parallel-attempts` · `--settled` · `__header` · `__title` · `__task` · `__progress` · `__cost` |
| Attempt: the letter, model · approach, the step | `attempts`: `mark`, `model`, `approach`, `detail` (the step, the outcome, why it failed), in an ordered list | `__attempt` · `--running` · `--done` · `--failed` · `__mark` · `__who` · `__model` · `__approach` · `__detail` |
| Bar and numbers | `progress` while running (blue), `score` once done (green for the best, grey otherwise), where it got to when it failed (red); the percentage, Score or Failed over `time` · `cost` | `__bar` · `__fill` · `__numbers` · `__figure` · `__meta` |
| Finished and Switched | Once every attempt has finished, they are ranked (`rankAttempts` in ds-core): the picked one first and filled, then by score, failed last. The best is picked by default ("Best", green tint); Use this one (a Ghost xs Button described by its attempt) picks another (`picked` / `defaultPicked` / `onPickedChange`, Angular `[(picked)]`), which leads as "Your pick" (blue tint) while the best keeps "Best score" (Outline). A failed one fades its letter and bar | `--picked` · `--best` · `__action` |
| Footer | What was picked and why (`summary`, `role="status"`), Undo back to the best (Ghost sm) and Open the change (Default sm, `onOpen` with the picked id; Angular `(open)`, `[openable]`). Focus moves to the footer when the button pressed goes away | `__footer` · `__note` |
| — | `labels`, for other languages | |

## Agent Fleet

A pattern from the Sort UI 2.0 **Patterns** page: several lead agents side by side, each summing up its sub-agents, with a way to open one and see them (**Agent Fleet**, node `6321:4407`).

```tsx
<AgentFleet
  agents={[
    {
      id: 'release', name: 'Release manager', model: 'GPT-6 Sol', icon: <RiOpenaiFill />, status: 'running',
      tools: [{ label: 'GitHub', icon: <RiGithubFill /> }], task: 'Ship version 2.4 to the App Store', cost: '$0.64', time: '38m 12s',
      subAgents: [
        { id: 'ios', name: 'iOS build', model: 'GPT-6 Mini', icon: <RiOpenaiFill />, status: 'failed', task: 'Sign and upload the iOS build', note: 'Certificate expired', cost: '$0.06', time: '3m 00s' },
      ],
    },
  ]}
  cost="$4.80"
  onResolve={(subAgent, agent) => resolve(subAgent)}
  onReview={(subAgent, agent) => review(subAgent)}
/>
```

```html
<section dsAgentFleet [agents]="agents" cost="$4.80" (resolve)="resolve($event.subAgent)" (review)="review($event.subAgent)">
  <ng-template dsAgentFleetIcon="openai"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The team icon, Fleet (the region is named by it), how many agents and sub-agents, how many run and need you (leads and sub-agents together), and the fleet's `cost` | `ds-agent-fleet` · `__header` · `__title` · `__summary` · `__running` · `__needs` · `__total` |
| Fleet | The lead `agents` in a wrap of 278 px cards | `__body` · `__agents` |
| Agent | Its logo in a tile, `name` (a button over the whole card when it has `subAgents`) and `model`, its status (Running with the Spinner, Done, Failed, Needs you), its `tools` (read out by name) and `task` on one line, then what its sub-agents need (`agentFleetRollup`: "1 needs you", else "1 failed", else "2 of 4 running", else "All 3 done"), its `cost` and `time` | `__agent` · `--running` · `--done` · `--failed` · `--needs-you` · `__head` · `__tile` · `__who` · `__name` · `__model` · `__status` · `__task` · `__tools` · `__label` · `__footer` · `__note` · `__cost` · `__time` · `__mark` |
| Opened | `opened` / `defaultOpened` / `onOpenedChange` (Angular `[(opened)]`): the agents in a column, its sub-agents in another (a list named after it), linked by connectors from a dot on its edge (`fleetPaths`, `measureFleetLinks` in `@helloantek/ds-core`); the other agents step back. Escape closes it and focus goes back to the agent | `--opened` · `--open` · `--dimmed` · `__links` · `__subs` |
| Sub-agent | The same card with its own `note`; a failed one offers Resolve (outline, `onResolve`), one that needs you Review (`onReview`). When the answer takes the button away, focus goes back to the opened agent | `__actions` |
| Empty | "0 agents", the team icon, "No agents running" and what shows up here | `__empty` · `__empty-title` |
| — | `labels`, for other languages | |

## Agent Inbox

A pattern from the Sort UI 2.0 **Patterns** page: all your background agent tasks in one calm board, sorted by what needs you, what runs and what is done (**Agent Inbox**, node `6318:4181`).

```tsx
<AgentInbox
  tasks={[
    { id: 'renewals', title: 'Send renewal emails', summary: 'Drafted 48 emails to customers renewing in June. Sending needs your OK.', status: 'needs-you', time: '4m', sources: 3, tools: 9, steps: [{ label: 'Drafted 48 emails', status: 'done', time: '6m' }] },
    { id: 'review', title: 'Review PR #482', summary: 'Billing webhooks: reading the diff and the test run.', status: 'running', time: '3m 50s', sources: 12, tools: 21 },
  ]}
  onApprove={send}
  onReject={drop}
  onRetry={retry}
  onOpen={show}
/>
```

```html
<section dsAgentInbox [tasks]="tasks" (approve)="send($event)" (reject)="drop($event)" (retry)="retry($event)" (openTask)="show($event)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Agents / Agent inbox (the region is named by the title), how many need you and run, and a Toggle Group: Board or List (`view` / `defaultView` / `onViewChange`, Angular `[(view)]`) | `ds-agent-inbox` · `__header` · `__heading` · `__parent` · `__name` · `__summary` |
| Board | Three equal columns on the muted fill: Needs you (a task that waits for you or failed, `agentInboxColumn`), Running and Done, each with its count (amber tint while something needs you) | `__board` · `__column` · `--needs` · `--running` · `--done` · `__group` · `__tasks` |
| Task | Its status (a dashed amber ring, a red cross, the blue Spinner or a green check), its `title` (a button over the whole card), a two-line `summary`, and how long it waited ("Waiting 4m"), failed or ran, then how many `sources` and `tools` calls | `__task` · `--needs-you` · `--failed` · `--running` · `--done` · `__head` · `__mark` · `__title` · `__text` · `__footer` · `__time` · `__meta` |
| Opened | `opened` / `defaultOpened` / `onOpenedChange` (Angular `[(opened)]`), one at a time: the whole summary, the last `steps` with their time, and one next step (sm buttons): Approve and Reject, Retry, or Open (`onApprove`, `onReject`, `onRetry`, `onOpen`). A task answered moves to its new column and focus follows its title | `--open` · `__details` · `__steps` · `__step` · `__label` · `__ago` · `__actions` |
| List | A group per state that has tasks, a 32 px row per task: status, title, summary on one line, sources, tool calls and time. A row opens under itself to the same steps and next step | `__list` · `__section` · `__rows` · `__row` · `__line` |
| Empty | The robot, "No agent tasks yet" and what shows up here | `__empty` · `__empty-title` |
| — | `labels`, for other languages | |

## Agent Queue

A pattern from the Sort UI 2.0 **Patterns** page: a job queue that feeds a fixed number of agent workers (**Agent Queue**, node `6379:5635`).

```tsx
<AgentQueue
  name="agent-jobs"
  workers={[{ id: 'sonnet', name: 'Sonnet 5.5', icon: <RiClaudeFill />, job: { label: 'Score lead: Tailspin', time: '3.1s', progress: 0.8 } }]}
  onWorkersChange={(count) => resize(count)}
  waiting={16}
  next={[{ id: '2215', label: 'Extract invoice fields #2215', icon: <RiFileTextLine />, wait: '15s' }]}
  throughput={64}
  waitP95="15s"
  done={138}
  failed={3}
  failure={{ id: 'initech', job: 'Enrich lead: Initech', detail: ['GPT-6 Sol', 'timed out after 30s', '12s ago'] }}
  onRetry={(id) => retry(id)}
  depth={depth}
/>
```

```html
<section dsAgentQueue name="agent-jobs" [workers]="workers" [waiting]="16" [next]="next" [depth]="depth" [(paused)]="paused" (workersChange)="resize($event)" (retry)="retry($event)">
  <ng-template dsAgentQueueIcon="claude"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The list icon, Queue (the region is named by it), the queue's `name`, Live or Paused, Pause / Resume (`paused` / `defaultPaused` / `onPausedChange`, Angular `[(paused)]`; focus stays on it), and the Workers stepper: − and + ask for one worker fewer or more (`onWorkersChange`) between `minWorkers` and `maxWorkers` | `ds-agent-queue` · `--paused` · `__header` · `__title` · `__name` · `__toggle` · `__size` · `__count` |
| Paused banner | Paused, the `notice` that says why | `__notice` |
| Stats | `waiting`, how many workers run, the `throughput` per minute (0 while paused) and the 95th percentile wait (`waitP95`); paused, Waiting and Wait p95 turn amber | `__stats` · `__stat` · `--waiting` · `--wait` · `__value` · `__unit` |
| Next up | The `next` jobs, each with its icon and how long it waited, "+N more" for the rest of `waiting`, or "Nothing waiting" | `__middle` · `__next` · `__heading` · `__aside` · `__jobs` · `__job` · `__more` · `__nothing` |
| Workers | Per worker its logo, model and the job it runs, filled as far as it got (`job.progress`) with its time; idle, an Idle badge; paused, a Paused badge. The heading says how many are busy | `__pool` · `__workers` · `__worker` · `__tile` · `__model` · `__slot` · `__bar` · `__label` · `__time` · `__state` |
| Finished | `done` and `failed`; failed turns red when there are any | `__finished` · `__total` · `--done` · `--failed` · `--some` · `--alert` · `__kind` · `__mark` |
| Latest failure | The `failure`'s job and why, with Retry (`onRetry`) | `__failure` · `__failure-text` · `__failure-job` · `__failure-detail` |
| Queue depth | The `depth` over the last 2 minutes as a line on a 0–40 scale (higher when the data needs it; `queueDepthChart` in `@helloantek/ds-core`), the value now on its last point, and from `pausedFrom` an amber stretch while paused. Screen readers hear the depth now | `__depth` · `__depth-top` · `__legend` · `__chart` · `__y` · `__plot` · `__band` · `__grid` · `__area` · `__line` · `__dot` · `__now` · `__x` |
| — | `labels`, for other languages | |

## Agent Lanes

A pattern from the Sort UI 2.0 **Patterns** page: several agents side by side on one time axis, with the hand-offs between them (**Agent Lanes**, node `6377:5631`).

```tsx
<AgentLanes
  lanes={[
    { id: 'researcher', name: 'Researcher', model: 'Opus 5.5', icon: <RiClaudeFill />, blocks: [
      { id: 'competitor', label: 'Competitor pricing', status: 'done', start: 30, end: 20, tools: [{ label: 'Web', icon: <RiGlobalLine /> }] },
    ] },
    { id: 'ops', name: 'Ops', model: 'Gemini 3.8 Flash', icon: <RiGeminiFill />, blocks: [
      { id: 'rotate', label: 'Rotate API keys', status: 'needs-you', start: 16, question: { title: 'Rotate 3 production API keys?', text: '…' } },
    ] },
    { id: 'writer', name: 'Writer', model: 'Sonnet 5.5', icon: <RiClaudeFill />, blocks: [
      { id: 'draft', label: 'Draft pricing page', status: 'running', start: 19, from: 'competitor' },
    ] },
  ]}
  onApprove={(block, lane) => approve(block)}
  onReject={(block, lane) => reject(block)}
  onRetry={(block, lane) => retry(block)}
/>
```

```html
<section dsAgentLanes [lanes]="lanes" [(opened)]="opened" (approve)="approve($event.block)" (reject)="reject($event.block)" (retry)="retry($event.block)">
  <ng-template dsAgentLanesIcon="claude"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The columns icon, Agents (the region is named by it), how many lanes run, need you and failed, or All idle (`lanesSummary` in `@helloantek/ds-core`), and the window (Last 30m, `span`) | `ds-agent-lanes` · `__header` · `__title` · `__summary` · `__running` · `__needs` · `__failed` |
| Time axis | A tick every `step` minutes, now at the end with its line; the dashed tick lines run down the lanes | `__body` · `__scale` · `__tick` · `__now` · `__grid` · `__line` · `--now` |
| Lane | Per agent its logo in a tile, `name` and `model`, and how it stands (`laneStatus`: Needs you, Failed, Idle; running says nothing). Each lane's blocks are a list named after the agent | `__lanes` · `__lane` · `--running` · `--needs-you` · `--failed` · `--idle` · `__agent` · `__tile` · `__who` · `__top` · `__name` · `__status` · `__model` · `__track` |
| Block | From `start` to `end` in minutes ago (`laneBlockPlace`; without `end` it reaches now), its `tools` (read out by name) and `label`: done in grey, running in blue with an edge at now, needs you in amber with a Needs you badge, failed in red with Retry (`onRetry`) | `__block` · `--done` · `--running` · `--needs-you` · `--failed` · `__tools` · `__tool` · `__label` · `__ask` · `__edge` · `__retry` |
| Hand-off | A dashed curve from the end of the block named in `from` to the start of the block that took over (`laneHandoffs`) | `__handoffs` |
| Opened | A block that needs you with a `question` is a button: it opens the question under it (`opened` / `defaultOpened` / `onOpenedChange`, Angular `[(opened)]`) with Approve and Reject (`onApprove`, `onReject`). Escape closes it and focus goes back to the block; when the answer takes the block's button away, focus goes to its lane | `--opened` · `__question` · `__question-title` · `__question-text` · `__actions` |
| — | `labels`, for other languages | |

## Fan-out Grid

A pattern from the Sort UI 2.0 **Patterns** page: one agent hands a big job to many workers, and every task is a cell on a live grid that fills in as they get through it (**Fan-out Grid**, node `6355:4789`).

```tsx
<FanoutGrid
  job="Enrich 240 leads"
  tasks={[
    { id: 'lead-1', status: 'done', label: 'Lead #1 · Globex' },
    { id: 'lead-58', status: 'failed', label: 'Lead #58 · Initech', detail: 'No company website found after 2 tries.', meta: ['Haiku 5.5', '$0.01', '4.2s'] },
    { id: 'lead-149', status: 'waiting' },
  ]}
  cost="$1.77"
  left="~8.6s left"
  onRetry={(ids) => retry(ids)}
/>
```

```html
<section dsFanoutGrid job="Enrich 240 leads" [tasks]="tasks" cost="$1.77" left="~8.6s left" [(opened)]="opened" (retry)="retry($event)" (openResults)="open()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The fork icon, Fan-out (the region is named by it), the `job`, how many tasks are done of all, the `cost`, and the time `left` while tasks wait, run or retry; once over, how many failed in red or Done in `duration` in green | `ds-fanout-grid` · `__header` · `__title` · `__job` · `__progress` · `__value` · `__status` · `--failed` · `--done` |
| Grid | A cell per task, `columns` to a row (40 in Figma): waiting grey, running blue, retrying amber, done green, failed red. It is a grid with one tab stop: the arrow keys, Home and End (Ctrl for the first and last cell) move through it (`fanoutKeyTarget` in `@helloantek/ds-core`) | `__body` · `__field` · `__grid` · `__row` · `__cell` · `--waiting` · `--running` · `--retrying` · `--done` · `--failed` |
| Hovering a failed task | Hovering or focusing a cell outlines it and opens its card under it (`opened` / `defaultOpened` / `onOpenedChange`, Angular `[(opened)]`; `fanoutTipPlace`), which describes the cell: its status, `label`, `detail` and `meta`. Escape closes it; leaving the grid closes it | `--open` · `__tip` · `__tip-title` · `__mark` · `__tip-label` · `__tip-text` · `__meta` |
| Legend | A count per status that has any (`fanoutCounts`), then Retry failed while tasks still run, Retry N failed once the rest are done (`onRetry` with the failed ids), or Open results when all are done (`onOpenResults`) | `__legend` · `__counts` · `__count` · `__swatch` · `__action` |
| — | `labels`, for other languages | |

## Delegate Board

A pattern from the Sort UI 2.0 **Patterns** page: hand work to your agents by dragging it onto them (**Delegate Board**, node `6358:4818`).

```tsx
<DelegateBoard
  tasks={[{ id: 'tickets', label: 'Reply to 12 tickets', icon: <RiMailLine />, minutes: 12 }]}
  agents={[{ id: 'writer', name: 'Writer', model: 'Sonnet 5.5', rate: '$0.03/min', icon: <RiClaudeFill />, busyUntil: '13:17', queue: [{ id: 'notes', label: 'Write release notes', running: true }] }]}
  queuedCost="$4.80"
  onAssign={(task, agent) => assign(task, agent)}
/>
```

```html
<section dsDelegateBoard [tasks]="tasks" [agents]="agents" queuedCost="$4.80" [(auto)]="auto" (assign)="assign($event.task, $event.agent)">
  <ng-template dsDelegateBoardIcon="claude"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The team icon, Delegate (the region is named by it), a hint (drag a task onto an agent, or with Auto on, new tasks go to whoever is free first) and the Auto switch (`auto` / `defaultAuto` / `onAutoChange`, Angular `[(auto)]`) | `ds-delegate-board` · `__header` · `__title` · `__hint` · `__auto` |
| Unassigned | The `tasks` no agent has, with their count: each a button with a grip, its tool icon and label, which can be dragged. Once all are handed out, Everything is handed out. A task no agent can take (`blocked`) is dashed, locked and says why | `__unassigned` · `__column-title` · `__heading` · `__count` · `__tasks` · `__task` · `__task-button` · `--blocked` · `__why` · `__empty` |
| Agents | What all queues cost (`queuedCost`), then each agent: its logo, name, model and rate, when it is free (`busyUntil`, or Free) and its `queue`, the running task first with a spinner | `__agents` · `__cost` · `__agent-list` · `__agent` · `__head` · `__tile` · `__who` · `__name` · `__meta` · `__until` · `__queue` · `__chip` · `--running` |
| Dragging onto Writer | While a task is over an agent, the agent is outlined, its old "busy until" struck through next to the new one (the task's `minutes` later, `delegateBusyUntil` in `@helloantek/ds-core`), and a ghost of the task ends its queue. A drop calls `onAssign(task, agent)` (Angular `(assign)` with `{ task, agent }`). With the keyboard, Enter picks a task up (the lifted card rides over the ghost), the arrow keys, Home and End choose an agent (`delegateKeyTarget`), Enter or Space hands it over and Escape puts it back; each step is announced. `defaultPicked` starts with a task picked up | `--over` · `__busy` · `__slot` · `--ghost` · `__lifted` · `--moving` |
| — | `labels`, for other languages; Angular icons are named `<ng-template dsDelegateBoardIcon>`s | |

## Collaboration Stream

A pattern from the Sort UI 2.0 **Patterns** page: what agents actually say to each other (**Collaboration Stream**, node `6362:4986`).

```tsx
<CollaborationStream
  agents={[{ id: 'coder', name: 'Coder', icon: <RiOpenaiFill /> }]}
  items={[{ id: 'q', from: 'coder', to: 'you', time: '14:11', text: 'Which one do I ship?', question: { answers: ['$12', '$15'] } }]}
  live
  onAnswer={(message, answer) => send(answer)}
  composer={<AIChatComposer placeholder="Message the agents, @ to name one" />}
/>
```

```html
<section dsCollaborationStream [agents]="agents" [items]="items" live [(filter)]="filter" [(answering)]="answering" (answer)="send($event.value)">
  <ng-template dsCollaborationStreamIcon="openai"><svg …></svg></ng-template>
  <div dsAIChatComposer dsCollaborationStreamComposer placeholder="Message the agents, @ to name one"></div>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Filters | Everyone, You and each of the `agents` (small Toggles in a group, one always on): a filter shows the messages from or to that participant and no events (`filter` / `defaultFilter` / `onFilterChange`, Angular `[(filter)]`; `streamShows` in `@helloantek/ds-core`), then Live (`live`) | `ds-collaboration-stream` · `__filters` · `__filter-group` · `__live` · `__dot` |
| Message | Each of the `items`: the sender's logo, name, who it is for (an agent's logo named for screen readers, "to you" or "to everyone"), Handoff (`handoff`) or Needs you (`question`) and the time; the `text`, or a spinner and Writing… (`writing`) | `__stream` · `__message` · `__tile` · `__content` · `__head` · `__from` · `__to` · `__to-icon` · `__time` · `__text` · `__writing` |
| Event | A line between the messages: "Orchestrator started Researcher and Writer" (`{ kind: 'event' }`) | `__event` · `__event-icon` |
| Files | Chips that open a preview (`files`, `onOpenFile`; Angular `(openFile)`) | `__files` · `__file` |
| A question for you | Tinted amber, with its answers (`onAnswer`, Angular `(answer)`) and Reply, which answers it in the composer: "Answering Coder:" quotes it and the composer writes to Coder (`answering` / `defaultAnswering` / `onAnsweringChange`, Angular `[(answering)]`); Stop answering ends it | `--question` · `__actions` · `__answering` · `__quote` · `__stop` |
| Message details open | Details opens the message's rows (`details`: model, tokens, cost, tools, how long it took; `openDetails` / `defaultOpenDetails` / `onOpenDetailsChange`, Angular `[(openDetails)]`); open, its toggle sits in the panel's corner | `__details` · `--open` · `__details-toggle` · `__rows` · `__row` |
| Composer | The `composer` (usually an AI Chat Composer; Angular content marked `dsCollaborationStreamComposer`), then who it writes to: the agent you answer, else the agent filtered to, else everyone (`streamTarget`) | `__composer` · `__target` |
| — | `labels`, for other languages; Angular icons are named `<ng-template dsCollaborationStreamIcon>`s | |

## Agent Cursors

A pattern from the Sort UI 2.0 **Patterns** page: agents that work in a document like multiplayer teammates (**Agent Cursors**, node `6365:5231`).

```tsx
<AgentCursors
  path={['Product', 'Launches']}
  agents={[{ id: 'writer', name: 'Writer', icon: <RiClaudeFill />, color: 'violet' }]}
  blocks={[{ kind: 'title', id: 'title', text: ['Pulse 2.0 launch ', { kind: 'suggestion', id: 'plan', agent: 'writer', remove: 'brief', add: 'plan', cost: '$0.02' }] }]}
  cursors={[{ agent: 'writer', x: 246, y: 24 }]}
  cost="$1.00"
  onAccept={accept}
  onReject={reject}
  onAcceptAll={acceptAll}
/>
```

```html
<section dsAgentCursors [path]="path" [agents]="agents" [blocks]="blocks" [cursors]="cursors" cost="$1.00" (accept)="accept($event)" (reject)="reject($event)" (acceptAll)="acceptAll()">
  <ng-template dsAgentCursorsIcon="claude"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Bar | The `path` (the last step is the document), the `agents` in it as overlapping logo tiles named for screen readers, what waits ("2 suggestions · 1 comment"; `docPending` in `@helloantek/ds-core`), what it cost (`cost`) and Accept all while there are suggestions (`onAcceptAll`, Angular `(acceptAll)`); `done`: "Agents left · all suggestions accepted", in green | `ds-agent-cursors` · `__bar` · `__path` · `__agents` · `__agent` · `__pending` · `__cost` · `__done` |
| Page | The `blocks`, top to bottom: a `title`, `paragraph`s, `heading`s, an `image` (`width` × `height` px) with text beside it, and `code` lines | `__page` · `__block` · `__title` · `__paragraph` · `__heading` · `__figure` · `__image` · `__code` · `__line` |
| Suggestion | In a block's text or a code line (`{ kind: 'suggestion' }`): struck words in red (`remove`) and new ones in green (`add`), named for screen readers ("removed brief added plan, suggested by Writer"); one still being typed letter by letter (`typing`) cannot be opened yet (`docSuggestions` in ds-core finds them in reading order) | `__suggestion` · `--typing` · `__suggestion-toggle` |
| Suggestion opened | The suggestion's card under it: who, what it cost, why (`reason`), Accept and Reject (`openSuggestion` / `defaultOpenSuggestion` / `onOpenSuggestionChange`, Angular `[(openSuggestion)]`; `onAccept`, `onReject`, Angular `(accept)`, `(reject)`); Escape closes it and focus goes back to the suggestion | `__popover` · `__who` · `__tile` · `__name` · `__muted` · `__reason` · `__actions` |
| Resizing | An image an agent resizes (`resizing`): its selection, four handles and the size, in the agent's colour | `__selection` · `__handle` · `--nw` · `--ne` · `--sw` · `--se` · `__size` · `__tone--<color>` |
| Cursors | Each agent's pointer and name tag in its `color` (a palette name), at `x`, `y` px on the page (`cursors`); decoration, hidden from screen readers | `__cursors` · `__cursor` · `__cursor-name` |
| Comment beside the page | A note next to its `block`, hanging past the card's edge (`comments`): who, Needs you (the block is outlined until you answer), the text, its `answers` and Reply (`onAnswer`, `onReply`; Angular `(answer)` with `{ comment, value }`, `(reply)`) | `__comment` · `__comment-text` · `__block--commented` |
| — | `labels`, for other languages; Angular logos are named `<ng-template dsAgentCursorsIcon>`s | |

## Agent Findings

A pattern from the Sort UI 2.0 **Patterns** page: a swarm of agents checking something at once, with what they found graded by severity (**Agent Findings**, node `6368:5354`).

```tsx
<AgentFindings
  agents={[{ id: 'auditor', name: 'Auditor', icon: <RiClaudeFill />, task: 'Checking access control on mint', checked: 11, checks: 24, critical: 1, warnings: 1 }]}
  findings={[{ id: 'mint', severity: 'warning', title: 'Owner can mint without a cap', agent: 'auditor', place: 'Token.sol:31', time: 'now', text: '…' }]}
  onOpen={openInEditor}
  onDismiss={dismiss}
/>
```

```html
<section dsAgentFindings [agents]="agents" [findings]="findings" [(openFinding)]="open" (open)="openInEditor($event)" (dismiss)="dismiss($event)">
  <ng-template dsAgentFindingsIcon="claude"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | "Verification", the checks done of all ("32 of 64 checks") and the critical issues and warnings, summed over the agents (`findingTotals` in `@helloantek/ds-core`); "No findings" in green when there are none | `ds-agent-findings` · `__header` · `__title` · `__checks` · `__totals` · `__critical` · `__warnings` · `__clean` |
| Agent | One row per agent (`agents`): its logo, name and what it checks now or how long it took (`task`), a progress pie in eighths (`findingProgressStep`) or a green check when all its checks ran, "11/24" (`checked` of `checks`) and its critical issues and warnings, grey at zero | `__agents` · `__agent` · `--done` · `__tile` · `__name` · `__agent-name` · `__task` · `__progress` · `__status` · `__count` · `__tally` · `--critical` · `--warning` · `--zero` · `__dot` |
| Finding | The `findings`, newest on top ("Latest findings"); once every agent is done, all of them, most severe first ("All findings"; `findingsOrder`). Each is a button: its severity (Critical, Warning, Note), title, when, the agent and the place | `__findings` · `__findings-title` · `__feed` · `__finding` · `__toggle` · `__top` · `__finding-title` · `__time` · `__where` · `__place` |
| Finding opened | One finding at a time opens to its `text` with Open in editor and Dismiss (`openFinding` / `defaultOpenFinding` / `onOpenFindingChange`, Angular `[(openFinding)]`; `onOpen`, `onDismiss`, Angular `(open)`, `(dismiss)`) | `--open` · `__detail` · `__text` · `__actions` |
| Clean | No findings once all checks ran: "No findings. All 64 checks passed." | `__empty` |
| — | `labels`, for other languages; Angular logos are named `<ng-template dsAgentFindingsIcon>`s | |

## Agent Tree

A pattern from the Sort UI 2.0 **Patterns** page: who started whom, an orchestrator and its sub-agents as a live tree with costs rolled up per branch (**Agent Tree**, node `6348:4518`).

```tsx
<AgentTree
  root={{ id: 'orchestrator', name: 'Orchestrator', model: 'Opus 5.5', icon: <RiClaudeFill />, task: 'Launch the new pricing page by Friday', status: 'running', cost: 1.08, time: '1m 38s', children: [/* … */] }}
  defaultFolded={['researcher']}
  onRetry={retry}
/>
```

```html
<section dsAgentTree [root]="run" [(folded)]="folded" (retry)="retry($event)">
  <ng-template dsAgentTreeIcon="claude"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | "Agents", how many agents in all, how many run, need you and failed (a failure caused by a sub-agent's failure is not counted twice), "All done" in green, and the total cost (`treeTotals` in `@helloantek/ds-core`) | `ds-agent-tree` · `__header` · `__title` · `__counts` · `__running` · `__needs-you` · `__failed` · `__done` · `__total` |
| Agent | A card per agent (`root`, `children`): logo, name, model, status (Spinner, green check, red cross, dashed amber ring, empty ring), task, the cost of its branch (its own `cost` and everything under it, `treeCost`) and its `time` | `__agent` · `--root` · `--failed` · `__head` · `__tile` · `__who` · `__name` · `__model` · `__mark` · `--done` · `--failed` · `--needs-you` · `--idle` · `__spinner` · `__task` · `__footer` · `__cost` · `__time` |
| Branch | The orchestrator's sub-agents hang in a row from a bus under it; deeper ones stack beside a rail. The connectors are measured from the cards (`measureTreeLinks`, drawn with `busPaths`) | `__body` · `__links` · `__children` · `__branch` · `__subs` · `__rail` · `__sublist` |
| Branch folded | The count and chevron in a card's footer fold and open its branch; a folded branch shows one line with how many agents it hides and what they cost (`treeBelow`), which opens it again (`folded` / `defaultFolded` / `onFoldedChange`, Angular `[(folded)]`) | `__toggle` · `__more` |
| A sub-agent failed | A failure opens every branch above it, when the tree shows and whenever an agent fails later (`treeAncestors`); the agent whose failure no sub-agent caused offers Retry (`onRetry`, Angular `(retry)`) | `__actions` |
| — | `labels`, for other languages (the money format too); Angular logos are named `<ng-template dsAgentTreeIcon>`s | |

## Agent Graph

A pattern from the Sort UI 2.0 **Patterns** page: agents and the tools they call as a living network, routed like a circuit (**Agent Graph**, node `6501:7853`).

```tsx
<AgentGraph
  nodes={[
    { id: 'orchestrator', kind: 'agent', lead: true, name: 'Orchestrator', model: 'Opus 5.5', icon: <RiClaudeFill />, x: 325, y: 240, status: 'running' },
    { id: 'github', kind: 'tool', name: 'GitHub', icon: <RiGithubFill />, x: 230, y: 420 },
  ]}
  links={[{ from: 'orchestrator', to: 'coder', activity: 'answer' }, { from: 'coder', to: 'github', alert: 'failed' }]}
  callsPerMinute={34}
  cost={0.29}
/>
```

```html
<section dsAgentGraph [nodes]="nodes" [links]="links" [callsPerMinute]="34" [cost]="0.29" [(selected)]="agent">
  <ng-template dsAgentGraphIcon="github"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | "Agent graph", agents, tools, calls per minute (`callsPerMinute`) and cost (`cost`); when an agent needs you or a call failed, those replace tools and calls; with no calls, tools are left out (`graphTotals` in `@helloantek/ds-core`) | `ds-agent-graph` · `__header` · `__title` · `__counts` · `__needs-you` · `__failed` · `__total` |
| Node | A person, agent or tool (`nodes`, `kind`) placed by its tile's centre (`x`, `y`) in a `width` × `height` graph (640 × 470 by default; a narrow card scrolls it). Tiles are 30 px (people, tools), 38 px (agents) and 44 px (`lead`); an agent's name and model sit under it. Agents are buttons | `__body` · `__scroll` · `__graph` · `__nodes` · `__item` · `__node` · `--person` · `--agent` · `--tool` · `--lead` · `__tile` · `__name` · `__model` |
| Status | `status`: running (a soft pulse around the tile), done (green check), needs you (a dashed amber ring), failed (a red ring; a red cross on an agent) | `--running` · `--done` · `--needs-you` · `--failed` · `__mark` |
| Link | `links` route themselves like a circuit with rounded corners: straight when nodes line up, else across, along and across (`route: 'corner'`: across, then into the node). Links that share a side of a node leave it side by side (`graphRoutes`). `alert` turns a link amber (needs you) or red (failed); a call (`activity: 'call'`) runs from `from` to `to` as a short blue stroke and its answer (`'answer'`) comes back green (`pulseDash`); screen readers get the links as a list | `__links` · `__link` · `--needs-you` · `--failed` · `__pulse` · `--call` · `--answer` · `__sr` |
| Agent selected | Clicking an agent with a `detail` opens a card beside it (`graphDetailPlace`): name, model, its calls per tool and its cost in the last minute (`selected` / `defaultSelected` / `onSelectedChange`, Angular `[(selected)]`). Arrow keys move between agents (`graphKeyTarget`), Escape closes the card | `__detail` · `__detail-head` · `__detail-name` · `__row` · `__row-name` · `__cost` |
| Legend | Call, Answer, Needs you and Failed, with the same strokes as the links | `__legend` · `__swatch` · `--call` · `--answer` · `--needs-you` · `--failed` |
| — | `labels`, for other languages; Angular icons are named `<ng-template dsAgentGraphIcon>`s | |

## Conflict Radar

A pattern from the Sort UI 2.0 **Patterns** page: agents working on their own branches at once, and where they get in each other's way (**Conflict Radar**, node `6366:5290`).

```tsx
<ConflictRadar
  agents={[{ id: 'checkout', name: 'Checkout', icon: <RiClaudeFill /> }, { id: 'stripe', name: 'Stripe v2', icon: <RiOpenaiFill /> }]}
  files={[{ id: 'payment', path: 'src/checkout/payment.ts', changes: ['checkout', 'stripe'], conflict: true, lines: '40–80', ways: { checkout: '…', stripe: '…' } }]}
  onPick={(file, agent) => apply(file, agent) /* then set the file's kept */}
  onMerge={merge}
/>
```

```html
<section dsConflictRadar [agents]="agents" [files]="files" (pick)="apply($event)" (merge)="merge()">
  <ng-template dsConflictRadarIcon="claude"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | "Parallel work", how many branches (`agents`), a badge (conflicts to settle in amber, "All settled" or "No conflicts" in green; `conflictTotals` in `@helloantek/ds-core`) and Merge, disabled until every conflict is settled (`onMerge`, Angular `(merge)`) | `ds-conflict-radar` · `__header` · `__title` · `__branches` |
| Table | A table: the legend and a column per agent, then a row per file (`files`): its folder muted, its name, and per agent a mark (`conflictRow`): violet where it changed the file, amber where agents changed the same lines (`conflict`), joined by an amber line, green for the way that was kept (`kept`), a dot where it left the file alone | `__table` · `__legend` · `__key` · `__agent` · `__tile` · `__row` · `--conflict` · `--open` · `__file` · `__path` · `__dot` · `__dir` · `__name` · `__cell` · `__mark` · `--changed` · `--conflict` · `--kept` · `__none` · `__line` |
| Pick a way | The conflict opened (`open` / `defaultOpen` / `onOpenChange`, Angular `[(open)]`; a conflict row's file is its button), else the first one still to settle (`openConflictFile`): which lines, and each agent's way in one sentence (`ways`). Picking one marks it (`picked`, Angular `[(picked)]`) and calls `onPick` (Angular `(pick)`); the app applies it and sets the file's `kept`, and the panel moves to the next conflict | `__pick` · `__pick-title` · `__ways` · `__way` · `__way-head` · `__way-text` · `__check` |
| All settled, No conflicts | Once nothing is left to settle, a line says so | `__footer` |
| — | `labels`, for other languages; Angular logos are named `<ng-template dsConflictRadarIcon>`s | |

## Tool Access Map

A pattern from the Sort UI 2.0 **Patterns** page: one agent in the middle with every tool it can reach around it (**Tool Access Map**, node `6371:5521`).

```tsx
<ToolAccessMap
  agents={[{ id: 'coder', name: 'Coder', model: 'GPT-6 Sol', icon: <RiOpenaiFill />, task: 'Build the pricing page and wire up checkout', status: 'running', tools: [
    { id: 'github', name: 'GitHub', icon: <RiGithubFill />, access: 'granted', calls: 3, lastCall: '5.2s', state: 'calling', log: [/* … */] },
    { id: 'notion', name: 'Notion', icon: <RiNotionFill />, access: 'denied' },
  ] }]}
  onReplay={(agent, tool, call) => replay(agent, tool, call)}
/>
```

```html
<section dsToolAccessMap [agents]="agents" [(agent)]="agent" (replay)="replay($event)">
  <ng-template dsToolAccessMapIcon="github"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | "Tool access", the tools the agent can reach of all its tools, its calls, and how many tools are being called now or failed (`toolAccessTotals` in `@helloantek/ds-core`) | `ds-tool-access-map` · `__header` · `__title` · `__counts` · `__calling` · `__failed` |
| Agents | A Toggle Group (sm) to switch agents (`agent` / `defaultAgent` / `onAgentChange`, Angular `[(agent)]`) | `__agents` |
| Agent | The agent in the middle: logo, name, model, status (Spinner, check, cross, empty ring) and task | `__agent` · `__agent-head` · `__tile` · `__who` · `__agent-name` · `__status` · `--done` · `--failed` · `--idle` · `__task` |
| Tool | Tools it was given (`access: 'granted'`) on the left, with their call count and last call; tools it may use (`'available'`) and has no access to (`'denied'`, muted and dashed, with a lock) on the right (`toolAccessSides`). `state: 'calling'` pulses and shows a Spinner, `'failed'` turns the card red with its `error` | `__map` · `__used` · `__unused` · `__tool` · `--calling` · `--failed` · `--denied` · `__toggle` · `__static` · `__head` · `__name` · `__count` · `__note` |
| Links | A bus joins each side to the agent (`measureToolAccessLinks`, drawn with `busPaths`): darker on the left, light on the right, dashed to denied tools; a blue stub and dot from the tool being called, a red one from a failed tool | `__links` · `__live` · `__broken` · `__dashed` |
| Tool opened | A tool with a `log` opens to its calls (green check or red cross, the call as code, how long it took) and Replay last call (`openTool` / `defaultOpenTool` / `onOpenToolChange`, Angular `[(openTool)]`; `onReplay`, Angular `(replay)` with `{ agent, tool, call }`); its card widens to 172 px | `--open` · `__detail` · `__calls` · `__call` · `__mark` · `__replay` |
| — | `labels`, for other languages; Angular icons are named `<ng-template dsToolAccessMapIcon>`s | |

## Trace Waterfall

A pattern from the Sort UI 2.0 **Patterns** page: where the time and money of an agent run go, call by call (**Trace Waterfall**, node `6387:5645`).

```tsx
<TraceWaterfall
  task="Launch the new pricing page by Friday"
  root={{ id: 'orchestrator', name: 'Orchestrator', kind: 'agent', detail: 'Opus 5.5', icon: <RiClaudeFill />, start: 0, status: 'running', children: [
    { id: 'plan', name: 'Plan the launch', kind: 'llm', detail: 'Opus 5.5', start: 1, duration: 6.9, cost: 0.12, tokens: 8200 },
    /* … */
  ] }}
  now={62}
  defaultFolded={['researcher']}
/>
```

```html
<section dsTraceWaterfall [task]="task" [root]="run" [now]="62" [(folded)]="folded" [(selected)]="open">
  <ng-template dsTraceWaterfallIcon="claude"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | "Trace", the run's task and a badge: Live (blue) while a span runs, Done (green), Failed (red) | `ds-trace-waterfall` · `--live` · `--done` · `--failed` · `__header` · `__title` · `__task` · `__state` |
| Stats | Duration (`now` while it runs), cost, tokens, LLM calls, tool calls and errors (red when there are some), added up from the spans (`traceTotals` in `@helloantek/ds-core`) | `__stats` · `__stat` · `__errors` |
| Waterfall | A name column and a timeline with round ticks (`timeAxis`). Every span (`root`, `children`; `kind` agent, llm or tool) is a row, indented under the agent that made it, with its logo, name and model or tool. LLM calls are violet bars, tool calls grey, agents a thin grey bar to their last span (`traceEnd`); time and cost follow the bar. A live run shows now as a blue line, a running call is dashed blue with a Spinner | `__waterfall` · `__grid` · `__gridline` · `__now` · `__axis` · `__span-head` · `__ticks` · `__tick` · `__rows` · `__row` · `__label` · `__tile` · `__name` · `--agent` · `--llm` · `--tool` · `__text` · `__detail-text` · `__lane` · `__bar` · `--running` · `--failed` · `__figures` · `__figure` · `__spinner` |
| Failed call, Slowest | A failed call is red with its time and a warning icon; once the run is done the slowest finished call gets a Slowest badge (`traceSlowest`) | `__error` · `--failed` · `__slowest` |
| Branch folded | An agent folds into one row: its spans as segments (violet calls, grey tools) and a +N badge, with its time and the cost of everything under it (`folded` / `defaultFolded` / `onFoldedChange`, Angular `[(folded)]`) | `__toggle` · `__segment` · `--llm` · `--tool` · `--agent` · `__count` |
| Failed call opened | Clicking a span (or Enter on its name) opens its details over the timeline: kind and model or tool, status, duration, start, cost, tokens, the error and the input (`selected` / `defaultSelected` / `onSelectedChange`, Angular `[(selected)]`). ↑ ↓ Home End move between spans, → ← open and fold an agent, Escape closes the details and gives focus back | `--selected` · `__detail` · `__detail-head` · `__detail-tile` · `__detail-who` · `__detail-name` · `__detail-kind` · `__close` · `__numbers` · `__failure` · `__input` |
| — | `scale` (seconds the timeline spans), `labels` for other languages (the money format too); Angular logos are named `<ng-template dsTraceWaterfallIcon>`s | |

## Cost Waterfall

A pattern from the Sort UI 2.0 **Patterns** page: where the money and tokens of an agent run go, step by step up to the total (**Cost Waterfall**, node `6389:5776`).

```tsx
<CostWaterfall
  task="Report on LLM API prices"
  steps={[
    { id: 'plan', name: 'Plan the report', detail: 'Opus 5.5', icon: <RiClaudeFill />, cost: 0.04, tokensIn: 4100, tokensOut: 960, duration: 3 },
    { id: 'write', name: 'Write the report', detail: 'Opus 5.5', cost: 0.25, tokensIn: 21800, tokensOut: 5560, duration: 7.5, prompt: '…', response: '…' },
    /* … */
  ]}
  defaultFolded={['researcher']}
/>
```

```html
<section dsCostWaterfall [task]="task" [steps]="steps" [(view)]="view" [(folded)]="folded" [(opened)]="opened">
  <ng-template dsCostWaterfallIcon="claude"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | "Run cost", the task, a Toggle Group for Cost and Tokens (`view` / `defaultView` / `onViewChange`, Angular `[(view)]`) and a badge: Running while a step runs or waits, Done, Failed | `ds-cost-waterfall` · `--cost` · `--tokens` · `--running` · `__header` · `__title` · `__task` · `__views` |
| Stats | Total cost, total tokens (in · out) and the step that weighs most; in Tokens the order turns; while running, "so far" (`costTotals`, `costTop` in `@helloantek/ds-core`) | `__stats` · `__stat` · `__value` · `__sub` |
| Table | Step, the waterfall (an axis in dollars or tokens, `amountAxis`), In, Out, Cost and Time. Each step's bar starts where the one before it ended, a sub-step where its parent starts (`costRows`); an agent's row adds up its steps (`costSum`). Top-level bars are violet, sub-steps thin grey, a failed step red, a running one dashed; a waiting step says so. Missing figures are a dash | `__table` · `__grid` · `__gridline` · `__columns` · `__step-head` · `__ticks` · `__tick` · `__number` · `__cost` · `--failed` · `__none` · `__rows` · `__step` · `--group` · `--running` · `--waiting` · `--failed` · `__row` · `__label` · `__toggle` · `__tile` · `__name` · `__text` · `__detail` · `__lane` · `__bar` · `--sub` · `__waiting` |
| Top, folded | The heaviest step is tinted and marked Top; an agent folds its steps into one row with a +N badge (`folded` / `defaultFolded` / `onFoldedChange`, Angular `[(folded)]`) | `--top` · `__top` · `__count` |
| Top step opened | A step with a `prompt` and `response` opens to them side by side (`opened` / `defaultOpened` / `onOpenedChange`, Angular `[(opened)]`) | `--open` · `__panel` · `__message` · `__message-label` |
| — | `scale` (where each axis ends: pass the estimate while the run goes on so bars keep their place), `labels` for other languages; Angular logos are named `<ng-template dsCostWaterfallIcon>`s | |

## Context Map

A pattern from the Sort UI 2.0 **Patterns** page: what fills an agent's context window, as a map of tiles sized by tokens (**Context Map**, node `6391:5931`).

```tsx
<ContextMap
  agents={[{ id: 'fixer', name: 'Checkout fixer', icon: <RiClaudeFill /> }]}
  parts={[
    { id: 'receipt', name: 'receipt.tsx', kind: 'file', tokens: 23800, note: 'read 3×', details: [{ label: 'Read', value: '3 times, last at 14:02' }] },
    { id: 'chat', name: 'Chat', kind: 'chat', tokens: 36500, note: '14 turns', group: 'context' },
    /* … */
  ]}
  window={200000}
  onCompact={compact}
/>
```

```html
<section dsContextMap [agents]="agents" [(agent)]="agent" [parts]="parts" [window]="200000" (compact)="compact()">
  <ng-template dsContextMapIcon="claude"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | "Context", a Select (sm) to switch agents (`agents`, `agent` / `defaultAgent` / `onAgentChange`, Angular `[(agent)]`), the window size, tokens used of it and the share in a badge: green, amber from 80%, red from `compactAt` (`contextLevel` in `@helloantek/ds-core`) | `ds-context-map` · `--ok` · `--warn` · `--full` · `__header` · `__title` · `__agent` · `__used` · `__count` |
| Map | A tile per part (`parts`), sized by its tokens: parts sit in columns by `group` (by default their kind) as wide as their share, laid out inside as a squarified treemap; the free space is the last, dashed column, at least 44 px wide (`contextLayout`, `squarify`). Kinds colour the tiles: instructions grey, tool definitions pink, files blue, chat violet, tool results teal. A tile shows its name and, where it fits, its tokens and `note` | `__body` · `__area` · `__map` · `__tile` · `--instructions` · `--tools` · `--file` · `--chat` · `--result` · `--free` · `--small` · `__part` · `__name` · `__value` · `__hidden` |
| Tile hovered | Hovering or focusing a tile shows what it is: its kind's icon, name, tokens and share of the window, and its `details` (`hovered` / `defaultHovered` / `onHoveredChange`, Angular `[(hovered)]`); Escape hides it | `--hovered` · `__tooltip` · `__tip-head` · `__tip-name` · `__tip-rows` |
| Near the limit, Compacted | From `compactAt` an amber note warns and offers Compact now (`onCompact`, Angular `(compact)`); after a compaction (`compacted`) a green note says what was squeezed and offers Show before (`onShowBefore`, Angular `(showBefore)`) | `__banner` · `--full` · `--compacted` |
| Legend | The five kinds, and "Compacts at 95%" while there is room | `__legend` · `__key` · `__swatch` · `__threshold` |
| — | `labels`, for other languages; Angular agent logos are named `<ng-template dsContextMapIcon>`s | |

## Fallback Chain

A pattern from the Sort UI 2.0 **Patterns** page: one request finding a model that answers (**Fallback Chain**, node `6393:5988`).

```tsx
<FallbackChain
  title="Summarize support ticket"
  route="openrouter/auto"
  models={[
    { id: 'claude', name: 'Claude Opus 5.5', provider: 'AWS Bedrock', icon: <RiClaudeFill />, status: 'failed', time: 1.6, cost: 0, error: 'Rate limited · 429' },
    { id: 'gemini', name: 'Gemini 3.8 Pro', provider: 'Google Vertex', icon: <RiGeminiFill />, status: 'answered', time: 1.9, cost: 0.0021 },
    /* … */
  ]}
  responseTokens={412}
  onRetry={retry}
/>
```

```html
<section dsFallbackChain [title]="title" route="openrouter/auto" [models]="models" [responseTokens]="412" (retry)="retry()">
  <ng-template dsFallbackChainIcon="claude"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The request's `title`, the outcome (a Spinner and "Trying model 3 of 4", a green check and Answered, a red cross and Failed), the time and cost of all tries (`fallbackOutcome` in `@helloantek/ds-core`) | `ds-fallback-chain` · `--trying` · `--answered` · `--failed` · `--waiting` · `__header` · `__title` · `__outcome` · `__mark` · `--answered` · `--failed` · `__time` · `__cost` |
| Flow | The request (`route`), the models in fallback order and the response, joined by curves measured from the nodes (`curvePath`): a failed branch red and dashed, the one being tried blue, the answering one green to the response, the rest grey and dashed | `__body` · `__flow` · `__links` · `__link` · `--idle` · `--failed` · `--trying` · `--answered` · `__dot` · `__request` · `__response` · `__tile` · `__text` · `__name` · `__route` · `__note` |
| Model | Logo with its place in the order, name, provider, status (the failure's `error`, Trying…, Answered, Next if needed, Not needed once another answered), time and cost, and 24 marks of how much of its `timeout` it used (`fallbackMarks`) | `__models` · `__model` · `--waiting` · `--trying` · `--failed` · `--answered` · `--skipped` · `__logo` · `__order` · `__status` · `__reason` · `__numbers` · `__seconds` · `__bar` · `__fill` |
| No model answered | The response says how many failed, and a red note across the bottom offers Retry (`onRetry`, Angular `(retry)`) | `__footer` |
| — | `labels`, for other languages; Angular logos are named `<ng-template dsFallbackChainIcon>`s | |

## Judge Bracket

A pattern from the Sort UI 2.0 **Patterns** page: a judge model picking the best of several answers in knock-out matches (**Judge Bracket**, node `6395:6030`).

```tsx
<JudgeBracket
  task="Fix: customers charged twice on retry"
  judge="Opus 5.5"
  answers={[
    { id: 'idempotency', name: 'Idempotency key', icon: <RiClaudeFill />, model: 'Opus 5.5', added: 31, removed: 6, passed: 42, total: 42, summary: '…' },
    /* … eight in bracket order */
  ]}
  matches={[
    { status: 'done', winner: 'idempotency', scores: [9.1, 6.2], why: '…' },
    /* … round by round; the final last */
    { status: 'tie', scores: [9.0, 8.9] },
  ]}
  onPick={(match, answer) => decide(match, answer)}
  onUse={use}
/>
```

```html
<section dsJudgeBracket task="Fix: …" judge="Opus 5.5" [answers]="answers" [matches]="matches" [(open)]="open" (pick)="decide($event)" (use)="use($event)">
  <ng-template dsJudgeBracketIcon="claude"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Judge, the `task`, Judging / Needs you / Done and how far it got ("Semifinal · 5 of 7": matches scored, `bracketJudged` in `@helloantek/ds-core`) | `ds-judge-bracket` · `--judging` · `--tie` · `--done` · `__header` · `__title` · `__task` · `__state` · `__progress` |
| Bracket | The rounds side by side (`bracketRoundNames`), every slot placed by `bracketLayout`; who stands in each comes from the matches (`bracketSlots`). A winner's way is a solid elbow, a loser's and an undecided match's dashed (`bracketLinks`); a slot being judged shows a Spinner; the winner's way turns green once the final is done | `__bracket` · `__board` · `__links` · `__link` · `--won` · `--open` · `--champion` · `__round` · `__heading` · `__entry` · `--advanced` · `--out` · `--tie` · `--champion` · `--open` · `--empty` · `--winner` · `__icon` · `__name` · `__score` · `__winner` · `__winner-label` · `__mark` |
| Match | The open match (`open`, the one being judged by default; click an answer to open its match): both answers with their scores, model, lines and tests, summary and code, the verdict, why; a match the judge can't call offers Pick (`onPick`) | `__match` · `__match-head` · `__match-title` · `__verdict` · `--tie` · `__answers` · `__answer` · `--winner` · `__answer-head` · `__answer-name` · `__answer-score` · `__meta` · `__summary` · `__code` · `__why` |
| Winner | Who won, its final score and whom it beat, and Use this fix (`onUse`) | `__result` · `__result-text` |
| — | `labels`, for other languages; Angular logos are named `<ng-template dsJudgeBracketIcon>`s | |

## Root Cause Tree

A pattern from the Sort UI 2.0 **Patterns** page: an agent working out why something failed (**Root Cause Tree**, node `6397:6135`).

```tsx
<RootCauseTree
  failure={{
    id: 'failure', title: 'Checkout tests failing', icon: <RiTerminalBoxLine />, files: ['checkout.test.ts'], status: 'failed', note: 'Failed · 4 of 12', gate: 'or',
    children: [
      { id: 'coupon', title: 'Coupon ignored', files: ['coupon.ts', 'cart.ts'], status: 'checking', gate: 'and', evidence: [/* … */], children: [/* … */] },
      { id: 'stripe', title: 'Stripe errors', files: ['stripe.log'], status: 'ruled-out', time: '2:57' },
    ],
  }}
  needs={{ title: 'Every hypothesis is ruled out', evidence: [/* … */], actions: ['Give access to CI logs', 'Add a hypothesis'] }}
  onAction={(node, action) => act(node, action)}
/>
```

```html
<section dsRootCauseTree [failure]="failure" [needs]="needs" [(open)]="open" (action)="act($event)">
  <ng-template dsRootCauseTreeIcon="terminal"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Root cause, Investigating / Found / Needs you and the hypotheses ruled out (`causeState`, `causeTotals` in `@helloantek/ds-core`) | `ds-root-cause-tree` · `--investigating` · `--found` · `--stuck` · `__header` · `__title` · `__state` · `__totals` |
| Tree | The failure on top and the hypotheses in columns (`causeLayout`), each parent's children on a dashed bus with its AND / OR `gate`; the way to the hypotheses in play is lit, blue while checking and red once found | `__tree` · `__board` · `__links` · `__link` · `__lit` · `__gate` |
| Node | Icon and title, the first of its `files` (+ the rest counted), and its status: Failed (`note`), Checking, Confirmed, Root cause, Ruled out with its `time`, Not checked yet (faded) | `__node` · `--failed` · `--checking` · `--confirmed` · `--cause` · `--ruled-out` · `--untested` · `--open` · `__node-title` · `__icon` · `__name` · `__files` · `__file` · `__more` · `__status` · `__time` |
| Evidence | The open node (`open`; by default the cause, else the first one being checked): its `evidence` (done, checking, not the cause) and `actions` (`onAction`); when all are ruled out, what the agent `needs` | `__focus` · `--cause` · `--stuck` · `__focus-head` · `__focus-title` · `__focus-status` · `__evidence` · `__fact` · `__mark` · `--done` · `--skip` · `--need` · `__actions` |
| — | `labels`, for other languages; Angular icons are named `<ng-template dsRootCauseTreeIcon>`s | |

## Decision Tree

A pattern from the Sort UI 2.0 **Patterns** page: an agent asking a person to decide (**Decision Tree**, node `6399:6355`).

```tsx
<DecisionTree
  question={{ risk: 'Medium risk', agent: 'Sales agent', model: 'GPT-6 Sol', icon: <RiOpenaiFill />, ask: 'Acme wants 25% off …', context: 'Renewal in 9 days · …' }}
  options={[
    { id: 'offer', title: 'Offer 15% instead', icon: <RiMailLine />, pick: true, then: 'Tie it to a longer contract?', outcomes: [{ id: 'two-years', title: 'Only with 2 years', detail: '$71.4k a year until 2028', pick: true, result: '…' }] },
    { id: 'accept', title: 'Accept 25%', outcomes: [{ id: 'sign-off', title: 'Sign off on 25%', detail: '$63k a year, needs finance', risk: '…', escalate: 'Ask finance' }] },
  ]}
  waiting={2}
  index={1}
  count={2}
  onSend={send}
  onEscalate={escalate}
  onNext={next}
/>
```

```html
<section dsDecisionTree [question]="question" [options]="options" [waiting]="2" [index]="1" [count]="2" [(choice)]="choice" (send)="send($event)" (escalate)="escalate($event)" (next)="next()">
  <ng-template dsDecisionTreeIcon="mail"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Decisions, how many are `waiting`, which one this is (`index` of `count`) and the arrow to the next (`onNext`) | `ds-decision-tree` · `--chosen` · `--risky` · `--writing` · `__header` · `__title` · `__waiting` · `__count` |
| Question | The agent and its model, the `risk`, the `ask` and its `context` | `__body` · `__tree` · `__question` · `__risk` · `__agent` · `__tile` · `__agent-name` · `__ask` · `__context` |
| Options | Numbered, with icon, title and Agent's pick; a follow-up chip (`then`) and the `outcomes` (amber when `risk`); "Other…" last. Links on buses measured from the nodes (`measureDecisionLinks`): the agent's pick lit violet, the person's `choice` blue with everything else faded | `__links` · `__link` · `__lit` · `--pick` · `--chosen` · `__branches` · `__branch` · `__option` · `--other` · `--pick` · `--chosen` · `--faded` · `__number` · `__option-text` · `__option-top` · `__pick` · `__outcomes` · `__then` · `__list` · `__outcome` · `--risk` · `__outcome-title` · `__detail` · `__own` |
| Footer | Waiting: Write my own, Go with the agent's pick; chosen: the outcome's `result`, Undo, Next decision; risky: the `risk`, Pick another and `escalate` (`onEscalate`); writing: Cancel, Send to agent (`onSend`) | `__footer` · `--chosen` · `--risky` |
| — | `labels`, for other languages; Angular icons are named `<ng-template dsDecisionTreeIcon>`s | |

## Agent Ledger

A pattern from the Sort UI 2.0 **Patterns** page: everything an agent changed in your systems (**Agent Ledger**, node `6400:6355`).

```tsx
<AgentLedger
  agent={<><RiRocketLine /> Launch agent</>}
  changes={[
    { id: 'email', action: 'Sent email', target: '3,812 customers', icon: <RiMailLine />, time: 'now', source: 'Mailchimp', final: true },
    { id: 'price', action: 'Changed price', target: 'Pro plan', before: '$29', after: '$34', time: '4m ago', source: 'Stripe', also: ['deals'], cannot: ['email'] },
  ]}
  onUndo={(id) => undo(id)}
  onRedo={(id) => redo(id)}
/>
```

```html
<section dsAgentLedger agent="Launch agent" [changes]="changes" [(confirming)]="confirming" (undo)="undo($event)" (redo)="redo($event)">
  <ng-template dsAgentLedgerIcon="mail"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The `agent`, how many `changes` and how many are undone (`ledgerTotals` in `@helloantek/ds-core`) | `ds-agent-ledger` · `__header` · `__title` · `__agent` · `__count` · `__undone` |
| Change | Newest on top: icon tile, `action` and `target`, its `detail` or `before` → `after`, `time` and `source`; Undo on hover or focus (`ledgerUndoable`), Redo once `undone`; a `final` one (an email sent) has none | `__changes` · `__change` · `--undone` · `--confirming` · `--also` · `--cannot` · `__tile` · `__text` · `__top` · `__target` · `__detail` · `__before` · `__meta` · `__undo` · `__flag` |
| Confirm | Undoing a change with knock-on effects (`also`) or ones it cannot reach (`cannot`) asks first (`confirming`, `ledgerUndo`): what else goes back and what stays, with Undo all | `__confirm` · `__line` · `--also` · `--cannot` · `__confirm-actions` · `__action` |
| Notice | What the undo left behind (`notice`, `onNoticeAction`); nothing yet says so | `__notice` · `__empty` |
| — | `labels`, for other languages; Angular icons are named `<ng-template dsAgentLedgerIcon>`s | |

## Agent Recap

A pattern from the Sort UI 2.0 **Patterns** page: what the agents did while you were away (**Agent Recap**, node `6402:6436`).

```tsx
<AgentRecap
  since="6:40 PM"
  span={810}
  axis={['6:40 PM', '12:00 AM', '8:10 AM']}
  items={[
    { id: 'refund', title: 'Refund $240 to Acme Corp', icon: <RiSlackFill />, detail: 'Over the $200 auto-approve limit', time: '2:14 AM', at: 454, size: 0.63, status: 'needs', summary: '…', actions: ['Review', 'Approve'] },
    { id: 'tickets', title: 'Answered 38 tickets', icon: <RiSlackFill />, time: '7:05 PM', at: 25, size: 0.93, status: 'done', actions: ['Undo'] },
  ]}
  onAction={(item, action) => act(item, action)}
/>
```

```html
<section dsAgentRecap since="6:40 PM" [span]="810" [axis]="axis" [items]="items" [(peak)]="peak" (action)="act($event)">
  <ng-template dsAgentRecapIcon="slack"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Since when and for how long (`since`, `span`, `formatRecapSpan`), and how many need you, failed and are done (`recapCounts`) | `ds-agent-recap` · `__header` · `__heading` · `__title` · `__since` · `__span` · `__counts` · `__count` · `--needs` · `--failed` · `--none` |
| Activity | The night as a curve with a peak per item at its minute (`at`) and `size` (`recapCurve`), its dot coloured by how it ended; pointing at one shows its `summary` (`peak`) | `__activity` · `__chart` · `__grid` · `__area` · `__line` · `__dot` · `--needs` · `--failed` · `__peak` · `__peak-head` · `__axis` |
| Board | Needs you, Failed and Done, each card with its icon, `detail`, `time` and `actions` (`onAction`); at most `limit` done cards; what a person did shows as `acted`. A `quiet` night says so instead | `__body` · `--quiet` · `__board` · `__column` · `--failed` · `__column-head` · `__total` · `__items` · `__item` · `--acted` · `__item-head` · `__mark` · `__detail` · `__meta` · `__time` · `__actions` · `__acted` · `__quiet` |
| — | `labels`, for other languages; Angular icons are named `<ng-template dsAgentRecapIcon>`s | |

## Away Summary

A pattern from the Sort UI 2.0 **Patterns** page: the "While you were away" card in a chat thread (**Away Summary**, node `6402:7109`).

```tsx
<AwaySummary
  away="2h 14m"
  items={[
    { id: 'drop', title: 'Drop the old sessions table', detail: '2.3 GB, last read 41 days ago', status: 'needs', action: 'Approve' },
    { id: 'deploy', title: 'Deploy to staging', detail: 'Health check timed out', status: 'failed', action: 'Retry' },
    { id: 'tests', title: 'Fixed 3 flaky tests', status: 'done' },
  ]}
  moreText="Tests, docs and a cleanup"
  onAction={(item, action) => act(item, action)}
/>
```

```html
<section dsAwaySummary away="2h 14m" [items]="items" moreText="Tests, docs and a cleanup" [(folded)]="folded" (action)="act($event)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | How long you were `away` and how many `updates`, and Got it | `ds-away-summary` · `__header` · `__heading` · `__title` · `__sub` |
| Sections | Needs you, Failed and Done, one short row each with its one `action` (`onAction`); done rows past `doneLimit` fold behind a count with `moreText` and Show; a row acted on turns green with Undo (`acted`) | `__body` · `__section` · `__section-title` · `__rows` · `__row` · `--done` · `--failed` · `--acted` · `--more` · `__mark` · `--needs` · `--failed` · `--done` · `--more` · `__text` · `__detail` |
| Divider | Got it folds the card into a one-line divider in the thread, which opens it again (`folded`) | `--folded` · `__divider` · `__rule` · `__label` |
| — | `labels`, for other languages | |

## Scheduled Runs

A pattern from the Sort UI 2.0 **Patterns** page: agent tasks sorted into a week of usage-limited sessions (**Scheduled Runs**, node `6407:6989`).

```tsx
<ScheduledRuns
  days={['Tue 27', 'Wed 28', 'Thu 29']}
  times={['07:00', '12:00', '17:00']}
  sessions={[{ id: 'tue-7', day: 0, time: 0, past: true }, { id: 'wed-12', day: 1, time: 1 } /* … */]}
  tasks={[{ id: 'flaky', title: 'Fix the flaky checkout suite', icon: <RiGithubFill />, what: 'Claude Code · 12 tests fail 1 in 20', stats: [{ icon: <RiCheckLine />, count: 12, label: '12 tests' }], share: 35 }]}
  now="tue-12"
  onMove={(task, session) => move(task, session)}
/>
```

```html
<section dsScheduledRuns [days]="days" [times]="times" [sessions]="sessions" [tasks]="tasks" now="tue-12" [(mode)]="mode" [(moving)]="moving" (move)="move($event)">
  <ng-template dsScheduledRunsIcon="github"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The week, the `agents` taking part, how many tasks (a split one counts once) and Auto / Manual (`mode`; Auto places with `autoPlace` in `@helloantek/ds-core`) | `ds-scheduled-runs` · `__header` · `__title` · `__sub` · `__agents` · `__count` |
| Banner | What Auto did, or a session over its limit (`notice`, `onNoticeAction`) | `__notice` · `--success` · `--danger` |
| To schedule | The tasks waiting, each a button to pick up or drag (`moving`); none left says so | `__body` · `__queue` · `__queue-head` · `__total` · `__tasks` · `__empty` · `__mark` |
| Task | Its tool's icon, `title` and `part` (1/2), `what` it does, the `stats` it touches and its `share` of a session, amber when big (`scheduleShareHigh`) | `__task` · `--picked` · `--ghost` · `--lifted` · `__task-head` · `__part` · `__what` · `__meta` · `__stat` · `__share` · `--high` |
| Week | The `days` over their columns and a row per start time, as tall as its fullest session (`scheduleRowHeight`); `now` is a red line | `__week` · `__days` · `__day` · `__row` · `__time` · `__now` |
| Session | Its tasks and how full it is (`sessionUsage`): free, used, full or over the limit; a `past` one fades. While a task is over it, the session shows it (a ghost and the card lifted over it) and fills; a drop calls `onMove` | `__session` · `--past` · `--target` · `--over` · `__usage` · `__bar` · `--used` · `--full` · `--over` · `__used` |
| — | `labels`, for other languages; Angular icons (tasks, stats and `agents`) are named `<ng-template dsScheduledRunsIcon>`s | |

## KPI Chart

A pattern from the Sort UI 2.0 **Patterns** page: one number that matters and how it got there (**KPI Chart**, node `6453:7014`).

```tsx
<KpiChart
  title="Revenue"
  value="$96.4k"
  change="+$7.9k"
  days={['Mar 3', 'Mar 4', 'Mar 5', 'Mar 6', 'Mar 7', 'Mar 8', 'Mar 9']}
  series={[{ id: 'organic', label: 'Organic search', color: 'var(--ds-palette-violet-solid)', values: [4200, 4700, 3900, 4600, 5400, 5100, 5900] } /* … */]}
  max={6000}
  format={(v) => `$${(v / 1000).toFixed(1)}k`}
  footer="Top 5 channels"
/>
```

```html
<section dsKpiChart title="Revenue" value="$96.4k" change="+$7.9k" [days]="days" [series]="series" [max]="6000" [format]="money" footer="Top 5 channels" [(day)]="day"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The `title`, the `value` and its `change` against the previous period (green, or red when `falling`) | `ds-kpi-chart` · `__body` · `__title` · `__value` · `__number` |
| Chart | A line per `series` (`kpiLine` in `@helloantek/ds-core`), a single series filled under its line (`kpiArea`); a light grid with `max`, half of it and 0 (`kpiTicks`, `formatTick`), the first, middle and last of the `days` (`kpiDays`) | `__chart` · `__ticks` · `__tick` · `__plot` · `__svg` · `__grid` · `__line` · `__area` · `__days` |
| Hover | Pointing at a day, or the arrow keys on the plot (`day`, `kpiDayAt`): a dashed line through it, a dot on every line and a Chart Tooltip with every series' value (`format`) | `__cursor` · `__dot` · `__tooltip` · `--flip` |
| No data | No series: the plot says `empty` | `__empty` |
| Footer | What is shown (`footer`) | `__footer` |
| — | `labels`, for other languages | |

## Breakdown Chart

A pattern from the Sort UI 2.0 **Patterns** page: a count split two ways at once (**Breakdown Chart**, node `6455:7027`).

```tsx
<BreakdownChart
  title="Sprint 24"
  unit="tasks"
  measures={[{ value: 'count', label: 'Task count' }]}
  slices={[{ value: 'status', label: 'Status' }]}
  segmentOptions={[{ value: 'priority', label: 'Priority' }, { value: 'none', label: 'None' }]}
  defaultSegmentBy="priority"
  sliceLabel="Status"
  measureLabel="Tasks"
  segments={[{ id: 'urgent', label: 'Urgent', color: 'var(--ds-palette-pink-solid)' } /* … */]}
  rows={[{ id: 'done', label: 'Done', icon: <RiCheckLine />, parts: { urgent: 7, high: 14, medium: 23, low: 25, none: 27 } } /* … */]}
/>
```

```html
<section dsBreakdownChart title="Sprint 24" unit="tasks" [measures]="measures" [slices]="slices" [segmentOptions]="options" [(segmentBy)]="segmentBy"
         sliceLabel="Status" measureLabel="Tasks" [segments]="priorities" [rows]="statuses" [(active)]="active">
  <ng-template dsBreakdownChartIcon="check"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The `title` and the `total` in `unit`s (by default the rows added up) | `ds-breakdown-chart` · `__header` · `__title` · `__total` |
| Pickers | Measure, Slice and Segment: design-system Selects (sm) over `measures`, `slices` and `segmentOptions` | `__pickers` · `__picker` |
| Chart | A bar per row, its `parts` stacked bottom up in the `segments`' colours with a 1 px gap (`breakdownStack` in `@helloantek/ds-core`); the value axis on the right (`breakdownTicks`, or `max`); each row's icon under its bar. No segments: one colour; nothing counted: `empty` | `__chart` · `__plot` · `__grid` · `__bar` · `--active` · `__part` · `__ticks` · `__icons` · `__empty` |
| Hover | Pointing at or focusing a bar (`active`) lights its row and shows its parts, top first, in a Chart Tooltip beside it | `__tooltip` · `--after` · `__row--active` |
| Table | The slice (`sliceLabel`) and its total (`measureLabel`), then a column per segment; without segments two columns | `__table` · `__head` · `__swatch` · `__row` · `__name` · `__fill` |
| Legend | The segments with their colours | `__legend` |
| — | `labels`, for other languages; Angular icons are named `<ng-template dsBreakdownChartIcon>`s | |

## Compact Breakdown

A pattern from the Sort UI 2.0 **Patterns** page: one total split into its parts in a small card (**Compact Breakdown**, node `6457:7087`).

```tsx
<CompactBreakdown
  title="Revenue by channel"
  value="$57,600"
  caption="Total revenue"
  change="+8.1%"
  parts={[{ id: 'organic', label: 'Organic search', value: 18400, color: 'var(--ds-palette-violet-solid)' } /* … */]}
  format={(v) => `$${v.toLocaleString('en-US')}`}
  periods={[{ value: '7d', label: '7d' }, { value: '30d', label: '30d' }, { value: '90d', label: '90d' }]}
  defaultPeriod="30d"
/>
```

```html
<section dsCompactBreakdown title="Revenue by channel" value="$57,600" caption="Total revenue" change="+8.1%" [parts]="parts" [format]="money" [periods]="periods" [(period)]="period" [(active)]="active"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The `title` and the period switch (a Toggle Group over `periods`, `period`) | `ds-compact-breakdown` · `__header` · `__title` |
| Total | The `value`, its `change` (red when `falling`) and its `caption` | `__body` · `__total` · `__value` · `__number` · `__caption` |
| Bar | A Usage Bar cut into the `parts`, each segment named with its value and share | `__segment--dim` |
| Rows | A row per part: swatch, name, value (`format`) and share (`breakdownShares` in `@helloantek/ds-core`); pointing at one (`active`) lights it and dims the rest, in the rows and the bar. All 0: `empty` | `__rows` · `__row` · `--active` · `--dim` · `__swatch` · `__name` · `__amount` · `__share` · `__empty` |
| Footer | The largest part (`breakdownLargest`), or a `footer` of your own | `__footer` |
| — | `labels`, for other languages | |

## Change Summary

A pattern from the Sort UI 2.0 **Patterns** page: what moved this week, in plain words (**Change Summary**, node `6457:7402`).

```tsx
<ChangeSummary
  period="This week"
  changes={[
    { id: 'churn', metric: 'Churn', text: 'Down to 2.1% from 2.6%', direction: 'down', tone: 'good' },
    { id: 'tickets', metric: 'Support tickets', text: 'Up 14% to 312', direction: 'up', tone: 'bad', why: ['Most of the new tickets ask about the price change…'], action: 'Open the tickets' },
  ]}
  onAction={(id) => open(id)}
/>
```

```html
<section dsChangeSummary period="This week" [changes]="changes" [(open)]="open" (action)="act($event)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | What's changed and the `period` | `ds-change-summary` · `__header` · `__title` · `__period` |
| Row | The metric, an arrow (`direction`: up, down, flat) in a tile coloured by its `tone` (good green, bad red, same grey) and one sentence; a row with `why` is a button with a chevron | `__rows` · `__row` · `__top` · `__metric` · `__tile` · `--good` · `--bad` · `--same` · `__text` |
| Row opened | Its reasons (`why`) and one `action` (`open`, `onAction`) | `__row--open` · `__why` · `__actions` |
| Not enough data | No changes: `empty` | `__empty` |
| — | `labels`, for other languages | |

## Usage Meter

A pattern from the Sort UI 2.0 **Patterns** page: what a plan has used this period and what is left (**Usage Meter**, node `6479:7853`).

```tsx
<UsageMeter
  name="Acme AI"
  plan="Pro plan"
  resets="Resets in 9 days"
  used={7420}
  limit={10000}
  unit="credits"
  features={[{ id: 'chat', label: 'Chat', value: 3980 } /* … */]}
  days={[252, 445, 240 /* …, null for the days to come */]}
  limits={[{ id: 'seats', label: 'Seats', used: 8, limit: 10 }, { id: 'projects', label: 'Projects', used: 12, limit: null }]}
  note="2,580 credits left"
  action="Upgrade"
/>
```

```html
<section dsUsageMeter name="Acme AI" plan="Pro plan" [used]="7420" [limit]="10000" unit="credits" [features]="features" [days]="days" [limits]="limits" note="2,580 credits left" action="Upgrade" (actionClick)="upgrade()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The `name`, `plan` and `resets`, and the period switch (`periods`, `period`) | `ds-usage-meter` · `--ok` · `--near` · `--over` · `__header` · `__plan` · `__name` · `__meta` |
| Used | `used` of `limit` `unit`s with its share (`usageShare`, `usageTone` in `@helloantek/ds-core`: amber from 80 %, red over), a Usage Bar split by `features` in shades of blue, a red mark past the limit | `__body` · `__value` · `__number` · `__overage` |
| Features | A row per feature with its value and share | `__features` · `__feature` · `__swatch` · `__label` · `__amount` · `__share` |
| Per day | A bar per day (`days`, `usageDays`), the average (`usageAverage`); days to come are stubs; near or over the limit the busiest days light up; before any use, `none` | `__days` · `__days-head` · `__avg` · `__bars` · `__day` · `--peak` · `--future` · `__none` |
| Limits | The other `limits`, each with a dot near or over it and its own bar; unlimited ones hatched | `__limits` · `__limit` · `--ok` · `--near` · `--over` · `__limit-label` · `__dot` · `__limit-value` |
| Footer | A `note` and the `action` (solid near or over the limit) | `__footer` |
| — | `labels`, for other languages | |

## Experiment Card

A pattern from the Sort UI 2.0 **Patterns** page: an A/B test at a glance (**Experiment Card**, node `6459:7725`).

```tsx
<ExperimentCard
  name="Signup button copy"
  phase="running"
  when="Day 9 of 14"
  leader="B +11.9%"
  metrics={[{ value: 'conversion', label: 'Conversion' }, { value: 'revenue', label: 'Revenue' }]}
  variants={[
    { id: 'a', letter: 'A', label: 'Start free trial', value: 4.2, rate: '4.2%' },
    { id: 'b', letter: 'B', label: 'Try it free', value: 4.7, rate: '4.7%', lift: '+11.9%', color: 'var(--ds-palette-violet-solid)' },
  ]}
  note="B leads with 88% confidence. 5 days to go."
  action="Stop test"
/>
```

```html
<section dsExperimentCard name="Signup button copy" phase="done" when="14 of 14 days" leader="B +12.4%" [metrics]="metrics" [variants]="variants" winner="b" note="B wins with 97% confidence." action="Ship B" (actionClick)="ship()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | A tile, the `name`, the `phase` (a Spinner while running, a green check when done or shipped) and `when`, and the `leader` with its lift | `ds-experiment-card` · `__header` · `__tile` · `__heading` · `__title` · `__status` · `--running` · `--done` · `__mark` · `__phase` |
| Metrics | A Toggle Group over the `metrics` (`metric`) | `__metrics` |
| Variants | A row per variant: letter, label, rate and lift against the base (green up, red down, grey while it is too early; `experimentLift`), and a bar in its colour (`experimentBars` in `@helloantek/ds-core`); the `winner` on green | `__variants` · `__variant` · `--winner` · `__top` · `__letter` · `__label` · `__rate` · `__bar` |
| Footer | A `note` and the `action` (solid to ship the winner) | `__footer` · `--primary` |
| — | `labels`, for other languages | |

## Data Table

A pattern from the Sort UI 2.0 **Patterns** page: a small table that works like a spreadsheet (**Data Table**, node `6462:7476`).

```tsx
<DataTable
  title="Design stack"
  icon={<RiFileTextLine />}
  columns={[
    { id: 'tool', label: 'Tool', icon: <RiListUnordered />, width: 170 },
    { id: 'category', label: 'Category', type: 'tag', tags: { Design: 'violet', Code: 'cyan' } },
    { id: 'website', label: 'Website', type: 'link' },
    { id: 'renews', label: 'Renews', type: 'date', width: 126 },
  ]}
  defaultRows={[{ id: 'figma', icon: <RiFigmaFill />, values: { tool: 'Figma', category: 'Design', website: 'figma.com', renews: '2026-03-12' } } /* … */]}
/>
```

```html
<section dsDataTable title="Design stack" icon="doc" [columns]="columns" [(rows)]="rows">
  <ng-template dsDataTableIcon="doc"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The `title` and its `icon`; with ticked rows their count, Copy and Delete; Undo and Redo (also Ctrl/⌘+Z, Shift+Ctrl/⌘+Z) | `ds-data-table` · `__header` · `__icon` · `__title` · `__count` |
| Table | The library Table as a `grid`: a tick column, then the `columns` (`text`, `tag` as a Badge in its `tags` colour, `link`, `date` from ISO values); a header sorts (`sort`, `sortRows` and `nextSort` in `@helloantek/ds-core`) | `__grid` · `__table` · `__tick` · `__sort` · `__head-icon` · `__sorted` · `__cell` · `__name` · `__logo` · `__link` · `__muted` |
| Selection | Click, drag or Shift-click (Shift+arrows) for a range of cells (`cellRange`, `moveCell`), a 2 px blue frame with a handle; Ctrl/⌘+C copies it as tab-separated text (`toTsv`), Ctrl/⌘+V pastes (`parseTsv`, `pasteCells`), Delete clears it | `--selected` · `__selection` · `__handle` |
| Editing | Double-click, Enter, F2 or typing edits the cell in place (Enter saves, Esc cancels); `historyPush`, `historyUndo`, `historyRedo` keep the changes | `--editing` · `__input` |
| Footer | Add row (opens its first cell) and a hint for the moment | `__footer` · `__hint` |
| Toast | "3 cells copied", for 2 s | `__toast` |
| — | `labels`, for other languages | |

## Billing Schedule

A pattern from the Sort UI 2.0 **Patterns** page: one billing phase put together in a card (**Billing Schedule**, node `6463:7672`).

```tsx
<BillingSchedule
  phase="Year one"
  defaultStart={new Date(2026, 0, 1)}
  durations={[{ value: '12', label: '12 months', months: 12, per: 'year' } /* … */]}
  defaultDuration="12"
  defaultLines={[
    { id: 'setup', kind: 'product', name: 'Set-up fee', price: 4999, repeat: 'once' },
    { id: 'platform', kind: 'product', name: 'Platform', note: '25 seats', price: 1250, repeat: 'month' },
    { id: 'discount', kind: 'discount', name: 'Discount', percent: 10, target: 'platform', months: 6 },
  ]}
/>
```

```html
<section dsBillingSchedule phase="Year one" [(start)]="start" [durations]="durations" [(duration)]="duration" [(lines)]="lines"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The title, the `phase`, its start and length | `ds-billing-schedule` · `__header` · `__title` · `__phase` · `__arrow` |
| Fields | Start date (Date Picker) and Duration (Select over `durations`) | `__fields` · `__field` · `__label` |
| Lines | A row per line: products with a Repeats chip (once, every month, per phase), their price and a billing chip (in advance or in arrears); `metered` reads Metered; a discount (`percent` of `target` for its first `months`, `billingDiscount`) and a minimum | `__columns` · `__lines` · `__line` · `--product` · `--discount` · `--minimum` · `__name` · `__line-title` · `__note` · `__repeats` · `__chip` · `__price` · `__amount` |
| Missing price | A product with no price: a red row, a field to type it in, "Add a price"; the totals stay empty (`billingMissing`) | `--missing` · `__price-field` · `__missing` |
| Add | Add product, Add discount (while there is none), Add minimum (while there is none) | `__add` · `__spacer` |
| Totals | First invoice and phase total (`billingTotals`, `formatBillingAmount` in `@helloantek/ds-core`); "≥" when metered use can add to it | `__totals` · `__empty` |
| — | `format`, `formatDate`, `labels`, for other currencies and languages | |

## Project Card

A pattern from the Sort UI 2.0 **Patterns** page: a project in two lines that quietly unfolds (**Project Card**, node `6464:7762`).

```tsx
<ProjectCard
  name="Onboarding flow"
  defaultStatus="progress"
  due="Due Oct 24"
  people={[{ id: 'maya', name: 'Maya' } /* … */]}
  subtasks={[{ id: 'welcome', title: 'Welcome screen', status: 'done', owner: 'maya' } /* … */]}
/>
```

```html
<section dsProjectCard name="Onboarding flow" [(status)]="status" due="Due Oct 24" [people]="people" [subtasks]="subtasks"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Ring | A segment per subtask in its status colour (`projectRing` in `@helloantek/ds-core`), the number still open (`projectOpen`) or, when done, a check | `ds-project-card` · `--open` · `--done` · `__summary` · `__ring` · `__segment` · `--todo` · `--progress` · `--review` · `--done` · `__left` · `__ring-check` |
| Text | The `name` (a button that unfolds the card), the `status` Badge that opens a picker (a Dropdown Menu), and `due` (red when `overdue`) | `__text` · `__title` · `__name` · `__meta` · `__status` · `__chevron` · `__picker` · `__due` · `--late` |
| People | Avatars overlapping by 6 px; pointing at one (`person`) rings it and lights its subtasks | `__people` · `__person` · `--lit` · `--dim` |
| Unfolded | Filters (All and each status, `filter`) and a row per subtask with its status mark (a check, the Spinner, a dashed amber ring, an empty ring) and its owner | `__details` · `__filters` · `__filter` · `__dot` · `__subtasks` · `__subtask` · `--lit` · `--dim` · `__mark` · `__subtask-title` |
| — | `labels`, for other languages | |

## Date Range Picker

A pattern from the Sort UI 2.0 **Patterns** page: a field for a span of dates (**Date Range Picker**, node `6721:10783`).

```tsx
<DateRangePicker defaultValue={{ from: new Date(2026, 9, 23), to: new Date(2026, 10, 21) }} defaultCompare="off" onValueChange={setRange} />
```

```html
<ds-date-range-picker [(value)]="range" [(compare)]="compare" />
```

| Figma | React | CSS class |
|---|---|---|
| Trigger | An Outline sm Button with the calendar icon: the range ("Oct 23 – Nov 21, 2026"), or the preset and the comparison ("Last 30 days · vs previous period") | `ds-popover` · `ds-button` |
| Card | A Popover drawn as a card, 6 px under the trigger at its start | `ds-date-range-picker` · `__main` · `__separator` · `--vertical` |
| Presets | Today, Yesterday, Last 7, 30 and 90 days, This month, Last month, This quarter, Year to date, Custom (`presets`, counted from `today`; `dateRangePreset` and `dateRangePresetOf` in `@helloantek/ds-core`) | `__presets` · `__preset` |
| Months | The Calendar (Mode=range, Type=flat), two months side by side; a day after the start ends the range, one before it starts again (`dateRangePick`) | `__months` |
| Footer | The range and its length (`formatDateRange`, `dateRangeDays`), "pick an end date" while it waits; Compare (Off, Previous period, Previous year; `dateRangeComparison`) as a Toggle Group; Cancel and Apply: nothing changes until Apply | `__footer` · `__range` · `__dates` · `--pending` · `__length` · `__actions` · `__compare` · `__spacer` |
| — | `value` / `compare` (applied), `open`, `defaultDraft` / `defaultDraftCompare`, `locale`, `labels` | |

## Tag Input

A pattern from the Sort UI 2.0 **Patterns** page: several short values in one field as chips (**Tag Input**, node `6729:11887`).

```tsx
<TagInput
  label="Invite people"
  icon={<RiMailLine />}
  defaultValues={['maya@acme.com', 'jonas@acme.com']}
  validate={(v) => (looksLikeEmail(v) ? null : `${v} is not a full email address.`)}
  max={10}
  description="Paste a whole list – commas, spaces or new lines."
  limitText="That is the most you can invite at once."
  placeholder="Add more…"
/>
```

```html
<div dsTagInput label="Invite people" [(values)]="people" [validate]="emailError" [max]="10" description="…" placeholder="Add more…">
  <ng-template dsTagInputIcon><svg …></svg></ng-template>
</div>
```

| Figma | React | CSS class |
|---|---|---|
| Field Label | The `label` (and `helper`, "(Optional)"), a Field Label | `ds-tag-input` · `ds-field__label` |
| Tag field | The chips and the text being typed; Enter or a comma adds, a pasted list splits at commas, spaces and new lines (`splitTags`, `addTags` in `@helloantek/ds-core`), Backspace in the empty field removes the last chip; red when a value is wrong; a value typed again stays in it in red | `__field` · `--invalid` · `__input` · `--duplicate` |
| Badge | A chip per value: Secondary Tint with `icon` and a ×; Red when `validate` says why (its label is a button that puts it back to fix); the chip of a value typed again flashes | `__chip` · `--flash` · `__fix` |
| Help | The hint (`description`, `limitText` once `max` is reached) or what went wrong, and the count ("2/10") | `__help` · `__message` · `--error` · `__count` |
| — | `values`, `defaultText`, `defaultDuplicate`, `labels` | |

## Filter Bar

A pattern from the Sort UI 2.0 **Patterns** page: filters for a list or table, in a bar above it, as in Shopify Admin (**Filter Bar**, node `7889:13183`). It replaces Filter Menu, which stays exported as deprecated until the next major.

```tsx
<FilterBar
  aria-label="Deals"
  fields={[{ id: 'stage', label: 'Stage', search: 'Search stages', options: [{ value: 'qualified', label: 'Qualified' } /* … */] } /* … */]}
  views={views}
  onViewsChange={setViews}
  saveViews
  value={filters}
  onValueChange={setFilters}
  exclude={notFields}
  onExcludeChange={setNotFields}
  query={query}
  onQueryChange={setQuery}
  result="3 of 148 deals"
  empty={rows.length === 0}
>
  <Table>…</Table>
</FilterBar>
```

```html
<section dsFilterBar aria-label="Deals" saveViews [fields]="fields" [(views)]="views" [(value)]="filters" [(exclude)]="notFields" [(query)]="query" [result]="'3 of 148 deals'">
  <ds-table>…</ds-table>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| List | The card: the toolbar, the bar, then the list (`children`) | `ds-filter-bar` · `__separator` · `__content` |
| Toolbar | Saved `views` as Tabs (a view loads its `value`, `exclude` and `query`), and Cancel and Save view once the filters no longer match the view (`sameFilters` in `@helloantek/ds-core`). With `saveViews`, Add view and Save view name a new view with the filters and the search that are on (a Popover that says what it keeps); on a saved view Save keeps them in it and Save as new view makes another; the first view is never overwritten. The views change through `onViewsChange` / `[(views)]` | `__toolbar` · `__views` · `__view-actions` · `__name` · `__name-form` |
| Filter bar | The search (`query`), first: a Ghost icon-only Button while it is empty, a 160 px field with its × while it has a phrase or the focus (`onLeave` in ds-core folds an empty one once the focus leaves; Escape clears it, then folds it); a Filter Chip per field that is filtered (`filterFieldChips`), Add filter and Clear all with the number of fields on (`filterFieldCount`), a search counting as one more; it wraps | `__bar` · `__search` |
| List footer | The number of items (`result`), under the list | `__result` |
| Values popover | A chip's values (`openField`): the field, is / is not (`exclude`), a search (`matchFilterLabels`, accent-insensitive) and checkboxes, applied at once (`toggleFilter`); Up and Down move and Enter ticks with the focus in the search; ↑ ↓ ↵ legend | `__panel` · `__head` · `__title` · `__find` · `__list` · `__row` · `__option` · `__label` · `__nothing` · `__footer` |
| Field picker | Add filter (`adding`): a search over the fields, fields in use last and marked "in use"; picking one opens its values with the focus in their search | `__panel--fields` · `__field` · `__in-use` · `__chevron` |
| Empty | With `empty`: "No … match these filters", how many filters hide them, and Clear all filters | `__empty` · `__empty-title` · `__empty-text` |
| Optional pinned | A field with `pinned` keeps an Empty chip in the bar with no value (off by default) | `ds-filter-chip--empty` |
| — | `defaultActive`, `labels`; `matchesFilters(row, value, exclude)` in `@helloantek/ds-core` keeps the rows a set of filters lets through | |

## Progress Tracker

A pattern from the Sort UI 2.0 **Patterns** page: a short onboarding checklist that shows how far you are (**Progress Tracker**, node `6703:10216`).

```tsx
<ProgressTracker title="Getting started" steps={[{ id: 'tools', label: 'Connect your tools' } /* … */]} defaultDone={['tools']} onStart={open} onDismiss={hide} />
```

```html
<ds-progress-tracker title="Getting started" [steps]="steps" [(done)]="done" (start)="open($event)" (dismiss)="hide()" />
```

| Figma | React | CSS class |
|---|---|---|
| Header | The `title` and the count ("2/5", `stepsDone` in `@helloantek/ds-core`); it is a button that folds the card | `ds-progress-tracker` · `__header` · `__title` · `__count` · `__done` · `__spacer` |
| Bar | The library Progress, without its value | `__bar` |
| Steps | A row per step: a ring, or a green check and the label struck through when done; the next one (`nextStep`) is a muted row with Start (`onStart`) | `__steps` · `__step` · `--done` · `--next` · `__status` · `--done` · `__label` · `__hidden` |
| Footer | When every step is done: "You’re all set." and Dismiss (`onDismiss`) | `__separator` · `__footer` · `__all-set` |
| Folded | A 240 px bar: a 16 px Progress circle, the title, "2/5" and a chevron; it opens the card again (`folded`) | `--folded` · `__folded` · `__fraction` · `__chevron` |
| — | `done`, `labels` | |

## Setup Guide

A pattern from the Sort UI 2.0 **Patterns** page: an onboarding panel that floats in a corner of the dashboard (**Setup Guide**, node `6711:10320`).

```tsx
<SetupGuide
  title="Setup guide"
  groups={[{ id: 'workspace', title: 'Set up your workspace', tasks: [{ id: 'name', label: 'Choose a workspace name' } /* … */] } /* … */]}
  onTask={open}
  onClose={hide}
/>
```

```html
<ds-setup-guide title="Setup guide" [groups]="groups" [(done)]="done" (task)="open($event)" (close)="hide()" />
```

| Figma | React | CSS class |
|---|---|---|
| Header | The title, Edit, Fold and × (Ghost xs Buttons), or Done while editing; the library Progress and "0/6" (`guideProgress` in `@helloantek/ds-core`) | `ds-setup-guide` · `__header` · `__top` · `__title` · `__spacer` · `__progress` · `__count` · `__separator` |
| Groups | One open at a time (`openGroup`; by default the first not done, `guideOpenGroup`): a muted well with its tasks; a finished group shows a check and strikes through | `__groups` · `__group` · `--open` · `--done` · `__group-title` · `__group-name` · `__chevron` |
| Tasks | Each task unlocks the next (`guideTaskStates`): a ring when ready, a dashed ring when locked (disabled), a green check and struck through when done; pressing one marks it (`done`, `onTask`) | `__tasks` · `__task` · `--done` · `--locked` · `__task-label` · `__status` · `--done` · `--locked` |
| Edit | A Checkbox per group with its number of tasks; unticked groups are hidden (`hidden`, `editing`) | `__pick` · `__pick-name` · `__pick-count` |
| Folded | A 40 px bar: the title, the bar, the count and a button that opens it (`folded`) | `__folded` |
| All done | A green check, "Setup complete", a sentence (`labels.doneText`) and Dismiss (`onDismiss`) | `__done` · `__done-title` · `__done-text` · `--lg` |
| — | `onClose`, `labels` | |

## Tips Panel

A pattern from the Sort UI 2.0 **Patterns** page: a grid of short tips for features people have not tried yet (**Tips Panel**, node `6721:10510`).

```tsx
<TipsPanel
  title="Tips"
  tips={[{ id: 'search', title: 'Quick search', description: 'Press ⌘K to jump to any page, project or setting.', action: 'Try it', doneText: 'You found it' } /* … */]}
  onAction={open}
  onClose={hide}
/>
```

```html
<section dsTipsPanel title="Tips" [tips]="tips" [(taken)]="taken" (action)="open($event)" (close)="hide()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The title and "2/9 done" (`tipsShown` in `@helloantek/ds-core`) | `ds-tips-panel` · `__header` · `__title` · `__spacer` · `__count` · `__separator` |
| Grid | The first `limit` tips (6), three a row, every row as tall as the tallest tip | `__grid` |
| Tip | Title, what it does and its one action (an Outline xs Button, Default for the `primary` one, `onAction`); taken (`taken`), a grey (Secondary) tile with a green check, what happened (`doneText`) and Undo | `__tip` · `--taken` · `__name` · `__check` · `__tip-title` · `__text` · `__push` |
| All taken | A green check, "You have tried everything" and a sentence | `__done` · `__done-title` · `__done-text` · `--lg` |
| Footer | "3 more below" or "Nothing left", and Close (`onClose`) | `__footer` · `__more` |
| — | `labels` | |

## Stepper Form

A pattern from the Sort UI 2.0 **Patterns** page: a long setup split into steps you go through one at a time (**Stepper Form**, node `6702:10018`).

```tsx
<StepperForm step={step} onStepChange={setStep} onContinue={(at) => at !== 0 || addressIsFree} result={done && <StepperFormResult title="Northwind Studio is ready" action={<Button size="sm">Open workspace</Button>} />}>
  <StepperFormStep label="Workspace" title="Name your workspace" description="This is where your team’s projects live.">…fields…</StepperFormStep>
  <StepperFormStep label="Review" title="Review and create" continueLabel="Create workspace">
    <StepperFormReview rows={[{ label: 'Plan', value: 'Team · 14-day trial', onEdit: () => setStep(2) }]} />
  </StepperFormStep>
</StepperForm>
```

```html
<form dsStepperForm [(step)]="step" [canContinue]="check" (created)="done.set(true)">
  <ng-template dsStepperFormStep label="Workspace" title="Name your workspace">…fields…</ng-template>
</form>
```

| Figma | React | CSS class |
|---|---|---|
| Steps | The library Stepper (Style=Bar), one item per `StepperFormStep` (`label`): done ones get a check | `ds-stepper-form` · `__steps` |
| Body | The step's `title` and `description`, then its fields: Field, Input (with the `affect.app/` prefix), Select, Choice Cards; a field checks itself in place (`slugProblem`, `freeSlug` in `@helloantek/ds-core`) | `__body` · `__heading` · `__title` · `__description` · `__fields` · `__list` · `__line` · `__choices` |
| Review | `StepperFormReview`: a row per answer with Edit back to its step (`inviteNames`, `seatPrice`) | `__summary` · `__row` · `__key` · `__value` · `__edit` |
| Footer | Back (Ghost sm, from the second step on, `onBack`), the step's `extraAction` ("Skip for now") and Continue (`continueLabel`, `onContinue` returns `false` to stay) | `__separator` · `__footer` · `__spacer` |
| Done | `result`: `StepperFormResult`, a green check, what was created and where to go next | `--done` · `__result` · `__check` |
| — | `step` / `defaultStep` / `onStepChange`, `labels` | |

## Dropzone

A pattern from the Sort UI 2.0 **Patterns** page: an area to drop files on or browse for them, with a row per file while they upload (**Dropzone**, node `6727:11742`).

```tsx
<Dropzone files={files} hint="PDF, PNG, JPG and more · up to 25 MB each" accept=".pdf,.png,.jpg" onFiles={upload} onRetry={retry} onRemove={remove} onCancel={cancel} onClear={clear} />
```

```html
<div dsDropzone [files]="files()" hint="PDF, PNG, JPG and more · up to 25 MB each" (added)="upload($event)" (retried)="retry($event)" (removed)="remove($event)"></div>
```

| Figma | React | CSS class |
|---|---|---|
| Drop area | A dashed box: "Drop files here or browse" (a button that opens the file picker) and the `hint`; while files hang over it, blue with "Drop to upload 2 files" (`dragging` names them in a still picture) | `ds-dropzone` · `__top` · `__area` · `--over` · `__icon` · `__title` · `__browse` · `__hint` · `__input` |
| Files | A row per file (`files`): the library Attachment with its File Icon, size (`formatFileSize`) or "62% · 4 s left" / "Waiting…" and a Progress bar under it; a failed one says why (`error`) and offers Retry (`retry`, `onRetry`); × removes it (`onRemove`) | `__files` · `__file` · `__progress` |
| Footer | A blue Spinner while anything runs, a dashed amber ring when some failed, a green check when all are done; "2 of 4 uploaded" (`uploadCounts`), Cancel (`onCancel`) or Clear (`onClear`) | `__separator` · `__footer` · `__status` · `--running` · `--failed` · `--done` · `__count` · `__spacer` |
| — | `onFiles` (check them with `fileProblem` and `acceptsFile` from `@helloantek/ds-core`), `labels` | |

## Integration Picker

A pattern from the Sort UI 2.0 **Patterns** page: the integrations page of a command menu, to browse, connect and disconnect services (**Integration Picker**, node `6734:12138`).

```tsx
<IntegrationPicker
  appName="Acme"
  appIcon={<RiSparkling2Fill />}
  integrations={[{ id: 'notion', name: 'Notion', icon: <RiNotionFill />, category: 'Docs & wiki', connected: true, site: 'notion.so', description: 'Turn notes and pages into tasks.', features: ['Two-way status sync'] }]}
  onConnectedChange={(id, connected) => (connected ? connect(id) : disconnect(id))}
  onBack={back}
  onExplore={explore}
  onRequest={request}
/>
```

```html
<section dsIntegrationPicker appName="Acme" [integrations]="integrations()" backButton explorable requestable (connectedChange)="change($event.id, $event.connected)" (back)="back()" (explore)="explore($event)" (request)="request($event)">
  <ng-template dsIntegrationPickerIcon="app"><svg …></svg></ng-template>
  <ng-template dsIntegrationPickerIcon="notion"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Search | Back (`onBack`), the "Integrations" Badge, the search (`query` / `defaultQuery` / `onQueryChange`; it looks through names, categories and `keywords`) and ⌘/ (Ctrl+/), which goes back to it | `ds-integration-picker` · `__search` · `__input` · `__separator` |
| List | `integrations`, connected ones first (`integrationGroups` in `@helloantek/ds-core`), each with its logo, `name` and `category`. The focus stays in the search: Up and Down move, Enter connects or disconnects, a click picks one (`active` / `defaultActive` / `onActiveChange`) | `__body` · `__list` · `__group` · `__row` · `__tile` · `__text` · `__name` · `__category` |
| Detail | Your logo and the service's, `site`, `description` and `features`; connected, a Switch, a Badge and Explore integration (`onExplore`); not connected, Connect. Both call `onConnectedChange`; the service moves once its `connected` changes | `__detail` · `__hero` · `__logo` · `__logo--app` · `__link` · `__link--connected` · `__about` · `__heading` · `__title` · `__meta` · `__description` · `__features` · `__feature` · `__check` · `__actions` |
| No match | What was searched for and Request an integration (`onRequest`) | `__empty` · `__empty-title` · `__empty-text` |
| Footer | A dot (green when something is connected), "3 of 7 connected" and the keys | `__footer` · `__dot` · `__dot--none` · `__spacer` · `__legend` |
| — | `labels` | |

## Comment Thread

A pattern from the Sort UI 2.0 **Patterns** page: one comment with its replies, pinned to a selection, where an assistant can be asked to make the change (**Comment Thread**, node `6749:12545`).

```tsx
<CommentThread
  people={[
    { id: 'atlas', name: 'Atlas', assistant: true, role: 'Assistant – can make the edit' },
    { id: 'lena', name: 'Lena Lindqvist', initials: 'LL', role: 'Product' },
  ]}
  messages={messages}
  resolved={resolved}
  onResolvedChange={setResolved}
  onUndo={undo}
  onSend={send}
  onClose={close}
/>
```

```html
<section dsCommentThread [people]="people" [messages]="messages()" [(resolved)]="resolved" (undo)="undo($event)" (send)="send($event)" (close)="close()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | "Comment", how many messages, Resolve (`resolved`, `onResolvedChange`; resolved, it reads Reopen and the messages fade back) and Close (`onClose`) | `ds-comment-thread` · `--resolved` · `__header` · `__title` · `__count` |
| Message | A person's Avatar (`initials`) or an assistant's tile (`assistant`, `icon`), the name, an Assistant badge, a command (`badge`: /edit) and the `time`; its `text`, an assistant at work (`working`: a blue spinner) or what it did (`result`) | `__messages` · `__message` · `__tile` · `__body` · `__head` · `__author` · `__time` · `__text` · `__working` |
| Result | "Edit completed" with a green check, a button that folds open (`open`, `onOpenChange`) to the `changes` in a well and Undo edit (`onUndo`) | `__details` · `__result` · `__done` · `__changes` |
| Mentions | Typing @ in the reply lists the `people`, those whose name matches first (`mentionQuery`, `mentionOptions` in ds-core); arrows move, Enter or Tab puts `@Name ` in (`insertMention`), Escape closes. The reply is a combobox | `__mentions` · `__mention` · `--active` · `__mention-name` · `__mention-role` · `--small` |
| Reply | An Input ("Reply, or ask @Atlas…", `draft`, `onDraftChange`) and Send; Enter sends (`onSend`) and empties it | `__reply` |
| — | `autoFocus`, `labels` | |

## Comments Panel

A pattern from the Sort UI 2.0 **Patterns** page: every comment on a page in a sidebar, where /edit comments can be run by the assistant (**Comments Panel**, node `6752:12729`).

```tsx
<CommentsPanel comments={comments} tab={tab} onTabChange={setTab} onRun={run} onUndo={undo} onSend={(text) => add(parseEditCommand(text))} onFilter={filter} onClose={close} />
```

```html
<section dsCommentsPanel [comments]="comments()" [(tab)]="tab" (run)="run($event)" (undo)="undo($event)" (send)="send($event)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | "Comments" and Close (`onClose`) | `ds-comments-panel` · `__header` · `__title` |
| Tabs | All, Questions and Edits (`tab`, `onTabChange`; `commentsInTab` in ds-core); the Edits count is how many edits wait (`editsWaiting`). The filter button (`onFilter`) | `__tabs` |
| Comment | Avatar, `author`, an /edit badge (`edit`) and the `time`; the `text`; a waiting edit offers Run edit (`onRun`), a running one says the assistant (`assistant`) is editing, an applied one shows "Applied · 12 changes" (`changes`) with Undo (`onUndo`). `resolvedBy` fades it back and says who | `__feed` · `__comment` · `--resolved` · `__body` · `__head` · `__author` · `__time` · `__text` · `__status` · `__done` · `__resolved` |
| Empty tab | An icon, what is missing and what will land here (`labels.empty`) | `__empty` · `__empty-title` |
| Composer | An Input ("Add a comment or /edit…", `draft`, `onDraftChange`) and Send; Enter sends (`onSend`); `parseEditCommand` tells an /edit apart | `__composer` |
| — | `labels` | |

## Notification Stack

A pattern from the Sort UI 2.0 **Patterns** page: notices for one person piled up in a corner, the newest in front (**Notification Stack**, node `6754:12802`).

```tsx
<NotificationStack notices={notices} total={3} onDismiss={remove} onAction={(notice, action) => run(notice, action)} />
```

```html
<section dsNotificationStack [notices]="notices()" [total]="3" (dismiss)="remove($event)" (action)="run($event.notice, $event.action)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Stack | The newest notice in front; up to two cards peek out 10 px below it, one per notice waiting (`noticesBehind` in ds-core) | `ds-notification-stack` · `--behind-1` · `--behind-2` · `__behind` |
| Pointed at | Pointed at or focused, every notice one under another, without counters (`fanned` to keep it one way, `onFannedChange`) | `--fanned` |
| Notice | An xs Avatar (`from`), the kind in a Badge (`kind`; `tone: 'blue'` for news), the counter "1 of 3" (`total` and the notices left, `noticePosition`), × (`onDismiss`; focus moves to the next notice), the `title`, the `text` and the buttons (`actions`: the first Outline, the rest Ghost; `onAction`) | `__notice` · `__top` · `__position` · `__dismiss` · `__title` · `__text` · `__actions` |
| — | `labels` | |

## Profile Menu

A pattern from the Sort UI 2.0 **Patterns** page: the signed-in person's menu in the top bar, on Dropdown Menu (**Profile Menu**, node `6760:12964`).

```tsx
<ProfileMenu name="Tomek Ortiz" email="tomek@studio.dev" initials="ON" setup={{ step: 3, total: 5, next: 'Next: add a profile photo' }} onLogOut={logOut}>
  <DropdownMenuItem icon={<RiUserLine />} shortcut="⇧⌘P">Profile</DropdownMenuItem>
</ProfileMenu>
```

```html
<ds-profile-menu name="Tomek Ortiz" email="tomek@studio.dev" initials="ON" [setup]="setup" (logOut)="logOut()">
  <div dsDropdownMenuItem shortcut="⇧⌘P"><svg dsDropdownIcon …></svg>Profile</div>
</ds-profile-menu>
```

| Figma | React | CSS class |
|---|---|---|
| Closed | The trigger: xs Avatar, `name`, chevron; it fills the width it is given | `ds-profile-menu__trigger` · `__name` · `__chevron` |
| Header | Dropdown Menu User Profile (lg) with `name` and `email`, no chevron (`onAccount`) | `ds-profile-menu` (on the menu) · `__group` · `__separator` |
| Items | The menu's own Dropdown Menu Items (children); a Badge with class `ds-profile-menu__badge` marks a new one | `__badge` |
| Logout | Log out ⇧⌘Q (`onLogOut`) | |
| Setup | A Progress with "Profile setup", "3 of 5" and what is next (`setup`: `step`, `total`, `next`; `setupProgress` in ds-core); at the last step "Done" and "Your profile is complete." Leave `setup` out once dismissed | `__setup` |
| — | `open`, `defaultOpen`, `onOpenChange`, `labels` | |

## Reaction Bar

A pattern from the Sort UI 2.0 **Patterns** page: the reactions under a post or message (**Reaction Bar**, node `6757:12888`).

```tsx
<ReactionBar reactions={reactions} onToggle={(id) => setReactions(toggleReaction(reactions, id))} onShare={share} />
```

```html
<div dsReactionBar [reactions]="reactions()" (toggle)="toggle($event)" (share)="share()">
  <ng-template dsReactionIcon="like" let-pressed>…heart, filled when pressed…</ng-template>
</div>
```

| Figma | React | CSS class |
|---|---|---|
| Reaction | A small Outline Toggle per reaction: its icon (`icon`, `pressedIcon`) at 17 px and the count, shortened (1200 → 1.2k, `formatCount`); pressed when you gave it (`pressed`, `onToggle`; `toggleReaction` flips it and moves the count) | `ds-reaction-bar` |
| Share | Share at the end, a Toggle without a pressed state (`onShare`) | `__share` |
| Compact | `compact`: borderless toggles 2 px apart, for a dense feed | `--compact` |
| In a post | The card around it in the stories: author, time, text and the bar | `__post` · `__author` · `__byline` · `__name` · `__time` · `__text` |
| — | `labels` | |

## Preflight Checks

A pattern from the Sort UI 2.0 **Patterns** page: the checks before a run that is hard to undo (**Preflight Checks**, node `8091:14974`).

```tsx
<PreflightChecks subject="Deploy billing-api to production" checks={checks} onRun={run} onRecheck={recheck} onCancel={cancel} />
```

```html
<section dsPreflightChecks subject="Deploy billing-api to production" [checks]="checks()" (run)="run()" (recheck)="recheck()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Shield, "Preflight", the `subject` and how many checks finished ("2 of 5") | `ds-preflight` · `__header` · `__title` · `__subject` · `__count` |
| Check | A row per check (`checks`: `id`, `label`, `status`, `result`): a 14 px mark (passed, failed, warning, a Spinner while running, an empty ring while waiting) and what it found | `__checks` · `__check--<status>` · `__row` · `__mark` · `__label` · `__result` |
| Details | Opens under a check: why a warning matters, or what failed (`details`; `detailsAs: 'code'` for test names) | `__details` · `__detail` · `__detail--code` |
| Checking / All clear / Warning / Failed | The footer line and Run follow `preflightSummary` (ds-core): Run waits while checks run (`aria-busy`), "Run anyway" after a warning, held back with Check again (`onRecheck`) after a failure | `--checking` · `--passed` · `--warning` · `--failed` · `__footer` · `__message` |
| — | `onRun`, `onCancel`, `labels` | |

## Policy Block

A pattern from the Sort UI 2.0 **Patterns** page: a rule stopped what the agent was about to do (**Policy Block**, node `8092:15038`).

```tsx
<PolicyBlock action="Send “New pricing” to 2,400 trial users" actionIcon={<RiMailLine />} rule="Emails to more than 500 people need approval from Marketing." source="Outbound email, rule 3 · set by Dana Kim" status={status} approver="Dana Kim (Marketing)" time="4 min" onAsk={() => setStatus(policyBlockNext(status, 'ask'))} />
```

```html
<section dsPolicyBlock action="Send “New pricing” to 2,400 trial users" rule="…" source="…" [status]="status()" approver="Dana Kim (Marketing)" (ask)="ask()"><svg …></svg></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Forbid icon, "Blocked by a policy", View policy (`onViewPolicy`) | `ds-policy-block` · `__header` · `__icon` · `__title` |
| Body | The `action` with its tool icon (`actionIcon`) and the `rule` quoted with its `source` | `__body` · `__action` · `__rule` · `__rule-text` · `__source` |
| In chat / Asked / Approved / Declined | `status` (`policyBlockNext` in ds-core): asked says who has it and since when (`approver`, `time`) with Cancel request (`onCancel`); approved holds for this run only; declined gives the `reason`. Both go on with `proceedLabel` (`onProceed`) | `--blocked` · `--asked` · `--approved` · `--declined` · `__status` · `__mark` · `__status-text` · `__time` · `__reason` |
| Footer | Keep as draft (`onKeepDraft`) and Ask for an exception (`onAsk`) | `__footer` |
| — | `labels` | |

## Guardrail Hits

A pattern from the Sort UI 2.0 **Patterns** page: the log of what an AI feature's safety filters caught (**Guardrail Hits**, node `8093:15104`).

```tsx
<GuardrailHits subject="Support bot" hits={hits} counts={counts} checked="1,204" filter={filter} onFilterChange={setFilter} onNotHit={(id) => setHits(markGuardrailHit(hits, id))} onUndo={(id) => setHits(markGuardrailHit(hits, id, false))} />
```

```html
<section dsGuardrailHits subject="Support bot" [hits]="hits()" [counts]="counts()" checked="1,204" [(filter)]="filter" (notHit)="mark($event)" (undo)="mark($event, false)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Shield, "Guardrail hits", the `subject` and the `period` | `ds-guardrail-hits` · `__header` · `__title` · `__subject` · `__period` |
| Filter | An sm Toggle Group: All, Blocked, Redacted with the period's `counts` (`filter`, `onFilterChange`; `guardrailHitsShown` in ds-core) | `__filter` |
| Hit | A disclosure row per hit (`hits`: `guardrail`, `action`, `where`, `time`): chevron, name, a Badge (Blocked red, Redacted neutral) | `__list` · `__hit` · `__row` · `__toggle` · `__name` · `__where` · `__time` |
| Open | The words that set it off (`input`, the words in `<GuardrailMatch>`) next to what the model was `shown`; Not a hit (`onNotHit`) and Open chat (`onOpenChat`). `openId`, `defaultOpenId`, `onOpenChange` | `--open` · `__details` · `__label` · `__line` · `__match` · `__actions` |
| Not a hit | The row steps back with an outline badge and Undo (`notHit`, `onUndo`; `markGuardrailHit`, and `guardrailCounts` no longer counts it) | `--not-hit` |
| No hits | How many messages were `checked` | `__empty` · `__empty-title` · `__empty-text` |
| Footer | "5 of 37" and Show all (`onShowAll`) | `__footer` · `__shown` |
| — | `labels` | |

## Injection Warning

A pattern from the Sort UI 2.0 **Patterns** page: something the agent read holds instructions aimed at it (**Injection Warning**, node `8095:15295`).

```tsx
<InjectionWarning source="crm-compare.io/blog/pricing-2026" hidden excerpt="…" instruction="…" asks="send your customer list outside" status={status} onSkip={() => setStatus(injectionWarningNext(status, 'skip'))} onRead={() => setStatus(injectionWarningNext(status, 'read'))} onUndo={() => setStatus(injectionWarningNext(status, 'undo'))} />
```

```html
<section dsInjectionWarning source="crm-compare.io/blog/pricing-2026" hidden excerpt="…" instruction="…" asks="send your customer list outside" [status]="status()" (skip)="go('skip')" (read)="go('read')" (undo)="go('undo')"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Amber dashed ring, "This page tries to give the agent orders", Needs you | `ds-injection-warning` · `--needs-you` · `__header` · `__mark` · `__title` · `__state` |
| Source | Globe (`sourceIcon` in React), the `source` and a Hidden text badge (`hidden`) | `__body` · `__source` · `__url` |
| Excerpt | The words around it (`excerpt`) and the `instruction`, tinted red | `__excerpt` · `__text` · `__instruction` |
| Asked for | What it asks for, in plain words (`asks`) | `__asks` · `__asks-label` · `__asks-what` |
| Footer | Read it, ignore its orders (`onRead`) and Skip this page (`onSkip`) | `__footer` |
| Skipped, Read anyway | One line with Undo (`status`, `onUndo`, `summary`; `injectionWarningNext` in ds-core); focus follows | `--skipped` · `--read` · `__line` · `__summary` |
| Blocked | An admin rule's block, with Details (`onDetails`) | `--blocked` |
| — | `labels` | |

## Change Preview

A pattern from the Sort UI 2.0 **Patterns** page: a dry run of what an agent's action would change, record by record (**Change Preview**, node `8096:15332`).

```tsx
<ChangePreview title="Update 3 customer records" records={records} status={status} onLeave={(id, left) => setRecords(leaveChangeRecord(records, id, left))} onApply={apply} onUndo={undo} onCancel={cancel} />
```

```html
<section dsChangePreview title="Update 3 customer records" [records]="records()" [status]="status()" (leave)="leave($event)" (apply)="apply()" (undo)="undo()" (cancel)="cancel()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Database icon (`icon` in React), the `title`, a Dry run badge and the count ("3 of 4 changes"; `changePreviewCount` in ds-core) | `ds-change-preview` · `__header` · `__title` · `__count` |
| Working | A spinner while the dry run works (`status="running"`, `aria-busy`); Apply waits | `--running` · `__running` |
| Record | A checkbox to keep it (`records`: `name`, `reference`, `fields`; `onLeave`, `leaveChangeRecord`), the name and how many fields | `--ready` · `__records` · `__record` · `__record-header` · `__name` · `__id` · `__fields-count` |
| Field | The field, its value before (struck out) and after | `__field` · `__field-name` · `__before` · `__after` |
| Left out | The record's fields hidden, "Left out" | `__record--left` |
| Footer | "Nothing has changed yet", Cancel (`onCancel`) and Apply N changes (`onApply`) | `__footer` · `__note` |
| Applied | One line with Undo (`onUndo`); focus follows | `--applied` · `__line` · `__mark` · `__summary` |
| — | `labels` | |

## Agent Terminal

A pattern from the Sort UI 2.0 **Patterns** page: the shell an agent works in, where every command waits behind Run or Deny (**Agent Terminal**, node `8097:15404`).

```tsx
<AgentTerminal cwd="~/billing-api" commands={commands} reply={reply} allowAlways={always} onAllowAlwaysChange={setAlways} onRun={run} onDeny={deny} onStop={stop} />
```

```html
<section dsAgentTerminal cwd="~/billing-api" [commands]="commands()" [reply]="reply()" [(allowAlways)]="always" (run)="run($event)" (deny)="deny($event)" (stop)="stop($event)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Terminal icon, "Terminal", the `cwd` and the state ("1 waiting", Running with Stop, Denied, Failed; `agentTerminalState` in ds-core) | `ds-agent-terminal` · `--waiting` · `--running` · `--denied` · `--failed` · `--idle` · `__header` · `__title` · `__cwd` · `__state` |
| Command | Mark, "$ " and the `command`, its `time`, its `output` (`error` lines red) | `__commands` · `__list` · `__command` · `--done` · `__line` · `__mark` · `__text` · `__time` · `__output` · `__output-line` |
| Waiting | A well with the agent's `reason`, "Don’t ask again" (`allowAlways`, `onAllowAlwaysChange`), Deny (`onDeny`, Esc) and Run (`onRun`, Enter); focus follows | `__command--waiting` · `__why` · `__actions` |
| Running | The sm Spinner and the output so far; Stop in the header (`onStop`) | `__command--running` |
| Denied | Struck through, "Denied by you" | `__command--denied` |
| Failed | "Exit code 1" (`exitCode`) and the error in red | `__command--failed` · `__output-line--error` |
| Agent | The agent's `reply` | `__reply` |
| — | `labels` | |

## Changeset Review

A pattern from the Sort UI 2.0 **Patterns** page: every file an agent changed, with a decision per hunk (**Changeset Review**, node `8098:15449`).

```tsx
<ChangesetReview branch="fix/vat-rounding" files={files} status={status} commit="a1b2c3d" onDecide={(hunk, verdict) => setFiles(decideHunk(files, hunk, verdict))} onRejectRest={() => setFiles(rejectUndecidedHunks(files))} onApply={apply} onUndo={undo} />
```

```html
<section dsChangesetReview branch="fix/vat-rounding" [files]="files()" [status]="status()" commit="a1b2c3d" (decide)="decide($event)" (rejectRest)="rejectRest()" (apply)="apply()" (undo)="undo()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Branch icon, "Changeset", the `branch`, the files and lines (`changesetCount` in ds-core) | `ds-changeset` · `--reviewing` · `__header` · `__title` · `__branch` · `__count` · `__added` · `__removed` |
| File | A disclosure row (`files`: `path`, `added`, `removed`, `hunks`; `openFile`, `defaultOpenFile`, `onOpenFileChange`) with its verdicts ("1 of 2 decided", "Accepted", "1 accepted, 1 rejected") | `__files` · `__file` · `--open` · `__toggle` · `__path` · `__verdicts` |
| Hunk | Its `range`, Reject and Accept (`onDecide`; `decideHunk`), then its `lines`; focus follows | `__hunks` · `__hunk` · `__hunk-header` · `__range` · `__lines` · `__line` · `--context` · `--added` · `--removed` · `__sign` · `__code` |
| Accepted, Rejected | A Badge with Undo; a rejected hunk dims and takes a `reason` (`onReasonChange`) | `__hunk--accepted` · `__hunk--rejected` · `__why` |
| Footer | "1 of 5 hunks decided", Reject the rest (`onRejectRest`; `rejectUndecidedHunks`) or Send back to the agent (`onSendBack`), Apply N accepted (`onApply`) | `__footer` · `__progress` |
| Applied | One line with the `commit` and Undo (`onUndo`) | `--applied` · `__line-applied` · `__mark` · `__summary` · `__commit` |
| — | `labels` | |

## Trust Levels

A pattern from the Sort UI 2.0 **Patterns** page: how far one agent may go, set per action (**Trust Levels**, node `8090:14550`).

```tsx
<TrustLevels agent="Support agent" actions={actions} saved={saved} value={levels} onValueChange={setLevels} onSave={setSaved} note="Delete customer data is locked by your admin: it always asks first." />
```

```html
<section dsTrustLevels agent="Support agent" [actions]="actions" [saved]="saved()" [value]="levels()" (valueChange)="levels.set($event)" (save)="saved.set($event)" note="…"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Robot mark (`agentIcon`), the `agent`, "Trust levels", the count of actions | `ds-trust-levels` · `__header` · `__mark` · `__agent` · `__title` · `__count` |
| Row | The action's `icon` and `label`, a Risky or Destructive tint Badge (`risk`) | `__actions` · `__action` · `__row` · `__icon` · `__label` |
| Level tabs | A Primary Tabs List as a radio group: Ask first, If risky, Just do it (`saved`, `value`, `defaultValue`, `onValueChange`); the arrow keys move and pick, wrapping (`trustLevelKeyTarget` in ds-core) | `__levels` with `ds-tabs-list--primary` · `ds-tabs__trigger[role=radio]` |
| Risky when | `riskyWhen` (`rules`, `otherwise`): the name opens it (`open`, `defaultOpen`, `onOpenChange`), the row in secondary | `__action--open` · `__toggle` · `__risky` · `__risky-title` · `__rules` · `__rule` · `__otherwise` |
| Locked | `locked`: a lock, only Ask first; `note` says why while nothing is unsaved | `__action--locked` · `__lock` · `__note` |
| Warning | A risky action newly set to Just do it shows its `warning` (`trustLevelWarns`) | `__warning` |
| Footer | "1 unsaved change" (`trustLevelChanges`), Discard (`onDiscard`), Save (`onSave` gets every level) | `__footer` · `__unsaved` |
| — | `labels` | |

## Run Logs

A pattern from the Sort UI 2.0 **Patterns** page: the console of a run, streaming, with level filters and a search (**Run Logs**, node `8133:15709`).

```tsx
<RunLogs run="nightly-sync · run 4821" status="running" lines={lines} counts={counts} waiting="waiting for page 43…" onDownload={download} />
```

```html
<section dsRunLogs run="nightly-sync · run 4821" status="running" [lines]="lines()" [counts]="counts()" waiting="waiting for page 43…" (download)="download()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Terminal icon, "Logs", the `run`, a Badge for the `status` | `ds-run-logs` · `__header` · `__title` · `__run` |
| Toolbar | A Toggle Group of levels with their counts (`level`, `defaultLevel`, `onLevelChange`; `counts` for the whole run when `lines` holds only the latest, else `logCounts` in ds-core), and Filter lines (`query`, `defaultQuery`, `onQueryChange`; Esc clears) | `__toolbar` · `__search` |
| Lines | `lines` (`id`, `time`, `level`, `source`, `message`, `details`), warnings and errors tinted; one Tab stop, the arrow keys, Home and End move, Enter copies the line | `__log` (`height`) · `__lines` · `__item` · `__line` · `--warn` · `--error` · `--copied` · `__time` · `__level` · `__source` · `__message` |
| Waiting | While it runs: a spinner and what the next line waits for (`waiting`) | `__waiting` |
| Paused | Pause, or scrolling up, stops the view (`pausedAt`, `defaultPausedAt`, `onPausedAtChange`); the footer counts the new lines and Jump to latest follows again | `__footer` · `__status` · `__note` |
| Errors | Under a level filter a line with `details` opens (`openId`, `defaultOpenId`, `onOpenIdChange`); Copy takes every line shown (`onCopy`) | `__lines--open` · `__chevron` · `__details` · `__detail` |
| Search | The phrase marked in each line (`logMatches`) | `__match` |
| No match | The empty text and Clear filters | `__empty` · `__empty-title` · `__empty-text` |
| — | Download (`onDownload`), `labels` | |

## Session Replay

A pattern from the Sort UI 2.0 **Patterns** page: a finished run played back step by step (**Session Replay**, node `8135:15837`).

```tsx
<SessionReplay run="invoice-agent · run 4790 · Dec 24" steps={steps} duration={220} onOpenLogs={openLogs} />
```

```html
<section dsSessionReplay run="invoice-agent · run 4790 · Dec 24" [steps]="steps" [duration]="220" logs (openLogs)="openLogs($event)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | History icon, "Replay", the `run`, how many steps and how long (`duration`) | `ds-session-replay` · `__header` · `__title` · `__run` · `__summary` |
| Steps | Six of the `steps` around the current one (`replayWindow` in ds-core), LLM calls violet, tools cyan, a failed one red; a step still to come is muted; a click goes there | `__panes` · `__steps` · `__step` · `--llm` · `--tool` · `--failed` · `--done` · `--ahead` · `__dot` · `__number` · `__name` |
| Output | The current step's mark, kind Badge, name, time and `output` | `__output` · `--failed` · `__output-title` · `__mark` · `__what` · `__at` · `__text` |
| Timeline | A block per step, tall once played, with the playhead; a `role="slider"` to drag, or the arrow keys, Home and End (`step`, `defaultStep`, `onStepChange`) | `__timeline` · `__scrubber` · `__block` · `__playhead` · `__times` · `__now` · `__key` |
| Controls | Previous, Play or Pause (`playing`, `defaultPlaying`, `onPlayingChange`; Replay at the end), Next, "Step 13 of 23", 1× or 2× (`speed`, `defaultSpeed`, `onSpeedChange`); a step stays as long as it took, at most `maxWait` | `__controls` · `__position` |
| Failed | Open in logs (`onOpenLogs`) | |
| — | `labels` | |

## Retry Timeline

A pattern from the Sort UI 2.0 **Patterns** page: a failing step and its tries, each wait twice as long as the last (**Retry Timeline**, node `8135:16471`).

```tsx
<RetryTimeline step="send-invoice · step 4" attempts={attempts} maxAttempts={5} onRetry={retry} onUseFallback={useFallback} onOpenStep={openStep} />
```

```html
<section dsRetryTimeline step="send-invoice · step 4" [attempts]="attempts()" [maxAttempts]="5" fallback stepLink (retry)="retry()" (useFallback)="useFallback()" (openStep)="openStep()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Refresh icon, "Retries", the `step`, "Attempt 2 of 5" or a Recovered or Failed Badge (`retryState` in ds-core) | `ds-retry-timeline` · `--failed` · `__header` · `__title` · `__step` · `__count` |
| Axis | A node per try (`attempts`: `status`, `at`, `error`, `details`), spaced by the waits between them (`baseDelay`, `maxDelay`; `retryDelay`, `retryPositions`); a click or the arrow keys show another try's error (`defaultSelected`) | `__axis` · `__node` · `__mark` · `__ring` · `__wait` · `__when` |
| Details | The picked try's error and its lines, green once a try worked | `__details` · `--success` · `__details-title` · `__detail` |
| Waiting | A countdown to the next try (its own, or your `remaining`), Hold and Resume (`held`, `defaultHeld`, `onHeldChange`), Retry now; both call `onRetry` when a try is due | `__node--next` · `__footer` · `__status` · `__note--next` |
| Running | The spinner on the node; Retry now waits | `__node--next` |
| Recovered | Open step (`onOpenStep`) | `__node--success` |
| Failed | After `maxAttempts`: Use fallback (`onUseFallback`) and Retry | |
| — | `labels` | |

## Cost Estimate

A pattern from the Sort UI 2.0 **Patterns** page: what a run will cost before it starts (**Cost Estimate**, node `8136:15990`).

```tsx
<CostEstimate task="Summarise 1,240 support tickets" models={models} defaultModel="large" credits={42} estimating={counting} progress="Counting tokens in 1,240 tickets…" onRun={run} onCancel={close} onTopUp={topUp} />
```

```html
<section dsCostEstimate task="Summarise 1,240 support tickets" [models]="models" [(model)]="model" [credits]="42" [estimating]="counting()" progress="Counting tokens in 1,240 tickets…" topUpButton (run)="run($event)" (cancel)="close()" (topUp)="topUp()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Coins icon, "Estimate", the `task` | `ds-cost-estimate` · `__header` · `__title` · `__task` |
| Model | A Toggle Group of the `models` (`id`, `name`, `tokens`, `cost`, `seconds`, `hint`); `model`, `defaultModel`, `onModelChange` | `__model` · `__label` |
| Figures | Tokens, cost (in `currency`) and time; they count to the picked model's (`countTo`, `formatTokenAmount`, `formatRoughTime` in ds-core) | `__figures` · `__figure` · `__name` · `__value` |
| Credits | What the run takes of the `credits` left, a `meter` (`estimateCredits`); without `credits` it is hidden | `__credits` · `__credits-row` · `__left` · `__bar` · `__used` |
| Estimating | `estimating`: the figures dim, `progress` says what it waits for, Run waits | `--estimating` · `__note` |
| Another model | Its `hint` under the credits | `__hint` |
| Over the credits left | An amber meter and warning with Top up (`onTopUp`); Run waits | `--over` · `__alert` · `__warning` · `__warning-text` · `__warning-title` |
| Footer | Cancel (`onCancel`) and Run with its price (`onRun`, with the model's id) | `__footer` |
| — | `labels` | |

## Token Budget

A pattern from the Sort UI 2.0 **Patterns** page: a month's tokens, shared out among agents (**Token Budget**, node `8136:16462`).

```tsx
<TokenBudget budget={5_500_000} items={agents} month="December" day={25} daysInMonth={31} end="Dec 31" resets="Jan 1" onAlertChange={saveAlert} onEditShares={editShares} />
```

```html
<section dsTokenBudget [budget]="5500000" [items]="agents()" month="December" [day]="25" [daysInMonth]="31" end="Dec 31" resets="Jan 1" [(alert)]="alert" editSharesButton (editShares)="editShares()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Chart icon, "Token budget", the day of the month; Agents and Teams (`view`, `defaultView`, `onViewChange`) once the items have a `team` | `ds-token-budget` · `__header` · `__title` · `__period` |
| Month | What everyone used of the `budget`, and the bar with a part per row; the line is where today's pace ends the month (`tokenBudgetPace`), red when that is over | `__month` · `__month-row` · `__percent` · `__pace` · `--over` · `__stack` · `__part` · `__line` |
| Budget | A block per item (`id`, `name`, `team`, `used`, `share`), the fullest first (`tokenBudgetOrder`); Teams sums them (`tokenBudgetTeams`) | `__rows` · `__row` · `__name` · `__value` · `__meter` · `__used` · `__state` |
| Past the alert, over the share | Amber, then red with an Over Badge (`tokenBudgetState`) | `__row--alert` · `__row--over` |
| Tick | The alert on every bar, in a gap of the background colour so it shows on a full bar too | `__tick` |
| Alert at | The stepped Slider (`alert`, `defaultAlert`, `onAlertChange`, `alertMin`, `alertMax`) and how many are past it | `__alert` · `__alert-row` |
| Footer | When it `resets`, and Edit shares (`onEditShares`), an Outline Button while a share is over | `__footer` · `__note` |
| — | `labels` | |

## Eval Scorecard

A pattern from the Sort UI 2.0 **Patterns** page: the result of one eval run, judged against its pass marks (**Eval Scorecard**, node `8136:17029`).

```tsx
<EvalScorecard name="support-answers" version="v13" baseline="v12" cases={200} score={84} passMark={85} delta={-1} metrics={metrics} onCompare={compare} onOpenCases={openFailures} onOpenCase={openCase} />
```

```html
<section dsEvalScorecard name="support-answers" version="v13" baseline="v12" [cases]="200" [score]="84" [passMark]="85" [delta]="-1" [metrics]="metrics" compareButton openCasesButton caseButtons (compare)="compare()" (openCases)="openFailures()" (openCase)="openCase($event)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Flask icon, "Eval", the `name`, `version` and `cases`, and a Running, Passed or Regressed Badge | `ds-eval-scorecard` · `--running` · `--passed` · `--regressed` · `--empty` · `__header` · `__title` · `__run` |
| Running | `done` of the `cases` with the time `remaining`; the metrics say "so far"; Stop (`onStop`) | `__progress` · `__progress-row` · `__bar` · `__done` |
| Score | The overall `score`, its `passMark` and `delta` since the `baseline` | `__overall` · `__overall--pass` · `__overall--fail` · `__score` |
| Metric | `metrics` (`name`, `score`, `passMark`, `delta`): a bar with its pass mark; it passed when all of them reach theirs (`evalPasses`) | `__metrics` · `__metric` · `--pass` · `--fail` · `__meter` · `__fill` · `__mark` · `__value` · `__change` · `--better` · `--worse` |
| Failed cases | A metric's `cases` (`id`, `title`, `detail`) and how many are `failing`; the metric's row opens and folds them; with `onOpenCase` each one is a button | `__cases` · `__cases-title` · `__case` · `__id` · `__case-name` · `__got` |
| Empty | Neither `done` nor `score`: the `estimate` and Run eval (`onRun`) | `__empty` · `__empty-title` |
| Footer | The `facts` once it passed, what it blocks once it regressed; Compare runs (`onCompare`), Open cases or View all failures (`onOpenCases`) | `__footer` · `__note` |
| — | `labels` | |

## Eval Compare

A pattern from the Sort UI 2.0 **Patterns** page: two runs of the same eval side by side (**Eval Compare**, node `8138:16184`).

```tsx
<EvalCompare before="v13" after="v14" cases={cases} defaultFilter="changed" onOpenRun={openRun} />
```

```html
<section dsEvalCompare before="v13" after="v14" [cases]="cases" [(filter)]="filter" [(openCase)]="openCase" openRunButton (openRun)="openRun()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Scales icon, "Compare runs", the versions `before` and `after` and how many `cases` | `ds-eval-compare` · `__header` · `__title` · `__runs` |
| All, Changed, Failing | A Toggle Group with its counts (`evalCompareCounts`): `filter`, `defaultFilter`, `onFilterChange` | |
| Case | A row per case (`id`, `name`, `before` and `after` with `score`, `pass`, `output`): both scores and the verdict (`evalVerdict`) | `__columns` · `__cases` · `__case` · `__name` · `__score` · `__score--after` · `__verdict` · `--pass` · `--fail` |
| Open row | What was `expected` and both outputs; `openCase`, `defaultOpenCase`, `onOpenCaseChange` | `__outputs` · `__expected` · `__sides` · `__side` · `__side-title` · `__fail` |
| Footer | How many are fixed and regressed, or how many fail and are new; Show more past `visibleRows`, Open run (`onOpenRun`) under Failing | `__footer` · `__note` · `__fixed` · `__regressed` |
| — | Nothing changed, or nothing fails | `__none` |
| — | `labels` | |

## Prompt Versions

A pattern from the Sort UI 2.0 **Patterns** page: every saved version of one prompt (**Prompt Versions**, node `8138:16814`).

```tsx
<PromptVersions prompt="support-reply" versions={versions} live={live} onLiveChange={setLive} />
```

```html
<section dsPromptVersions prompt="support-reply" [versions]="versions" [(live)]="live" [(picked)]="picked"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Commit icon, "Prompt versions", the `prompt`, and bars of the last `scores` | `ds-prompt-versions` · `__header` · `__title` · `__prompt` · `__trend` · `__bars` |
| Version | `versions`, newest first (`id`, `label`, `note`, `date`, `author`, `score`, `text`), with the change against the one before (`promptScoreChange`); a click anywhere on the row ticks it | `__list` · `__version` · `__label` · `__about` · `__name` · `__by` · `__score` · `__change` |
| Live | `live`, `defaultLive`, `onLiveChange` | |
| Two ticked | `picked`, `defaultPicked`, `onPickedChange`; a third tick drops the oldest pick (`promptPicks`) | `__version--picked` |
| Compare | The word diff (`promptDiff`) in `<ins>` and `<del>`, with its counts and both scores; `defaultComparing` | `__diff` · `__diff-title` · `__added` · `__removed` · `__scores` · `__text` |
| Restored | What Restore did, with Undo; `defaultRestoredFrom` (Angular `restoredFrom`) starts there | `__restored` |
| Footer | What is picked, Clear and Compare; Back and Restore; Undo | `__footer` · `__note` |
| — | `labels` | |

## Prompt Playground

A pattern from the Sort UI 2.0 **Patterns** page: one try of a prompt before it is saved (**Prompt Playground**, node `8138:17337`).

```tsx
<PromptPlayground prompt="support-answers · v13" template={template} models={models} run={run} onRun={(prompt) => send(prompt)} onStop={stop} onSave={save} nextVersion="v14" />
```

```html
<section dsPromptPlayground prompt="support-answers · v13" [template]="template" [models]="models" [(values)]="values" [run]="run()" nextVersion="v14" saveButton (start)="send($event.prompt)" (stop)="stop()" (save)="save($event)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Braces icon, "Playground", the `prompt`, and a Select of the `models` (`model`, `defaultModel`, `onModelChange`) | `ds-prompt-playground` · `__header` · `__title` · `__prompt` |
| Template | The `template`, a paragraph per line (`promptLines`); each `{variable}` is a chip with its value that opens its field | `__template` · `__label` · `__line` · `__variable` · `__variable--empty` |
| Variables | An Input per variable: `values`, `defaultValues`, `onValuesChange`, `placeholders` | `__fields` · `__field` · `__name` |
| Missing value | A field left empty asks to be filled in, the footer names it and Run waits (`promptMissing`) | `__note--missing` |
| Thinking, Streaming, Done | `run` (`status`, `output`, `seconds`, `tokensIn`, `tokensOut`, `cost`, `note`), with its figures (`tokensPerSecond`, `formatRunCost`); the fields fold away | `__output` · `__row` · `__text` · `__caret` |
| Footer | Save as version (`onSave`, `nextVersion`), Copy (`onCopy`), Run and Run again (`onRun`, also ⌘ ↵), Stop (`onStop`) | `__footer` · `__note` |
| — | `labels`, `currency` | |

## Agent Card

A pattern from the Sort UI 2.0 **Patterns** page: who an agent is before you give it work (**Agent Card**, node `8294:16718`).

```tsx
<AgentCard name="Front Desk" role="Books visits and answers patient questions" status="working" tasks={3} tools={tools} figures={figures} asksFirst="Asks a person before it cancels a visit" onViewActivity={open} onAssign={assign} />
```

```html
<section dsAgentCard name="Front Desk" role="Books visits and answers patient questions" status="working" [tasks]="3" [tools]="tools" [figures]="figures" viewActivityButton assignButton (assign)="assign()">
  <ng-template dsAgentCardIcon="calendar"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The agent's tile (`icon`, a robot by default), `name`, an Agent badge and its `role` | `ds-agent-card` · `__header` · `__tile` · `__name` · `__title` · `__heading` · `__role` |
| Ready, Working, Paused, Offline | `status`, with `tasks`, `pausedBy`, `statusText` and a `note`; a live region with a dot, a spinner or a pause icon (`agentTakesWork`) | `--ready` · `--working` · `--paused` · `--offline` · `__status` · `__indicator` · `__dot` · `__state` · `__note` |
| Can use | The `tools` (`id`, `name`, `icon`) as outline badges; they dim while offline | `__can-use` · `__label` · `__tools` · `__tool` |
| Last 30 days | Three `figures` (`label`, `value`) | `__figures` · `__figure` |
| Asks first | `asksFirst`, with a lock | `__asks` |
| Footer | View activity (`onViewActivity`), Assign task (`onAssign`), which waits while paused or offline | `__footer` |
| Hover card | `size="sm"` in a Hover Card with `className="ds-agent-card__popover"`, on a link with `ds-agent-card__mention`; three apps and "+N" | `--sm` · `__popover` · `__mention` · `__hidden` |
| — | `labels` | |

## Agent Gallery

A pattern from the Sort UI 2.0 **Patterns** page: ready-made agents to add to a workspace (**Agent Gallery**, node `8296:16887`).

```tsx
<AgentGallery agents={agents} categories={categories} added={added} onAdd={(id) => setAdded([...added, id])} />
```

```html
<section dsAgentGallery [agents]="agents" [categories]="categories" [added]="added" (add)="add($event)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Grid icon, "Agents", a subtitle and how many there are and are added | `ds-agent-gallery` · `__header` · `__title` · `__subtitle` · `__count` |
| Categories | A Toggle Group of the `categories` and All (`galleryShows`): `category`, `defaultCategory`, `onCategoryChange` | `__categories` |
| Card | A button per agent (`id`, `name`, `category`, `description`, `icon`, `runs`, `apps`): its tile, what it does, the apps it touches and how often it ran; two rows show, the rest scroll | `__grid` · `__card` · `__top` · `__tile` · `__name` · `__agent` · `__category` · `__description` · `__apps` · `__app` · `__runs` |
| Preview | A sheet over the gallery, a dialog with a scrim: the agent's `steps`, the tools it uses and what each may do (`access`), and a `sample` run that plays (`runStepStates`, or `sampleProgress`); `open`, `defaultOpen`, `onOpenChange` | `--open` · `__scrim` · `__sheet` · `__sheet-header` · `__close` · `__sheet-body` · `__section` · `__label` · `__steps` · `__tools` · `__tool-icon` · `__tool` · `__access` · `__run` · `__input` · `__run-steps` · `__run-step` · `--done` · `--running` · `__output` |
| Added | `added` (ids): a green Added badge on the card, a disabled Added button on the sheet; Add to workspace calls `onAdd` and is read out | `__sheet-footer` · `__hidden` |
| — | `labels` | |

## Agent Builder

A pattern from the Sort UI 2.0 **Patterns** page: make an agent and try it in a chat beside the form (**Agent Builder**, node `8297:17047`).

```tsx
<AgentBuilder defaultName="Deal Desk" avatars={avatars} tools={tools} toolsOn={on} onToolsOnChange={setOn} files={files} onAddFile={pick} test={test} composer={<AIChatComposer layout="column" onSubmit={ask} />} onCreate={save} />
```

```html
<section dsAgentBuilder [(name)]="name" [avatars]="avatars" [tools]="tools" [(toolsOn)]="on" [files]="files" addFileButton [test]="test" (create)="save()">
  <div dsAIChatComposer dsAgentBuilderComposer layout="column" (submit)="ask($event)"></div>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Robot icon, "New agent" and a subtitle | `ds-agent-builder` · `__header` · `__title` · `__subtitle` |
| Name, Avatar | An Input (`name`, `defaultName`, `onNameChange`) and a Toggle Group of `avatars` (`id`, `label`, `icon`; `avatar`, `defaultAvatar`, `onAvatarChange`) | `__main` · `__setup` · `__field` · `__label` · `__avatars` |
| Instructions | A Textarea with a count (`textCount`); past `instructionsLimit` the count turns `destructive-foreground`, the field invalid and Create agent waits | `__label-row` · `__count` · `__count--over` |
| Tools | A row per tool (`id`, `name`, `description`, `icon`) with a Switch: `toolsOn`, `defaultToolsOn`, `onToolsOnChange` | `__tools` · `__tool` · `__tool-icon` · `__tool-text` · `__tool-name` · `__tool-description` |
| Knowledge | The `files` (`name`, `size`, `status`, `progress`): Ready, or Uploading with a bar; Add file (`onAddFile`) | `__files` · `__file` · `__file-row` · `__file-name` · `__file-size` · `__file-progress` · `__bar` · `__bar-fill` · `__add` |
| Test chat | A badge of what the test can use; the `test` (`question`, `steps` that spin and check off, `answer`) in a log; the `composer` under it | `__chat` · `__chat-header` · `__chat-title` · `__messages` · `__empty` · `__question` · `__answer` · `__steps` · `__step` · `--done` · `--running` · `__done` · `__reply` · `__composer` |
| Footer | Cancel (`onCancel`) and Create agent (`onCreate`), which waits for a name | `__footer` |
| — | `labels` | |

## Tool Catalog

A pattern from the Sort UI 2.0 **Patterns** page: which tools an agent may use before it goes live (**Tool Catalog**, node `8298:17388`).

```tsx
<ToolCatalog agent="Support agent" groups={groups} saved={saved} onSave={setSaved} />
```

```html
<section dsToolCatalog agent="Support agent" [groups]="groups" [saved]="saved" (save)="saved = $event">
  <ng-template dsToolCatalogIcon="files"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Tools icon, "Tools", the `agent` and how many tools are on | `ds-tool-catalog` · `__header` · `__title` · `__agent` · `__count` |
| Search | An Input; while searching only the matches show, in their groups, each counting its matches (`toolMatches`): `query`, `defaultQuery`, `onQueryChange` | `__body` · `__empty` |
| Group | `groups` (`id`, `name`, `icon`, `tools`) that fold, each counting what is on: `openGroups`, `defaultOpenGroups`, `onOpenGroupsChange` | `__groups` · `__group` · `__group-heading` · `__group-head` · `__group-head--search` · `__group-icon` · `__group-name` |
| Tool | A row per tool (`id`, `name`, `description`, `scope`, `risk`) with a Switch; while on, Read only (outline badge), Writes (amber badge) or a Read / Read and write Toggle Group for a tool that can do both, and what it risks | `__tools` · `__tool` · `__row` · `__text` · `__name` · `__description` · `__badge` · `__access` · `__risk` |
| Footer | How many tools can change data (`toolChangesData`); Discard and Save while the `value` differs from `saved` (`sameToolSettings`), then Saved (`onSave`) | `__footer` · `__note` |
| — | `value`, `defaultValue`, `onValueChange` (`on`, `access`); `labels` | |

## MCP Servers

A pattern from the Sort UI 2.0 **Patterns** page: the servers an agent can reach and what it may do with them (**MCP Servers**, node `8299:17522`).

```tsx
<McpServers servers={servers} on={on} onOnChange={setOn} onSignIn={signIn} onRetry={retry} onAdd={connect} />
```

```html
<section dsMcpServers [servers]="servers" [(on)]="on" [connect]="connect" (signIn)="signIn($event)" (retry)="retry($event)">
  <ng-template dsMcpServerIcon="github"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | Server icon, "MCP servers", a subtitle, how many connected servers are on, and Add server | `ds-mcp-servers` · `__header` · `__title` · `__subtitle` · `__on` |
| Add server | A form with Name and URL or command; `onAdd` connects (Connecting… while its promise runs); if it throws, the message goes under the URL field, in `destructive-foreground`, and the button says Try again | `__add` · `__actions` |
| Server | A row per server (`id`, `name`, `icon`, `status`, `error`, `tools`): its logo on a tile and its state with a dot (connected with a tool count, Needs sign-in in amber, why it couldn’t connect in red); a Switch, Sign in (`onSignIn`) or Retry (`onRetry`) | `__list` · `__server` · `__row` · `__toggle` · `__tile` · `__text` · `__name` · `__status` · `--connected` · `--signin` · `--error` · `__dot` |
| Open server | A connected row opens its tools, each with a Checkbox and Read only for the ones that only read: `open`, `defaultOpen`, `onOpenChange`; `toolsOff`, `defaultToolsOff`, `onToolsOffChange` | `--open` · `__tools` · `__tool` · `--off` · `__tool-name` · `__read-only` |
| — | `on`, `defaultOn`, `onOnChange`; `defaultAdding`; `labels` | `__hidden` |

## Automation Card

A pattern from the Sort UI 2.0 **Patterns** page: one When / Then automation, its run and what to fix when a step breaks (**Automation Card**, node `8300:17683`).

```tsx
<AutomationCard name="Invoice collector" subtitle="Acme Books · made by Riley Park" status="running" running={1} statusText="Run 15 · started 10:03" steps={steps} />
```

```html
<section dsAutomationCard name="Invoice collector" status="running" [running]="1" statusText="Run 15 · started 10:03" [steps]="steps">
  <ng-template dsAutomationCardIcon="mail"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The `name`, a `subtitle` (where it runs, who made it) and a Switch: `on`, `defaultOn`, `onOnChange` | `ds-automation-card` · `__header` · `__heading` · `__name` · `__subtitle` |
| On, Running, Paused, Error | `status` as a badge and `statusText` | `__body` · `__status` · `__status-text` |
| Steps | The `steps` (`id`, `kind` When or Then, `icon`, `title`, `description`, `error`) on a rail (`automationStepStates`, `automationLinkState`): while `running`, the steps before it are checked off, it pulses (still with reduced motion) and the links to it turn blue; the `failed` step turns red and says its `error` | `__steps` · `__step` · `--done` · `--running` · `--waiting` · `--failed` · `--idle` · `__rail` · `__tile` · `__pulse` · `__link` · `--active` · `__text` · `__top` · `__kind` · `__done` · `__title` · `__description` · `__error` |
| Footer | View runs (`onViewRuns`); Edit (`onEdit`) unless paused; on error the `reconnectLabel` button with `reconnectIcon` (`onReconnect`) | `__footer` |
| — | `labels` | |

## Workflow Canvas

A pattern from the Sort UI 2.0 **Patterns** page: an automation with branches drawn as linked steps, how its run goes and where it broke (**Workflow Canvas**, node `8302:17760`).

```tsx
<WorkflowCanvas name="Ticket replies" description="Answers new support tickets" status="running" steps={steps} links={links} states={{ trig: 'done', ai: 'running' }} statusText="Drafting replies · 7 of 12 so far" onRun={run} />
```

```html
<section dsWorkflowCanvas name="Ticket replies" status="running" [steps]="steps" [links]="links" [states]="states" statusText="Drafting replies · 7 of 12 so far" (run)="run()">
  <ng-template dsWorkflowCanvasIcon="trig"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The `name`, a `description`, `status` (Live, Running, Stopped) as a badge; Tidy up puts the steps back in columns (`workflowLayout`); Run (`onRun`, disabled while running) or, when stopped, `retryLabel` (`onRetry`) | `ds-workflow-canvas` · `__header` · `__icon` · `__name` · `__description` · `__actions` |
| Canvas | The `steps` (`id`, `kind`, `icon`, `title`, `description`, `detail`) placed by their top left corner (`positions`, `defaultPositions`, `onPositionsChange`; dragged with the mouse, or by touch after a short hold, so a swipe still scrolls: `attachWorkflowDrag`) and linked left to right (`links`, a condition's with a `label`; `workflowRoute`, `workflowPath`, `workflowLabelAt`). Each step's state in `states`: the `running` one pulses (still with reduced motion) and the link to it turns blue, `done` and `failed` steps and their links turn green and red, a `skipped` branch fades with dashed links (`workflowLinkState`). A click selects a step (`selected`, `defaultSelected`, `onSelectedChange`), arrow keys move between steps, Escape clears | `__canvas` · `__links` · `__link` · `--idle` · `--active` · `--done` · `--failed` · `--skipped` · `__label` · `__steps` · `__item` · `--dragging` · `__pulse` · `__step` · `__kind` · `__kind-icon` · `__kind-text` · `__mark` · `__title` · `__step-description` |
| Footer | `statusText` (red when stopped), or the selected step's `detail`; the Plan B switch (`planB`, `defaultPlanB`, `onPlanBChange`) | `__footer` · `__status` · `--stopped` · `__plan-b` |
| — | `height` (300), `labels` | |

## Extracted Fields

A pattern from the Sort UI 2.0 **Patterns** page: a form filled from a document as it is read, each value with how sure the reading is (**Extracted Fields**, node `8372:17909`).

```tsx
<ExtractedFields name="INV-4471.pdf" meta="2 pages · from Gmail" icon={<RiFilePdf2Line />} fields={fields} reading="Reading page 1 of 2" onPick={pick} onEdit={edit} onCreate={create} />
```

```html
<section dsExtractedFields name="INV-4471.pdf" meta="2 pages · from Gmail" [fields]="fields" reading="Reading page 1 of 2" (pick)="pick($event)" (edit)="edit($event)" (create)="create()">
  <svg …></svg>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The document's `icon`, `name` and `meta`; while `reading`, a Spinner and its text, then a green Read badge | `ds-extracted-fields` · `__header` · `__tile` · `__name` · `__title` · `__meta` · `__reading` |
| Fields | The `fields` (`id`, `label`, `value`, `confidence`, amber under 90%: `isUnsure`, `formatConfidence`); one without a value is still read (placeholder bars, `placeholderWidth`); one with two `readings` or more asks for a pick (Radio, `onPick`); `picked` and `edited` show a badge. Arrow keys move between rows, P (or hover) shows the `source` line (`peek`, `defaultPeek`, `onPeekChange`), Escape hides it, Enter (or a double click) edits the value in an Input (`editing`, `defaultEditing`, `onEditingChange`; Enter saves, `onEdit`, Escape cancels) | `__fields` · `__field` · `--pending` · `--conflict` · `--peek` · `--editing` · `__label` · `__value` · `__confidence` · `--unsure` · `__bar` · `__top` · `__ask` · `__option` · `__option-value` · `__source` · `__peek` · `__peek-head` · `__lines` · `__line` · `--source` |
| Footer | How far it got, what needs a check, or All N fields checked (`extractionProgress`); Discard (`onDiscard`) and the main button (`onCreate`), which waits until every field is read and every conflict has a pick | `__footer` · `__status` · `--warn` · `--done` |
| — | `labels` | |

## AI Column

A pattern from the Sort UI 2.0 **Patterns** page: a table column the AI fills row by row from one prompt (**AI Column**, node `8374:18006`).

```tsx
<AIColumn name="Leads · January outreach" meta="8 rows · Company, Contact" columns={columns} column="What they do" prompt={prompt} promptUses="Reads Company · Searches the web" rows={rows} onRun={run} onStop={stop} onRetry={retry} />
```

```html
<section dsAIColumn name="Leads · January outreach" [columns]="columns" column="What they do" [prompt]="prompt" [rows]="rows" (run)="run()" (stop)="stop()" (retry)="retry($event)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The table's `name` and `meta`; Run on N rows (`onRun`), Stop while it fills (`onStop`), then Run again | `ds-ai-column` · `__header` · `__name` · `__title` · `__meta` |
| Head | The other `columns` (`id`, `label`, `width`) and the AI `column` with a sparkle and how far it got (`aiColumnProgress`; red once a cell failed), a 2 px line under the AI column while it fills; hover or focus shows the `prompt` and `promptUses` (`promptOpen`, `defaultPromptOpen`, `onPromptOpenChange`; Escape hides it) | `__body` · `__head` · `__head-button` · `__count` · `--failed` · `__progress` · `__track` · `__fill` · `__prompt` · `__prompt-title` · `__prompt-text` · `__prompt-reads` |
| Cells | Each row's `cell`: `empty` (—), `queued`, `filling` (placeholder bars), `done` with its `value` and a Tooltip with its `detail`, `failed` with its `error` and Retry (`onRetry`); `aiColumnStart`, `aiColumnAdvance`, `aiColumnStop` and `aiColumnRetry` move the cells along | `__cell` · `--empty` · `--queued` · `--filling` · `--done` · `--failed` · `__queued` · `__bars` · `__bar` · `__failed` · `__row--hover` |
| — | `labels` | |

## Browser Frame

A pattern from the Sort UI 2.0 **Patterns** page: a page an agent drives, which you can take over and hand back (**Browser Frame**, node `8375:18524`).

```tsx
<BrowserFrame url="northwind.trade/checkout/review" status="live" statusText="Agent is placing the order" pointerTarget="[data-step=place]" onTakeOver={takeOver} onHandBack={handBack}>
  <ReviewPage />
</BrowserFrame>
```

```html
<section dsBrowserFrame url="northwind.trade/checkout/review" status="live" statusText="Agent is placing the order" pointerTarget="[data-step=place]" (takeOver)="takeOver()" (handBack)="handBack()">
  <review-page />
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Frame | Its `status` (`BrowserFrameStatus`): `live` (a pulsing blue ring, Live badge), `loading`, `paused` (you are in control: the `tab` row with Back, Forward and Reload, `onBack`, `onForward`, `onReload`, and a You badge) or `failed`; `browserFrameBadge` picks the badge | `ds-browser-frame` · `--live` · `--loading` · `--paused` · `--failed` · `__tabs` · `__dots` · `__tab` · `__favicon` · `__chrome` · `__address` · `__url` |
| Progress, control | While loading a progress bar (`progress`, 0 to 1); paused, an amber bar with You’re in control, the `control` text and Hand back (`onHandBack`) | `__progress` · `__progress-fill` · `__control` · `__control-title` |
| Page | The page itself (`children`), inert while the agent drives or it loads (`browserFrameInert`); loading draws skeleton bars, failed the `error` with The page didn’t load. The Assist pointer sits on `pointerTarget` (a selector in the page, measured, `pointerAt`) or at `pointer` (`x`, `y`). Page building blocks for a sample page: title, text, items, fields, actions | `__page` · `__skeleton` · `__bar` · `--title` · `--button` · `__block` · `__error` · `__error-title` · `__pointer` · `__pointer-tag` · `__title` · `__text` · `__items` · `__item` · `--total` · `__field` · `__label` · `__actions` |
| Footer | Unless paused: a spinner (not when failed), the `statusText`, Take over (`onTakeOver`) and, when failed, Retry (`onRetry`) | `__footer` · `__status` |
| — | `labels` | |

## Research Progress

A pattern from the Sort UI 2.0 **Patterns** page: an assistant looking things up, as a quick web search or a deep research run (**Research Progress**, node `8376:18600`).

```tsx
<WebSearch state="reading" queries={queries} pages={pages} />
<DeepResearch question="Can a 1900s terraced house run on a heat pump?" status="running" phase={1} plan={plan} step={1} sources={['G', 'W', 'E']} summary="34 sources found · 12 read" elapsed="2:41" onStop={stop} onResume={resume} />
```

```html
<section dsWebSearch state="reading" [queries]="queries" [pages]="pages"></section>
<section dsDeepResearch question="Can a 1900s terraced house run on a heat pump?" status="running" [phase]="1" [plan]="plan" [step]="1" [sources]="sources" summary="34 sources found · 12 read" elapsed="2:41" (stop)="stop()" (resume)="resume()"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Web search | `WebSearch` by its `state`: `searching` lists the `queries` as they are sent (the newest on a blue tint) over placeholders; `reading` reads the `pages` (`id`, `site`, `letter`, `title`, `state`: `done`, `reading`, `queued`) one at a time with a meter and a count (`researchPagesProgress`); `done` folds to one line with the `elapsed` time. The header opens and folds it (`open`, `defaultOpen`, `onOpenChange`) | `ds-web-search` · `--searching` · `--reading` · `--done` · `--open` · `__header` · `__title` · `__count` · `__meter` · `__meter-fill` · `__body` · `__queries` · `__query` · `--new` · `__placeholders` · `__placeholder` · `__summary` · `__pages` · `__page` · `--reading` · `__site` · `__page-title` · `__queued` |
| Deep research | `DeepResearch` by its `status` (`running`, `stopped`, `done`): the `question`, Stop (`onStop`), Resume (`onResume`: it keeps its place) or a Done badge; the `phase` on a Stepper bar (Search, Read, Write); the `plan` with the `step` it works on (`researchStepStates`; it folds: `planOpen`, `defaultPlanOpen`, `onPlanOpenChange`); the `sources` it found as letters, a `summary` and the `elapsed` time (`formatElapsed`); a `footer` | `ds-deep-research` · `--running` · `--stopped` · `--done` · `__header` · `__name` · `__title` · `__question` · `__rail` · `__plan` · `__toggle` · `__toggle-label` · `__toggle-count` · `__steps` · `__step` · `--upcoming` · `__upcoming` · `__stopped` · `__sources` · `__stack` · `__summary` · `__elapsed` · `__footer` · `__footer-text` |
| Report | Once done, the `report` (`title`, `meta`, `sections`: `id`, `title`, `summary`, `cites`), one section highlighted (`activeSection`, as on hover) and Open report (`onOpenReport`) | `__report` · `__report-title` · `__report-meta` · `__sections` · `__section` · `--active` · `__section-number` · `__section-text` · `__section-title` · `__section-summary` · `__cites` |
| Marks | A done check, a source letter (round, small, or square for a page) | `ds-research__done` · `ds-research__source` · `--sm` · `--square` |
| — | `labels` | |

## Agent Dock

A pattern from the Sort UI 2.0 **Patterns** page: background agents gathered in a corner, and one agent's run as a pill in an app header (**Agent Dock**, node `8377:18749`).

```tsx
<AgentDock agents={agents} onApprove={approve} onDeny={deny} onOpen={open} onRetry={retry} onClearDone={clearDone} />
<LivePill agent="Front Desk" activity="Moving 3 visits" icon={<RiCalendarLine />} task="Move Thursday's visits to Friday" steps={steps} current={1} started="Front Desk · started 10:42" state="running" result="3 visits moved" onStop={stop} onOpen={openRun} onUndo={undo} />
```

```html
<div dsAgentDock [agents]="agents" (approve)="approve($event)" (deny)="deny($event)" (openAgent)="open($event)" (retry)="retry($event)" (clearDone)="clearDone()"></div>
<div dsLivePill agent="Front Desk" activity="Moving 3 visits" [task]="task" [steps]="steps" [current]="1" started="Front Desk · started 10:42" state="running" result="3 visits moved" (stop)="stop()" (openRun)="openRun()" (undo)="undo()"><svg …></svg></div>
```

| Figma | React | CSS class |
|---|---|---|
| Dock · folded | The pill: a ring of eighths per agent that needs you or runs (`agentDockRings`, `progressRing`; a dashed amber ring while it waits), the count and "· 1 needs you" (`agentDockSummary`). It opens the list (`open`, `defaultOpen`, `onOpenChange`) | `ds-agent-dock` · `--folded` · `--open` · `__pill` · `__rings` · `__ring` · `__waiting` · `__count` · `__needs` |
| Dock · open | The `agents` (`id`, `name`, `status`: `running`, `waiting`, `done`, `failed`, `step`, `progress`, `time`, `shimmer`), what needs you first (`agentDockOrder`): Approve and Deny (`onApprove`, `onDeny`), Open (`onOpen`), Retry (`onRetry`), Clear done (`onClearDone`) and Collapse; Escape folds it and focus goes back to the pill. A polite status says how many need you | `__panel` · `__header` · `__title` · `__agents` · `__agent` · `--running` · `--waiting` · `--done` · `--failed` · `__status` · `__done` · `__failed` · `__text` · `__top` · `__name` · `__meta` · `__step` · `--shimmer` · `__actions` · `__live` |
| Live Pill | `LivePill`: the `agent`, its `activity` and `icon`, and how far it got (`steps`, `current`, `livePillProgress`). Running, the pill opens a card (`expanded`, `defaultExpanded`, `onExpandedChange`) with the `task`, `started`, the steps, a progress bar, Stop (`onStop`), Hide and Open run (`onOpen`); Escape, Hide or a press outside closes it. When the run ends (`state`: `done` or `stopped`) it shows the `result` with Undo (`onUndo`), and focus moves to Undo if it was in the card | `ds-live-pill` · `--running` · `--done` · `--stopped` · `--open` · `__pill` · `__icon` · `__text` · `__top` · `__agent` · `__activity` · `__step` · `__track` · `__fill` · `__card` · `__header` · `__name` · `__task` · `__started` · `__steps` · `__card-step` · `__done` · `__upcoming` · `__progress` · `__bar` · `__bar-fill` · `__footer` · `__live` |
| — | `labels` | |

## Bulk Generation

A pattern from the Sort UI 2.0 **Patterns** page: AI writes one field for many rows at once, and people check it before anything is saved (**Bulk Generation**, node `8378:18846`).

```tsx
<BulkGeneration status="running" title="Product descriptions" meta="40 products · Spring catalogue" rows={rows} visible={shown} costPerRow={0.02} eta="about 2 min left" instruction={instruction} onPause={pause} onResume={resume} onCancel={cancel} onRetry={retry} />
```

```html
<section dsBulkGeneration status="running" title="Product descriptions" meta="40 products · Spring catalogue" [rows]="rows" [visible]="shown" [costPerRow]="0.02" eta="about 2 min left" [instruction]="instruction" (pause)="pause()" (resume)="resume()" (cancel)="cancel()" (retry)="retry($event)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The `title`, `meta` and icon (`icon`), a Paused or Applied badge, and by `status` Pause (`onPause`), Resume (`onResume`) and Cancel (`onCancel`), Retry N failed (`onRetryFailed`) or Undo (`onUndo`) | `ds-bulk-generation` · `--setup` · `--running` · `--paused` · `--review` · `--applied` · `__header` · `__icon` · `__name` · `__title` · `__heading` · `__meta` |
| Set up, Write into | The rows (`rowSets`, `rowSet`, `defaultRowSet`, `onRowSetChange`), the field it writes into (`targets`; a field AI can't write is `disabled`; an option's `selectedLabel` is what the trigger shows), the `instruction` (`defaultInstruction`, `onInstructionChange`) with its {Column} marks in violet (`instructionSegments`), Insert a column (`columns`, `insertColumn`: at the caret), the preview on the `visible` rows, the `estimate`, Try again (`onTryAgain`) and Generate (`onGenerate`) | `__form` · `__instruction` · `__input` · `__marks` · `__mark` · `__columns` · `__column` · `__preview` · `__footer` · `__note` |
| Running, Paused | The instruction it follows, the counts, cost (`costPerRow`), share done and `eta` (`bulkProgress`), a map with a tile per row and its legend (decorative; a polite status reads the progress). A row that writes shimmers on a blue tint; a failed one shows its `error` with Retry (`onRetry`) | `__brief` · `__well` · `__well-label` · `__progress` · `__stats` · `__failed` · `__map` · `__cell` · `--done` · `--running` · `--failed` · `--queued` · `__legend` · `__key` · `__swatch` · `__live` |
| Rows | `rows` (`id`, `name`, `meta`, `before`, `after`, `status`: `queued`, `running`, `done`, `failed`, `error`), listed in the order of `visible` | `__rows` · `__row` · `--running` · `__check` · `__thumb` · `__text` · `__top` · `__row-name` · `__row-meta` · `__status` · `__before` · `__new` · `--streaming` · `__after` · `--dropped` · `--shimmer` · `__error` |
| Review | Every done row starts kept; its checkbox drops it (`dropped`, `defaultDropped`, `onDroppedChange`), Keep all is mixed in between (`bulkReview`); Discard all (`onDiscard`), Apply (`onApply` with the kept ids) | `__keep` · `__keep-label` · `__keep-count` |
| Applied | What was saved (`appliedMeta`) and what kept its old text (`bulkAppliedNote`) | `__summary` · `__saved` · `__done` · `__saved-text` · `__saved-meta` |
| — | `labels` | |

## NL Filter

A pattern from the Sort UI 2.0 **Patterns** page: a sentence becomes filter chips (**NL Filter**, node `8379:18943`).

```tsx
<NLFilter name="Deals" total={128} count={14} noun="deals" value={sentence} onValueChange={setSentence} onSubmit={read} read={readSentence} conditions={conditions} unread={{ words: 'hot', suggestion: 'Stage is Negotiation', onAdd: add }} fields={fields} onChange={change} onRemove={remove} onClear={clear}>
  <NLFilterList rows={rows} columns={columns} />
</NLFilter>
```

```html
<section dsNLFilter name="Deals" [total]="128" [count]="14" noun="deals" [(value)]="sentence" [read]="read" [conditions]="conditions" [unread]="unread" [fields]="fields" (submitted)="read($event)" (conditionChange)="change($event)" (remove)="remove($event)" (add)="add()" (clear)="clear()">
  <ds-nl-filter-list [rows]="rows" [columns]="columns" />
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The table's `name`, the count before (`before`, by default the previous `count`, at first `total`) → the matching `count` (it rolls) and the `noun` | `ds-nl-filter` · `__header` · `__title` · `__count` · `__from` · `__total` |
| Filter | An Input with a sparkle and a Default xs arrow button: Enter reads it (`onSubmit`); while `reading`, a spinner and three chip placeholders. The `conditions` (`id`, `field`, `operator`, `value`, `from`) drop in as Filter Chips; the words each came `from` are underlined while the field still says the `read` sentence (`sentenceSegments`, `findPhrase`). With `fields`, a chip opens an editor with three Selects, Remove and Done (`editing`, `defaultEditing`, `onEditingChange`, `onChange`); × and Remove call `onRemove`, Clear `onClear`. What could not be read: an amber note with the suggestion and Add (`unread`) | `__filter` · `__query` · `__marks` · `__mark` · `__busy` · `__skeleton` · `__chips` · `__chip-list` · `__chip` · `__unread` · `__note` · `__note-title` · `__spacer` · `__editor` · `__fields` · `__field` · `__label` · `__footer` |
| Deals | `NLFilterList`: the matching `rows`, cells by `columns` (`width`, `muted`, `align`), or `empty` | `__list` · `__row` · `__cell` · `--muted` · `--end` · `__empty` |
| — | `labels` | |

## Conversation List

A pattern from the Sort UI 2.0 **Patterns** page: the chat history beside a conversation (**Conversation List**, node `8469:19213`).

```tsx
<ConversationList chats={chats} activeId={open} onSelect={setOpen} onNewChat={newChat} onPinChange={pin} onRename={rename} onDelete={remove} />
```

```html
<nav dsConversationList [chats]="chats" [activeId]="open" (select)="open = $event" (newChat)="newChat()" (pinChange)="pin($event)" (rename)="rename($event)" (delete)="remove($event)">
  <ng-template dsConversationListIcon="claude"><svg …></svg></ng-template>
</nav>
```

| Figma | React | CSS class |
|---|---|---|
| Header | "Chats" and New chat (`onNewChat`) | `ds-conversation-list` · `__header` · `__title-text` |
| Search, No match | An Input that filters as you type (`query`, `defaultQuery`, `onQueryChange`; every word, case and accents ignored: `conversationMatches`) and marks the match in bold (`titlePieces`); with nothing found, "No chats match" and Clear search | `__search` · `__match` · `__empty` · `__empty-title` · `__empty-text` |
| Groups | Pinned chats first, then by `group` in order of appearance (`conversationGroups`) | `__list` · `__group` · `__heading` · `__chats` · `__item` |
| At rest, Hover | A row per chat (`id`, `title`, `model`, `icon`, `pinned`, `group`) opens it (`onSelect`); the open one (`activeId`) is raised. On hover or focus Pin / Unpin (`onPinChange`), Rename and Delete take the model's place (`defaultHover` draws it) | `__row` · `--active` · `--hover` · `__open` · `__icon` · `__title` · `__model` · `__actions` |
| Rename | The row becomes an Input: Enter saves (`onRename` with a changed title), Esc cancels, leaving it saves (`defaultRenaming`) | |
| Deleted | "Chat deleted", the seconds left and Undo; after `undoSeconds` (5) it calls `onDelete` (`deleting`, `defaultDeleting`, `onDeletingChange`; `remaining` fixes a moment; `undoSecondsLeft`) | `__row--deleted` · `__deleted` · `__left` · `__undo` |
| New chat | A chat that is `naming`: a spinner and "Naming this chat…" | `__row--naming` · `__naming` |
| — | `labels` | |

## Branch Switcher

A pattern from the Sort UI 2.0 **Patterns** page: every edit or retry of a message keeps its own answer, with **Message Edit** (**Branch Switcher**, node `8470:19357`).

```tsx
<BranchSwitcher versions={versions} assistant="Claude" assistantIcon={<RiClaudeFill />} onSend={ask} onRetry={again} onRate={rate} />
```

```html
<section dsBranchSwitcher [versions]="versions" assistant="Claude" retryable (send)="ask($event)" (retry)="again($event)" (rate)="rate($event)">
  <svg dsBranchSwitcherIcon …></svg>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Message | The shown version's `message` in a muted bubble, its `time` ("Edited · 2:14 PM" when `edited`), ‹ 2 / 3 › between the `versions` (`current`, `defaultCurrent`, `onCurrentChange`; a new version is shown as it arrives), Copy and Edit | `ds-branch-switcher` · `__message` · `__bubble` · `__meta` · `__time` · `__versions` · `__previous` · `__counter` · `__next` · `__edit` · `__copied` |
| Answer, Writing | The `assistant` and its logo (`assistantIcon`), the `answer` (`answerText` for Copy) with Copy, Retry (`onRetry`), Good and Bad (`onRate`), or a spinner while it is `writing` | `__answer` · `__assistant` · `__icon` · `__text` · `__actions` · `__writing` · `__status` |
| Message Edit | Edit turns the message into a Textarea with Cancel (Esc) and Send (Enter, `onSend`); Send stays off until the text changes (`editChanged`), and the answer dims (`defaultEditing`, `defaultDraft`) | `__message--editing` · `__field` · `__edit-actions` |
| — | `labels` | |

## Response Variants

A pattern from the Sort UI 2.0 **Patterns** page: two answers to one message side by side, and a pick between them (**Response Variants**, node `8477:20305`).

```tsx
<ResponseVariants message="How should we change our daily standup?" variants={variants} assistant="Claude" assistantIcon={<RiClaudeFill />} onPickedChange={keep} />
```

```html
<section dsResponseVariants message="How should we change our daily standup?" [variants]="variants" assistant="Claude" [(picked)]="kept">
  <ng-template dsResponseVariantsIcon><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Question | The `message` in a muted bubble, "Which response is better?" and its hint | `ds-response-variants` · `__message` · `__bubble` · `__question` · `__icon` · `__question-text` · `__title` · `__hint` |
| Writing, Undecided, Narrow | A bordered card per variant (`id`, `state`: `thinking`, `writing`, `done`, `text`) with a spinner until it is done; "I prefer this" waits until every one is (`variantsReady`). Narrower than 480 px the cards stack | `__variants` · `__variant` · `__label` · `__state` · `__text` · `__push` · `__prefer` |
| Picked | The kept answer under the `assistant`, and a muted row saying which was folded away, with Undo (`picked`, `defaultPicked`, `onPickedChange`) | `__answer` · `__assistant` · `__folded` · `__check` · `__folded-text` · `__undo` |
| — | `labels` | |

## Welcome Screen

A pattern from the Sort UI 2.0 **Patterns** page: an empty chat with a greeting, the composer and starter cards (**Welcome Screen**, node `8472:19465`).

```tsx
<WelcomeScreen name="Tomek" icon={<RiClaudeFill />} starters={starters} onSubmit={startChat} leading={addButton} model={modelPicker} />
```

```html
<section dsWelcomeScreen name="Tomek" [starters]="starters" (submit)="startChat($event)">
  <svg dsWelcomeScreenIcon …></svg>
  <ng-template dsWelcomeStarterIcon="mail"><svg …></svg></ng-template>
  <button dsButton dsComposerLeading variant="ghost" size="sm" aria-label="Add files or tools">…</button>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Greeting | "Good morning, afternoon or evening" for `now` (`dayPart`) and the `name`, under the `icon` | `ds-welcome-screen` · `__greeting` · `__icon` · `__title` · `__subtitle` |
| Empty, Ready | An [AI Chat Composer](#ai-chat-composer) in the column layout: `value`, `defaultValue`, `onValueChange`, `onSubmit`, `onDictate`, `placeholder`, `leading`, `model` | — |
| Starter cards, Picked | `starters` (`id`, `icon`, `title`, `description`, `prompt`). Picking one marks it and types its `prompt` a letter every `typeMs` (`picked`, `onPickedChange`); typing yourself stops it, Enter completes it, and with reduced motion it lands whole. Narrow, the cards stack | `__starters` · `__starter` · `--typing` · `__starter-top` · `__starter-icon` · `__starter-title` · `__starter-text` |
| Paused | `paused`: why nothing can be sent; the composer and the cards are off | `__subtitle--paused` |
| — | `labels` | |

## Mention Menu

A pattern from the Sort UI 2.0 **Patterns** page: @ for people, agents and files, / for commands, in a docked composer (**Mention Menu**, node `8473:19581`).

```tsx
<MentionMenu items={items} message="The Q1 research is done." assistant="Claude" assistantIcon={<RiClaudeFill />} onSubmit={(text, mentions) => send(text, mentions)} />
```

```html
<section dsMentionMenu [items]="items" message="The Q1 research is done." assistant="Claude" (submit)="send($event.value, $event.mentions)">
  <svg dsMentionMenuAssistantIcon …></svg>
  <ng-template dsMentionMenuIcon="pdf"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| At rest | The last `message` under the `assistant`, and the docked composer | `ds-mention-menu` · `__conversation` · `__assistant` · `__message` · `__composer` |
| @ typed, / typed, Filtering | `items` (`id`, `kind`: `person`, `agent`, `file`, `command`, `name`, `hint`, `initials`, `icon`) grouped by kind and filtered as you type (`mentionTrigger`, `mentionGroups`); arrows move, Enter, Tab or a click picks, Escape closes | `__popup` · `__list` · `__group` · `__heading` · `__option` · `--active` · `__tile` · `__name` · `__hint` |
| No match | Says what did not match | `__empty` · `__empty-title` · `__empty-text` |
| Picked | A pick is a tinted name in plain text (`mentionChips`): people neutral, agents violet, commands teal. Backspace right after one removes it whole (`removeMentionBefore`) | `ds-ai-composer-token` |
| — | `value`, `defaultValue`, `onValueChange`, `onDictate`, `leading`, `model`, `labels` | |

Give the card room above the composer for the list: it opens over the conversation and does not grow the card.

## Voice Input

A pattern from the Sort UI 2.0 **Patterns** page: speak a message instead of typing it (**Voice Input**, node `8474:19772`). The microphone, the speech recognition and the voice are yours; the component shows their state.

```tsx
<VoiceInput state={state} transcript={settled} pending={newest} seconds={seconds} levels={levels} onStart={listen} onStop={finish} onCancel={drop} onSubmit={send} />
```

```html
<section dsVoiceInput [state]="state()" [transcript]="settled()" [pending]="newest()" [seconds]="seconds()" [levels]="levels()"
  (start)="listen()" (stop)="finish()" (cancel)="drop()" (submit)="send($event)"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Idle | The `message`, the `assistant`, and a docked composer whose mic calls `onStart` | `ds-voice-input` · `__conversation` · `__assistant` · `__message` |
| Listening, Muted | `state="listening"` or `"muted"`: a mic button (`onMutedChange`), the `seconds`, the `transcript` with the `pending` words muted, and the waveform from `levels`. Cancel or Escape calls `onCancel`, Stop `onStop`, Send `onSubmit` | `__status` · `__mic` · `__label` · `__time` |
| Transcribing | `state="transcribing"`: the last words are read; then set `value` to the transcript and go back to `idle` | `__status` |
| Speaking | `state="speaking"` with `reading` (`at`, `total`) and `onStopReading` | `__speaking` · `__speaking-text` |
| Blocked | `state="blocked"`: how to allow the microphone, and Try again (`onStart`) | `__warning` · `__retry` |
| — | `labels` | |

Focus follows the bar: on Stop while listening, on Cancel while transcribing, and back in the message when it ends.

## Artifact Panel

A pattern from the Sort UI 2.0 **Patterns** page: a document or a file of code the AI wrote, open beside the chat (**Artifact Panel**, node `8475:20070`). The versions are yours; the component compares them.

```tsx
<ArtifactPanel name="release-notes.md" versions={versions} writing={streaming} onClose={close} />
<ArtifactCard name="release-notes.md" meta="Document · v3 · 10 lines" onOpen={open} />
```

```html
<section dsArtifactPanel name="release-notes.md" [versions]="versions()" [writing]="streaming()" closable (close)="close()"></section>
<div dsArtifactCard name="release-notes.md" meta="Document · v3 · 10 lines" (open)="open()"></div>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The `name` with its `kind` (`document`, `code`), Copy, Download and Close (`onClose`; Angular `closable`). Copy and Download take the version in view | `ds-artifact-panel` · `__header` · `__icon` · `__name` · `__kind` · `__actions` |
| Latest, Earlier | `versions`, oldest first, each with its `text`, `time` and `note`; `version` (from 1), `defaultVersion`, `onVersionChange`, the newest by default | `__versions` · `__picks` · `__time` |
| Body | A document's `# `, `## ` and `- ` lines become a title, headings and bullets; the lines that changed from the version before are marked and counted in the footer (`artifactLines`, `artifactChanges`) | `__body` · `__line` (`--title`, `--heading`, `--item`, `--changed`) · `__list` · `__bullet` · `__text` · `__footer` · `__note` |
| Writing | `writing`: the newest version is still growing. It is shown as it arrives, and followed until you scroll up | `__caret` |
| Code | `kind="code"`: monospace with line numbers, scrolls sideways | `__body--code` · `__line--code` · `__number` |
| In the chat | `ArtifactCard` with `meta` and `onOpen` | `ds-artifact-card` · `__tile` · `__text` · `__name` · `__meta` |
| — | `onCopy` (Angular `copyVersion`), `onDownload`, `labels` | |

Give the panel a height and its text scrolls inside it.

## Source Viewer

A pattern from the Sort UI 2.0 **Patterns** page: the document behind a citation, open on the cited passage (**Source Viewer**, node `8476:20205`). The document is yours, as pages of text.

```tsx
<SourceViewer name="Q1-research.pdf" meta="Market research agent · 12 pages" pageCount={12} pages={pages} citations={citations} citation={open} onCitationChange={setOpen} />
```

```html
<section dsSourceViewer name="Q1-research.pdf" meta="Market research agent · 12 pages" [pageCount]="12" [pages]="pages" [citations]="citations" [(citation)]="open"></section>
```

| Figma | React | CSS class |
|---|---|---|
| Header | `name`, `meta`, `icon`, the page in view out of `pageCount`, arrows between citations, Close (`onClose`; Angular `closable`) | `ds-source-viewer` · `__header` · `__tile` · `__name` · `__meta` · `__page` · `__arrows` |
| Citations | A Toggle per entry of `citations` (`id`, `page`), in the answer's order | `__citations` |
| Open | `pages` of `passages` (`text`, `citation`); the open citation's passage is scrolled to and marked, the others are lighter. `height` sets the pane (300 px) | `__pane` · `__document` · `__sheet` · `__text` · `__passage` (`--open`) |
| Citation 4 | Pages no citation points at fold into a gap (`sourceRows`) | `__gap` |
| Opening | `loading` | `__loading` |
| Missing | The citation's passage is on no page: says so and offers the file (`onOpenFile`; Angular `openable`) | `__missing` · `__hint` |
| Narrow | Under 440 px the arrows and "of 12" go; the numbers stay | |
| — | `labels` | |

## Pinned Context

A pattern from the Sort UI 2.0 **Patterns** page: key facts kept above the conversation so that every reply uses them (**Pinned Context**, node `8480:20677`). Finding the facts in a message, and counting the replies that used one, is yours.

```tsx
<PinnedContext pins={pins} onPinsChange={setPins} message={message} facts={facts} answer={answer} used={used} assistant="Claude" assistantIcon={<RiClaudeFill />} />
```

```html
<section dsPinnedContext [(pins)]="pins" [message]="message" [facts]="facts" [answer]="answer" [used]="used" assistant="Claude">
  <svg dsPinnedContextIcon …></svg>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Nothing pinned | The `message` with its `facts` (`id`, `label`, `text`) as chips; pressing one pins it | `ds-pinned-context` · `__empty` · `__bubble` · `__facts` · `__fact` |
| Just pinned | The fact flies up and is lit for 2 s (`flyFrom`; still with reduced motion) | `__pin` (`--new`) |
| In use | `pins` (`id`, `text`, `uses`), newest first, `defaultPins`, `onPinsChange`; the answer lists the ones it `used` | `__pins` · `__text` · `__uses` · `__used` |
| Editing | Edit turns the pin into a field: Enter or leaving it saves, Escape cancels | `__item` |
| Unpinned | Unpin, or the chip again, gives the fact back to its message, with focus on its chip | |
| — | `labels` | |

## Integration Settings

A pattern from the Sort UI 2.0 **Patterns** page: the settings card of one connected service, with a switch that pauses it and a save bar (**Integration Settings**, node `6736:12241`).

```tsx
<IntegrationSettings icon={<RiSlackFill />} title="Slack workspace" badge="128 channels" status="Connected on March 4, 2026 at 09:12" paused={paused} onPausedChange={setPaused} changed={settingsChanged(saved, draft)} problem={error && 'Fix the address to save'} onSave={save} onDiscard={() => setDraft(saved)}>
  <IntegrationSettingsSection>
    <Field label="Workspace address" error={error} disabled={paused}>
      <Input prefix="https://" value={draft.address} onChange={…} />
    </Field>
  </IntegrationSettingsSection>
</IntegrationSettings>
```

```html
<form dsIntegrationSettings heading="Slack workspace" badge="128 channels" status="Connected on March 4, 2026 at 09:12" [paused]="paused()" (pausedChange)="paused.set($event)" [changed]="changed()" [problem]="problem()" (save)="save()" (discard)="discard()">
  <svg dsIcon …></svg>
  <div dsIntegrationSettingsSection>
    <div dsField label="Workspace address" [error]="error()" [disabled]="paused()"><ds-input prefix="https://" [(value)]="address" /></div>
  </div>
</form>
```

| Figma | React | CSS class |
|---|---|---|
| Header | The logo (`icon`), `title` (Angular `heading`), a `badge`, `status` and a Switch that pauses the service (`paused`, `onPausedChange`; the status turns orange) | `ds-integration-settings` · `--paused` · `__header` · `__tile` · `__name` · `__heading` · `__title` · `__status` |
| Section | An `IntegrationSettingsSection` per setting, with a Field in it (`disabled` while paused); `IntegrationSettingsKey` puts a button next to a key (`maskKey` in `@helloantek/ds-core` hides it) | `__section` · `__key` |
| Save bar | Shown while something is `changed` (`settingsChanged`): "Unsaved changes", Discard (`onDiscard`) and Save (`onSave`, also Enter in a field). A `problem` takes the text's place and holds Save back (`addressProblem`, `suggestAddress`) | `__save` · `__message` |
| — | `labels` | |

## Agent Handoff

A pattern from the Sort UI 2.0 **Patterns** page: agents that hand work on to each other, in relay order, with what went along and what got lost (**Agent Handoff**, node `6157:3856`).

```tsx
const [handoffs, setHandoffs] = useState(initialHandoffs);

<AgentHandoff
  agents={[
    { id: 'researcher', name: 'Researcher', model: 'Claude Sonnet', icon: <RiClaudeFill />, cost: '$1.12', status: 'idle', description: 'Finds the sources, pulls the facts and decides the angle.' },
    { id: 'writer', name: 'Writer', model: 'Claude Opus', icon: <RiClaudeFill />, cost: '$0.71', status: 'working', task: { label: 'Pricing page copy', detail: 'Drafting' } },
  ]}
  handoffs={handoffs}
  onGive={(id, agent) => setHandoffs((list) => giveHandoff(list, id, agent))}
  onAddBack={addBack}
/>
```

```html
<section dsAgentHandoff [agents]="agents" [handoffs]="handoffs" (give)="handoffs = giveHandoff(handoffs, $event.handoff, $event.agent)" (addBack)="addBack($event)">
  <ng-template dsAgentHandoffIcon="claude"><svg …></svg></ng-template>
</section>
```

| Figma | React | CSS class |
|---|---|---|
| Relay | `agents` in relay order, side by side (252 px, 16 apart); each handoff column sits under the gap between two agents, wired to both. `narrow`: an agent, its handoffs and the next agent, one under the other, joined by short lines | `ds-agent-handoff` · `--narrow` · `__relay` · `__wires` |
| Agent | Its logo (`icon`), `name` (a heading), `model`, `cost` and a Badge: Idle (neutral tint) or Working (blue tint); `description`; its `task`: working, a spinner, the task and its step; idle, "Up next", the task and how many more; none, "Ready for a task" | `__agent` · `__head` · `__logo` · `__who` · `__name` · `__model` · `__meta` · `__role` · `__task` |
| Handoffs | A muted column per pair of agents (a region named "Researcher to Writer"): the route with both logos and how many, then the `handoffs` going `to` the second agent, latest on top (`handoffColumns` in ds-core) | `__handoffs` · `__route` · `__to` · `__count` · `__cards` |
| Handoff card | The task's icon and name (a button that opens the card), `summary`, and its `status` with a spinner (handing), an amber alert (warning) or a green dot (good) and its `note`; one passed on further (`past`) is greyed, its icon and mark faded, and stays | `__card` · `--past` · `__title` · `__summary` · `__status` · `--handing` · `--warning` · `--good` |
| Opened | `opened` / `defaultOpened` / `onOpenedChange` (Angular `[(opened)]`), one at a time: the `items` that went along; a `lost` one is struck through in red, says why and has Add back (Outline xs, `onAddBack`), after which focus stays on the card | `--open` · `__items` · `__item` · `--lost` · `__why` |
| Dragging | A handoff is dragged only further down the relay (`handoffTargets` in ds-core): the card follows the pointer, tilted, its place fades; the agent under it shows "Drop to give" and "Give “Refund reply macro”"; dropping calls `onGive` (Angular `(give)`), and `giveHandoff` in ds-core puts it on top of that agent's column. By keyboard, Alt+→ on a card gives it to the next agent, announced, and focus follows it | `--lifted` · `--ghost` · `__agent--drop` · `__task--give` |
| — | `labels`, for other languages; without `onGive` (Angular `[movable]="false"`) the relay only shows the handoffs | |

## Memory Panel

A pattern from the Sort UI 2.0 **Patterns** page: what the assistant remembers about you (**Memory Panel**, node `6132:3066`).

```tsx
<MemoryPanel
  memories={memories} // { id, text, category, source: 'From chat · Oct 12', sourceIcon, paused }
  onMemoriesChange={save}
  enabled={memoryOn}
  onEnabledChange={setMemoryOn}
  onForget={(memory) => …}
  listMaxHeight={378}
/>
```

| Figma | React | CSS class |
|---|---|---|
| Memory 8, Use memory | `MemoryPanel`: a region named "Memory", the count (Badge), a Switch sm named "Use memory" (`enabled` / `defaultEnabled` / `onEnabledChange`) | `ds-memory-panel` · `__header` · `__use` |
| All 8 · Preferences 3 · Work 3 · Projects 2, search | toggle buttons in a group named "Categories" (`category` / `defaultCategory` / `onCategoryChange`; `categories` sets the order); the search button opens a field over them (Escape closes it) | `ds-memory-panel__categories` · `__tab` · `__count` |
| PREFERENCES, WORK | a group per category, named by its heading | `ds-memory-panel__group` · `__group-title` |
| A memory: what, where from and when, Paused | `memories`: `text`, `source`, `sourceIcon`, `paused` (an amber tint Badge, the words muted) | `ds-memory-panel__memory` · `__fact` · `__source` |
| Pointed at: edit, pause, forget | Ghost xs buttons named after the memory; shown on hover and when focused (Tab reaches them) | `ds-memory-panel__actions` |
| Editing a memory in place | Edit opens a field (`defaultEditing`); Save (Enter) and Cancel (Escape), focus back on Edit | `ds-memory-panel__editing` · `__editor` |
| Forgotten, with Undo | a status line at the foot of the list, focus on Undo; Undo puts the memory back where it was (`onForget`, `onRestore`) | `ds-memory-panel__forgot` |
| New memory | adds one to the category shown (or the first), as "You added" (`newMemory` makes your own) | `ds-memory-panel__new` |
| 8 memories · 1 paused; Memory off | the footer; off, the memories' words muted (Figma fades the list to 50 %, under 4.5:1) and "Memory is off – it keeps what it knows but learns nothing new" | `ds-memory-panel__footer` · `ds-memory-panel--off` |
| The list's height | it scrolls past `listMaxHeight` (Figma's frames show its top) | `--memory-panel-list-max-height` |
| Texts | `labels`, for other languages | |

## Prompt Library

A pattern from the Sort UI 2.0 **Patterns** page: saved prompt templates with variables (**Prompt Library**, node `6132:2927`).

```tsx
<PromptLibrary
  templates={[
    { id: 'complaint', name: 'Reply to a complaint', category: 'Support', categoryColor: 'violet',
      text: 'Write a {tone} reply to {customer} who is upset about {problem}. Keep it under 120 words.' },
    …
  ]}
  onCopy={copy}
  onUse={(prompt, template) => send(prompt)}
  onNew={(query) => createTemplate(query)}
/>
```

| Figma | React | CSS class |
|---|---|---|
| The card | `PromptLibrary`: a region named by its heading | `ds-prompt-library` · `__main` |
| Prompts 4, Search templates | the heading with the count; an Input (search) that filters by name or category (`query` / `defaultQuery` / `onQueryChange`) | `ds-prompt-library__templates` · `__heading` · `__count` |
| The list, the chosen template | `templates` (`category`, `categoryColor` as a tint Badge); buttons in a list named by the heading, the chosen one `aria-current` (`selected` / `defaultSelected` / `onSelectedChange`) | `ds-prompt-library__list` · `__item` |
| Nothing matches, New prompt | "No prompts match “xyz”" as a status; `onNew` (Outline sm) | `ds-prompt-library__empty` |
| The template, 1 of 3 filled | a group named by the template's name; a dot per gap | `ds-prompt-library__template` · `__title` · `__progress` · `__dots` |
| The sentence and its gaps | `{name}` in `text` becomes a field named after it that grows as you type: dashed while empty, the ring while you type, blue once filled (`values` / `defaultValues` / `onValuesChange`; they clear when another template is chosen) | `ds-prompt-library__sentence` · `__gap` · `__gap--filled` |
| Preview | the prompt as it will be sent (`fillPrompt`), gaps not yet filled as `{name}`, muted | `ds-prompt-library__preview` · `__prompt` · `__missing` |
| ~33 tokens · 2 left to fill, Copy, Use prompt ⌘↵ | `countTokens` (about four characters to a token by default); `onCopy`; `onUse`, on once every gap is filled (also ⌘↵ / Ctrl+↵) | `ds-prompt-library__footer` · `__tokens` |
| Texts | `labels`, for other languages | |

## Email Draft

A pattern from the Sort UI 2.0 **Patterns** page: an email an agent wrote, for you to check before it goes (**Email Draft**, node `6130:2704`).

```tsx
<EmailDraft
  title="INV-3021"
  status={<Badge variant="tint" color="amber">Overdue 12 days</Badge>}
  subtitle="Brightline Studio"
  amount="€2,400"
  recipients={[{ value: 'mira', label: 'Mira Holt', description: 'mira@brightline.co' }, …]}
  attachment="INV-3021.pdf"
  onRemoveAttachment={remove}
  text={text}
  onTextChange={setText}
  tone={tone}
  onToneChange={rewrite}
  rewriting={busy ? 'Rewriting it shorter…' : undefined}
  agent="Billing agent"
  subject="Invoice reminder"
  onSend={send}
  onUndo={unsend}
  onUndoExpire={sendForGood}
>
  Hi Mira, … <a href={invoiceUrl}>View invoice</a>
</EmailDraft>
```

| Figma | React | CSS class |
|---|---|---|
| The card: the subject, its badge, the client, the amount | `EmailDraft`: a region named by `title`; `status`, `subtitle`, `amount` | `ds-email-draft` · `__header` · `__heading` · `__amount` |
| To: the recipient, the attachment × | `recipients` in a Select sm named "To" (`recipient` / `defaultRecipient` / `onRecipientChange`); `attachment`, `onRemoveAttachment` | `ds-email-draft__to` · `__recipient` · `__attachment` · `__remove` |
| The text, its link | `children` (or `text`) | `ds-email-draft__text` |
| Editing the text in place | the pencil (Ghost xs, `aria-pressed`) opens a field on `text` (`defaultText`, `onTextChange`; `editing` / `defaultEditing` / `onEditingChange`); Escape leaves it | `ds-email-draft__editor` |
| Friendly / Short / Formal | `tones` in a Toggle Group named "Tone" (`tone` / `defaultTone` / `onToneChange`) | `ds-email-draft__tone` |
| Shorter: "Rewriting it shorter…", Rewriting | `rewriting`: a status with a Spinner, the body busy and its text dimmed; the footer badge says Rewriting | `ds-email-draft--rewriting` · `__rewriting` |
| Billing agent, Ready for review, Discard, Send email ⌘↵ | `agent`, `agentIcon`; `onDiscard`; `onSend` (also ⌘↵ / Ctrl+↵ anywhere in the card) | `ds-email-draft__footer` · `__agent` · `__discard` |
| After: Sent to Mira Holt with Undo; Draft discarded with Restore | `outcome` / `defaultOutcome` / `onOutcomeChange`; `subject`, Undo for `undoSeconds` (`onUndo`, `onUndoExpire`); `discardedNote`, `onRestore`; focus follows to Undo / Restore and back to Send | `ds-email-draft--done` · `__line` · `__mark` · `__summary` |
| Texts | `labels`, for other languages | |

## Writing Assistant

A pattern from the Sort UI 2.0 **Patterns** page: an AI panel for writing next to your text (**Writing Assistant**, node `6132:2642`).

```tsx
<WritingAssistant
  selection={selectedText}
  suggestions={['Make it shorter', 'Fix the grammar', 'Sound more friendly', 'Translate to Polish']}
  onSuggestion={ask}
  ask={lastAsk}
  reply={reply}
  status={status} // 'idle' | 'streaming' | 'ready'
  onStop={stop}
  onReplace={replace}
  onInsertBelow={insertBelow}
  onCopy={copy}
  onClose={close}
  composer={<AIChatComposer layout="column" onSubmit={ask} … />}
/>
```

| Figma | React | CSS class |
|---|---|---|
| The panel: the mark, "Writing assistant", what it works on, Close | `WritingAssistant`: a region named by its title and described by the line under it; `onClose` (Ghost xs) | `ds-writing-assistant` · `__header` · `__mark` |
| The text you selected | `selection`, quoted with a line on its left (while there is no reply) | `ds-writing-assistant__selection` |
| Where to start | `suggestions` (Outline xs) in a group named "What should I do with it?", `onSuggestion`; focus stays in the panel | `ds-writing-assistant__suggestions` · `__chips` |
| The ask, the reply streaming in, Stop | `ask`, `reply`, `status="streaming"` (busy, a caret), `onStop` | `ds-writing-assistant__ask` · `__streaming` · `__caret` |
| Reply ready: Replace ↵, Insert below, Copy | `status="ready"`: `onReplace` (also Enter in the panel), `onInsertBelow`, `onCopy` | `ds-writing-assistant__result` · `__actions` |
| The composer, dictating | `composer`: AIChatComposer, `layout="column"` in the 400 px panel (`state="recording"` to dictate) | `ds-writing-assistant__composer` |
| Texts | `labels`, for other languages | |

## Aspect Ratio

A box that keeps a width-to-height ratio, filled by its picture: Sort UI 2.0 **Aspect Ratio** (ratio).

```tsx
<AspectRatio ratio="16:9" rounded>
  <img src="/cover.jpg" alt="Lake at dusk" />
</AspectRatio>
<AspectRatio ratio={4 / 5}><video src="/clip.mp4" controls /></AspectRatio>
```

| Figma property | React prop | CSS class |
|---|---|---|
| ratio = 1-1 · 4-3 · 3-2 · 16-9 · 21-9 · 2-3 · 3-4 · 9-16 | `ratio`: `"1:1"` (default) · `"4:3"` · `"3:2"` · `"16:9"` · `"21:9"` · `"2:3"` · `"3:4"` · `"9:16"`, or a number (width / height) | `ds-aspect-ratio` (`--aspect-ratio`) |
| — (the demos' 12 px corners) | `rounded` | `ds-aspect-ratio--rounded` |

The box takes its container's width; an `img`, `video`, `iframe`, `picture`, `svg` or `canvas` inside fills it and is cropped from the middle (`object-fit: cover`), like Figma's image fill.

## AI Chat Composer

The prompt box of an AI chat: Sort UI 2.0 **AI Chat Composer** (Layout, State, header, Maximize), **AI Chat Composer Bar** (Type, Dictate, Placeholder) and **AI Chat Composer Token**.

```tsx
const [prompt, setPrompt] = useState('');
<AIChatComposer
  value={prompt}
  onValueChange={setPrompt}
  onSubmit={(text) => { send(text); setPrompt(''); }}
  leading={<Button variant="ghost" size="sm" icon={<RiAddLine />} aria-label="Add files or tools" />}
  model={<Button variant="ghost" size="sm" trailingIcon={<RiArrowDownSLine />}>Opus 5.5 High</Button>}
  onDictate={startDictation}
/>
<AIChatComposer state="recording" levels={levels} onCancelRecording={cancel} onStopRecording={stop} />
<AIChatComposer header={<Attachment type="card" title="acme-audit.docx" typeLabel="DOCX" />} badges={<Badge size="lg" color="blue" onRemove={…}>Web search</Badge>} />
<p>Use <AIChatComposerToken>/release-notes</AIChatComposerToken> for 4.2.</p>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Style = Default · Docked | `variant`: `default` · `docked` (no box of its own, only a line above: for the bottom of a small card) | `--docked` |
| Layout = Row · Column | `layout`: `auto` (default: a 40 px row until the text wraps or has a line break, or there is a `header` or `badges`; the textarea is never remounted, so focus stays) · `row` · `column` | `ds-ai-composer` · `--column` |
| State = Default · Recording · Transcribing | `state`: `default` · `recording` (cancel, the waveform from `levels` 0–1, the newest last, stop) · `transcribing` (cancel, `transcribingLabel` as a status, a spinner) | `--recording` · `--transcribing` |
| header | `header`: attachments above the text | `ds-ai-composer__header` |
| Placeholder · text | `placeholder` (default "Ask about anything…"), `value` / `defaultValue` / `onValueChange`, `inputLabel` (default "Message"); 13/20, grows to 8 lines; Enter calls `onSubmit`, Shift+Enter adds a line | `ds-ai-composer__field` · `__input` |
| Maximize | `maximize`: `auto` (default: the expand button once the text scrolls; expanded it grows to 24 lines) · `true` · `false` | `ds-ai-composer__expand` · `--expanded` |
| Bar: + · Type=Badges · model · Dictate | `leading` (usually a ghost sm + that opens a menu) · `badges` · `model` (a ghost sm button with a chevron; its label is regular weight and its chevron 14 px) · `dictate` (default true) with `onDictate` | `ds-ai-composer__leading` · `__badges` · `__trailing` |
| send | the default sm button, disabled while the prompt is empty and there is no header (`submitDisabled` overrides), and all of it with `disabled` | — |
| AI Chat Composer Token | `tokens` tints /commands in the prompt (default `/\/[\w.-]+/` at a word start; `false` turns it off), or exactly the ranges you pass (`{ start, end, tone }`); `AIChatComposerToken` draws one elsewhere | `ds-ai-composer-token` |

Labels for the icon buttons: `sendLabel`, `dictateLabel`, `cancelRecordingLabel`, `stopRecordingLabel`, `expandLabel`, `collapseLabel`. `inputRef` reaches the textarea. `suggestions` (`id`, `open`, `activeId`) tells screen readers about a list you show for the field, and `readOnly` keeps the text from being edited while you fill it in.

## AI Trace

The steps an AI agent took: Sort UI 2.0 **Trace Line** (Status, Type, State, Title, Icon, Description, Trailing icon), **Trace Content** and **Trace**.

```tsx
<Trace>
  <TraceLine icon={<RiBrainLine />}>Thought for 8s</TraceLine>
  <TraceLine icon={<RiGlobalLine />} description="8 results">Searched the web</TraceLine>
  <TraceLine status="error" icon={<RiErrorWarningLine />}>Failed to start the dev server</TraceLine>
  <TraceLine icon={<RiBookOpenLine />} trailingIcon={<RiArrowRightUpLine />} href="https://base-ui.com" target="_blank">Read the Base UI install guide</TraceLine>
  <TraceCollapsible icon={<RiTerminalLine />} title="Ran pnpm test" description="14s" defaultOpen>
    <TraceCode>{'Packages: +412\nDone in 8.7s'}</TraceCode>
  </TraceCollapsible>
</Trace>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Status = Done · Running · Error · Pending | `status`: `done` (default) · `running` (a light sweeps over the title; still with reduced motion) · `error` (destructive) · `pending` (60 %); running, failed and pending steps add a visually hidden `statusLabel` (defaults "In progress", "Failed", "Not started") | `ds-trace-line--done` · `--running` · `--error` · `--pending` |
| Type = Line · Trigger · Trigger open | `TraceLine` (a `<div>`; `href` makes it a link, `onClick` a button) · `TraceCollapsible` (a button with `aria-expanded`, chevron right or down; `open` / `defaultOpen` / `onOpenChange`) | `ds-trace-line` · `ds-trace-collapsible` · `ds-trace-line__chevron` |
| State = Default · Hover · Focus | from the pointer and the keyboard: the foreground colour on a link or button, the 3 px ring | — |
| Title · Icon swap · Description text · Trailing icon swap | `children` (`title` on `TraceCollapsible`, cut with an ellipsis) · `icon` (16 px) · `description` (muted at 70 %) · `trailingIcon` | `ds-trace-line__text` · `__icon` · `__description` · `__trailing` |
| Trace Content | the children of `TraceCollapsible`, or `TraceContent` on its own: 24 px in, with a rule under the step's icon | `ds-trace-content` · `__body` |
| Trace | `Trace`: the lines, 8 px apart | `ds-trace` |
| — (the demos' command output) | `TraceCode`: 12 px Geist Mono on fill-1 | `ds-trace-code` |

## Diff

A file's changes: Sort UI 2.0 **Diff Line** (Type, Numbers, Old, New, Number, content, Label, actions) and **Diff**.

```tsx
<Diff title="src/notes/sync.ts" icon={<RiCodeSSlashLine />} added={5} removed={1} numbers="single">
  <DiffLine number={18}>{'  for (const note of queue) {'}</DiffLine>
  <DiffLine type="removed" number={19}>{'    await api.save(note)'}</DiffLine>
  <DiffLine type="added" number={19}>
    {'    '}<DiffWord>const saved = </DiffWord><DiffToken kind="keyword">await</DiffToken> api.save(note)
  </DiffLine>
  <DiffFold label="Show 5 unchanged lines" onClick={expand} />
  <DiffActions><Button size="xs">Accept</Button><Button size="xs" variant="outline">Reject</Button></DiffActions>
</Diff>
<Diff title="src/billing/invoice.ts" added={5} removed={4}><DiffSplit before={oldLines} after={newLines} /></Diff>
const rows = diffLines(before, after); // [{ type: 'removed', oldNumber: 3, text: '…' }, …]
```

| Figma property | React prop | CSS class |
|---|---|---|
| Type = Context · Added · Removed · Empty · Hunk | `DiffLine` `type` (default `context`): added and removed lines get the syntax tint, a coloured number and sign, a bar (solid) or a hatched bar on the gutter, and a visually hidden "Added:" or "Removed:"; empty and hunk lines are fill-1 without a sign (a hunk's number defaults to "⋯") | `ds-diff-line` · `--added` · `--removed` · `--empty` · `--hunk` |
| Type = Folded | `DiffFold` (`label`, `onClick`, `icon`): a 28 px button | `ds-diff-line--folded` |
| Type = Actions | `DiffActions`: xs buttons lined up with the code, 32 px | `ds-diff-line--actions` · `ds-diff-line__actions` |
| Numbers = Both · Single | `numbers` on `Diff` (or a line): `oldNumber` and `newNumber`, or `number`; 32 px each (`--diff-number-width` for longer files) | `ds-diff-line__number` · `--old` · `--new` |
| content | the code: plain, or with `DiffToken` (`kind` `keyword` · `string` · `constant` · `function` · `variable` · `tag` · `comment`, Figma's syntax colours) and `DiffWord` (a changed word); 1 px guides at each two-space indent (`indent`, by default counted from a string) | `ds-diff-line__code` (`--diff-indent`) · `ds-diff-token--*` · `ds-diff-word` |
| Diff: header, Title, Added, Removed | `Diff` `title`, `icon`, `added`, `removed`: a `<figure>` named by its `<figcaption>` | `ds-diff` · `__header` · `__title` · `__stats` |
| — (the "Split" demo) | `DiffSplit` `before` and `after`: two columns of single-numbered lines | `ds-diff__split` · `__side` |
| — (the "From two versions" demo) | `diffLines(before, after)` (longest common subsequence of lines; removed before added in each change) and `diffWords(line, other)` (changed word ranges for `DiffWord`) | — |

Long lines scroll sideways inside the card, the old and new sides each on their own.

## File Icon

A file's type as a small illustration: Sort UI 2.0 **File Icons** (Variant).

```tsx
<FileIcon variant="pdf" />
<FileIcon variant={fileIconFor('pricing-model.xlsx')} size={32} title="Spreadsheet" />
```

| Figma property | React prop | CSS class |
|---|---|---|
| Variant = Archive · File · Document · Spreadsheet · Presentation · PDF · Video · Music · Image | `variant` (default `file`) | `ds-file-icon` |
| — (the "Sizes" demo: 40, 32, 24, 20, 16) | `size` (default 24 px; a number is pixels) | `--file-icon-size` |
| — | `title`: names the icon (`role="img"`); without it the icon is decorative | — |
| — | `fileIconFor(name)`: the variant for a file name's extension, `file` when unknown | — |

The outline is the control-border token (`ds-file-icon__outline`), so it follows the scheme; each icon's gradient and mask ids are unique, so the same icon can appear many times on a page. Attachment shows the File Icon for its title when it has no `icon`.

## Filter Chip

Sort UI 2.0 **Filter Chip** (node `7889:13377`): one active filter in a Filter Bar.

```tsx
<FilterChip field="Stage is" values="Qualified, Proposal sent" onRemove={remove} removeLabel="Remove Stage" />
```

```html
<span dsFilterChip field="Stage is" values="Qualified, Proposal sent" removable removeLabel="Remove Stage" (remove)="remove()"></span>
```

| Figma | React | CSS class |
|---|---|---|
| Field | `field`: the field and its operator, muted | `ds-filter-chip` · `__button` · `__field` |
| Values | `values`, medium; long lists end in an ellipsis | `__values` |
| State | `state`: `applied`, `open` (a 1 px ring; also from the button's `aria-expanded`), `empty` (dashed, a chevron instead of the ×) | `--open` · `--empty` · `__chevron` |
| Remove | The × (`onRemove`, named by `removeLabel`) | `__remove` |

The chip is a button: give it to a Popover as its trigger (the Filter Bar does).

## Attachment

A file added to a message or a composer: Sort UI 2.0 **Attachment** (Type, State, Title, Type label, Size, Error, Icon, actions).

```tsx
<AttachmentGroup direction="column" aria-label="Attachments">
  <Attachment title="acme-audit.zip" description="2.1 MB" actions={<Button variant="ghost" size="xs" icon={<RiDownloadLine />} aria-label="Download acme-audit.zip" />} />
  <Attachment state="uploading" title="pricing-model.xlsx" actions={removeButton} />
  <Attachment state="error" title="site-visit.mov" error="Over the 25 MB limit" icon={<FileIcon variant="video" />} actions={retryButton} />
</AttachmentGroup>
<Attachment type="card" title="brand-assets.pdf" typeLabel="PDF" description="2.1 MB" />
<Attachment type="image" title="red-forest-peak.webp" description="1.4 MB" src={picture} />
<Attachment type="card" typeLabel="northwind.app" title="Northwind — Plans and pricing" description="https://northwind.app/pricing" href="https://northwind.app/pricing" />
```

| Figma property | React prop | CSS class |
|---|---|---|
| Type = File · File sm · Card · Image | `type`: a 240 × 54 row with a 32 px icon · a 240 × 36 row with a 20 px icon and the title alone · a 160 px square with the type label at the top · a 160 px picture under a scrim (`--attachment-width`, `--attachment-height`) | `ds-attachment--file` · `--file-sm` · `--card` · `--image` (`--picture` once it shows one) |
| State = Done · Uploading · Hover · Error | `state` `done` · `uploading` (`aria-busy`, `uploadingLabel`, default "Uploading…") · `error` (destructive border at 70 %, Figma 30 %, and message); Hover comes from the pointer: control-hover, or black at 20 % more over a picture | `--uploading` · `--error` |
| Title · Size · Error | `title` (cut with an ellipsis) · `description` (the size, a link's address) · `error` | `ds-attachment__title` · `__description` |
| Type label | `typeLabel` (Card), 12/16 Geist Mono | `ds-attachment__type` |
| Icon | `icon` (File, File sm); by default the File Icon for the title's extension (`fileIconFor`) | `ds-attachment__media` |
| — | `src` (Image): the picture, a background under the scrim | `style="background-image: …"` |
| actions | `actions`: ghost xs icon buttons, each with an `aria-label`; on a card or a picture they show on hover or focus, and always when it failed | `ds-attachment__actions` |
| Group (demo) | `<AttachmentGroup direction>`: a row that scrolls sideways (default) or a column, 8 px apart | `ds-attachment-group` · `--column` |

`href` (with `target`) turns the title into a link that covers the whole attachment, under the actions. The demos' file icons come from Figma's File Icons set as story fixtures until File Icons ships.

## Avatar

A person's picture, initials or an icon, with an optional badge, and avatar groups. Sort UI 2.0 **Avatar**, **Avatar Badge** and **Avatar Group**; the Sort UI 1.3 **Status Badge** stays available (like Badge).

```tsx
<Avatar src={user.photo} name="Sam Rivera" />
<Avatar initials="SR" name="Sam Rivera" size="lg" shape="square" />
<Avatar src={user.photo} name="Sam Rivera" bottomBadge={<AvatarBadge label="Online" />} />
<Avatar name="Unknown user" topBadge={<StatusBadge variant="checkmark" />} />
<AvatarGroup size="sm" max={3} aria-label="Reviewers">{people.map((p) => <Avatar key={p.id} {...p} />)}</AvatarGroup>
```

| Figma property | React prop | CSS class |
|---|---|---|
| variant (image, fallback, icon) | set by the content: `src` · `initials` · neither (a person icon, or `icon`); a picture that fails to load falls back | `ds-avatar__image` > `img` · `ds-avatar--fallback` + `ds-avatar__initials` · `ds-avatar__icon` |
| size | `size`: `xs` (20) · `sm` (24) · `default` (32, the default) · `lg` (40) · `xl` (48) | `ds-avatar--<size>` |
| shape | `shape`: `round` · `square` (6 / 8 / 10 px by size) | `ds-avatar--<shape>` |
| badge (Avatar Badge) | `bottomBadge={<AvatarBadge label? icon? />}`: a primary dot inside the bottom right corner, 8 / 10 / 12 px by size | `ds-avatar-badge` · `--icon` |
| Avatar Group (avatars, Count, Size) | `<AvatarGroup size max total>`: children overlap by 8 px with a 2 px ring; `max` (or `total`) adds the "+N" count | `ds-avatar-group` · `ds-avatar-group__count` |
| — | `ring`: the group's 2 px ring on a single avatar | `ds-avatar--ring` |
| — | `topBadge` · `bottomBadge` with a `StatusBadge` (Sort UI 1.3): `checkmark` · `online` · `offline` · `notification` · `icon` (+ `icon`) · `logo` (+ `image`); `label` overrides the spoken name | `ds-avatar__badge--top` · `--bottom` · `ds-status-badge--<variant>` |
| — | `name`: the accessible name (without it the avatar is decorative) | |

## Badge

A short label: status, category, count or a removable value. Covers every Figma Variant, Size, Color, Shape, Border and Style, and the Close Icon.

```tsx
<Badge color="green">Active</Badge>
<Badge color="blue" variant="strong" dot>New</Badge>
<Badge border icon={<RiUser3Fill />}>Owner</Badge>
<Badge border onRemove={() => removeTag('design')}>Design</Badge>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Style (Soft, Srong) | `variant`: `soft` · `strong` | `ds-badge--soft` · `ds-badge--strong` |
| Sort UI 2.0 Badge Type=Tint (and Variant=Secondary for neutral) | `variant="tint"`: the palette tint with its text colour (`--ds-palette-<color>-tint` / `-text`), 8 px to the text (lg 10 px) as in 2.0; neutral is 2.0's Secondary (`fill-2`, `foreground`) | `ds-badge--tint` |
| Size | `size`: `sm` · `lg` | `ds-badge--<size>` |
| Color | `color`: `neutral` · `red` · `orange` · `lime` · `green` · `cyan` · `blue` · `violet` · `fuchsia` · `pink`, plus `amber` · `teal` with Tint only | `ds-badge--<color>` |
| Shape | `shape`: `rounded` · `pill` | `ds-badge--pill` |
| Border | `border` (Soft badges only) | `ds-badge--border` |
| Variant = Icon / Dot / Image | `icon` · `dot` · `image` | `ds-badge__lead` · `ds-badge__dot` · `ds-badge__image` |
| ↩ Label | `children` | `ds-badge__label` |
| Close Icon | `onRemove` (+ `removeLabel`, default "Remove <label>"; `removeButton={false}` draws it as a pointer target inside another control) | `ds-badge__remove` |

## Empty

What a view shows when it has nothing yet (no items, no results), with a way forward: Sort UI 2.0 **Empty** (Media, Title, Description, Slot).

```tsx
<Empty
  icon={<SearchIcon />}
  title="No trips yet"
  description="Your upcoming stays and flights will show up here once you book them."
  actions={<><Button>Explore stays</Button><Button variant="outline">Import booking</Button></>}
/>
<Empty media={<AvatarGroup size="sm">…</AvatarGroup>} title="Listen together" actions={<Button>Invite friends</Button>} />
<Empty icon={<SearchIcon />} title="No restaurants found" description="Try another search.">
  <Input aria-label="Search restaurants" />
</Empty>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Media (icon tile) | `icon`: a 16 px icon in a 32 px fill-2 tile, decorative | `ds-empty__media ds-empty__media--icon` |
| Media (anything else) | `media`, e.g. an Avatar Group | `ds-empty__media` |
| Title | `title` · `titleAs` (`h3` by default; `h2`, `h4`, `p`) | `ds-empty__title` |
| Description | `description` | `ds-empty__description` |
| Slot › Buttons | `actions`: buttons side by side, 8 px apart | `ds-empty__actions` |
| Slot | children under the actions (a search field takes the full width) | `ds-empty__content` |

## Field

The layout around any form control: Sort UI 2.0 **Field** (Orientation, Control, State, Description, Error), **Field Label** (Required, Helper, label-addon), **Field Group**, **Field Set** and **Field Separator**. Input, Select, Combobox and Textarea already draw a vertical Field with `label` / `caption` / `error`, and Checkbox, Radio and Switch a horizontal one and the Choice Card (`card`); `Field` puts any control in one, wires it and composes forms.

```tsx
<FieldSet legend="Profile" description="How others see you.">
  <Field label="Display name" required helper="(shown publicly)" description="3–30 characters." error={nameError}>
    <Input />
  </Field>
  <Field label="Region">
    <Select options={regions} />
  </Field>
  <FieldSeparator>or</FieldSeparator>
  <Field label="Crossfade" orientation="responsive" description="Seconds of overlap.">
    <input type="range" />
  </Field>
</FieldSet>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Field Orientation = Vertical · Horizontal | `orientation`: `vertical` (default) · `horizontal` · `responsive` (not in Figma: beside the control until the row is too narrow) | `ds-field` · `ds-field--horizontal` · `ds-field--responsive` |
| Control = Start · End | `control` (horizontal) | `ds-field--control-end` |
| State = Invalid · Disabled | `error` (under the description; label and control turn red) or `invalid` · `disabled` (disables the control, fades the label) | `ds-field--invalid` · `ds-field--disabled` |
| Description · Show Description | `description` | `ds-field__caption` |
| Field Label Required · Helper · label-addon | `required` (a red asterisk, not read; the control gets `required`) · `helper` · `labelAddon` | `ds-field__required` · `ds-field__helper` · `ds-field__addon` |
| Field Group | `<FieldGroup>`: fields 20 px apart | `ds-field-group` |
| Field Set (Field Label Variant=Legend) | `<FieldSet legend description disabled>`: a `<fieldset>`, 16/24 legend, fields 20 px under the description | `ds-fieldset ds-fieldset--set` |
| Field Separator Content = None · Text | `<FieldSeparator>` (children: the text) | `ds-field-separator` · `__content` |
| — | `<FieldLabel htmlFor required helper addon>` on its own | `ds-field__label` |

The Field gives its control the id (for `<label for>`), `aria-describedby` (description and error), invalid, disabled and required: Input, Select, Combobox and Textarea read them, a native element (`<input>`, `<select>`) receives them as attributes, and a custom control reads them with `useField()`. A Radio or Checkbox group takes the Field Set look with `className="ds-fieldset--set"`.

## Hover Card

A card that previews what is behind a link while the pointer rests on it: Sort UI 2.0 **Hover Card** (content).

```tsx
<HoverCard trigger={<a href="/@priya">Priya Raman</a>}>
  …avatar, name, a line about them…
</HoverCard>
```

| Figma property / layer | React prop | CSS class |
|---|---|---|
| content | children | `ds-hover-card__content` (16 px padding, parts 12 px apart) |
| — (the demos' placements) | `side`: `bottom` (default) · `top` · `left` · `right`; `align`: `center` (default) · `start` · `end` | `ds-hover-card__content--top` · `--left` · `--right`, `--start` · `--end` |
| width 288 | `width` | `--hover-card-width` |

It opens `openDelay` (700 ms) after the pointer rests on the trigger, or at once when the trigger gets keyboard focus; it stays while the pointer or focus is on the trigger or the card (Tab moves into it), closes `closeDelay` (300 ms) after the pointer leaves, and Escape closes it. It is a convenience for sighted users and is not announced, so the link must make sense on its own; use Popover for content people have to reach. `open`, `defaultOpen` and `onOpenChange` work as usual.

## Input

Label, input and description in one field: Sort UI 2.0 **Input**, **Input Group** and **Field**.

```tsx
<Input label="Email" caption="We never share it" placeholder="mail@domain.com" leadIcon={<RiAtLine />} />
<Input label="Website" prefix="https://" suffix=".com" />
<Input label="Invite" placeholder="mail@domain.com" action={<InputAction onClick={send}>Send</InputAction>} />
<Input label="Email" error="Enter a valid address" />
<Input blockStart="Client" defaultValue="Northlight Studio" />
<Input aria-label="Amount" prefix="$" action={<DropdownMenu align="end" trigger={<InputDropdown>USD</InputDropdown>}>…</DropdownMenu>} />
```

| Figma property | React prop | CSS class |
|---|---|---|
| Size | `size`: `xl` (40 px) · `lg` (36 px) · `default` (32 px, the default); the same heights as Button's sizes of the same name | `ds-field--<size>` · `ds-input--<size>` |
| — (one style in 2.0) | `variant`: `default` · `shadow` (+ Shadow/xs) · `soft` (borderless, tinted) | `ds-input--<variant>` |
| Value = Placeholder / Filled | `placeholder` / `value` | native |
| State = Focus | focus | `:focus-within` |
| — (hover, ours) | a dark 1.5 px stroke (`muted-foreground`, `stroke-width-3`); not while focused, invalid or disabled | `:hover` |
| State = Invalid · Field Error | `error` (replaces the description, sets `aria-invalid`, label turns red) | `ds-input--invalid` · `ds-field__caption--error` |
| State = Disabled | `disabled` (input and label at 50 %) | `ds-input--disabled` |
| Field Label · Description | `label` · `caption` (wired with `for` / `aria-describedby`) | `ds-field__label` · `ds-field__caption` |
| Leading icon · Trailing icon | `leadIcon` · `tailIcon` | `ds-input__icon` |
| Kbd in the T slot | `shortcut` (also `aria-keyshortcuts`) | `ds-input__shortcut` |
| L slot · T slot text | `prefix` · `suffix` | `ds-input__affix` |
| Button (Outline or Ghost xs) in the T slot | `action={<InputAction>…</InputAction>}` (`variant="ghost"`; an icon alone makes it 24 px square); in the L / T slot as `prefix` / `suffix` (the stepper demo) | `ds-input__action` · `--ghost` |
| Input Group Dropdown (State = Default · Hover · Focus · Disabled) | `<InputDropdown icon>` as a `DropdownMenu` trigger, passed as `action`; disabled with its Input | `ds-input__dropdown` |
| Input Group Block start · Block end | `blockStart` (names the input without a `label`) · `blockEnd` (describes it); `blockDivider` for the "Dividers" demo | `ds-input--block` · `ds-input__row` · `ds-input__block` · `--end` · `--divider` |
| — (the "Loading" demo) | `loading` (`true` / `'start'` for the leading icon, `'end'` for the trailing one): a turning spinner and `aria-busy` | `ds-input__icon--spin` |
| — | `addonBefore` · `addonAfter`: segments split off by a line | `ds-input__addon` |

## Input OTP

A one-time code typed into a row of character slots. Sort UI 2.0 **Input OTP** (Layout, State, Separator) and **OTP Slot** (Position, State, Value).

```tsx
<Field label="Verification code" error={wrong ? 'That code is not right.' : undefined}>
  <InputOTP groups={2} value={code} onValueChange={setCode} onComplete={verify} />
</Field>
<InputOTP aria-label="Verification code" layout="cells" />
```

| Figma property | React prop | CSS class |
|---|---|---|
| — | `length` (6), `value` / `defaultValue` / `onValueChange`, `onComplete` | `ds-input-otp` |
| Layout = Single group · Two groups · Three groups · Cells | `layout`: `"groups"` with `groups` 1 · 2 · 3, or `"cells"` | `ds-input-otp__group`, `ds-input-otp--cells` |
| Separator | `separator` (default true) | `ds-input-otp__separator` |
| State = Default · Invalid · Disabled | `invalid` (or a Field's error) · `disabled` | `ds-input-otp--invalid` · `--disabled` |
| OTP Slot State = Active | the slot the next character goes into while focused | `ds-input-otp__slot--active` |
| — | `pattern`: `"digits"` (default) · `"alphanumeric"` · a RegExp; `name`; `aria-label` | — |
| — ("Input OTP" demo) | `fullWidth`; `--otp-slot-width` / `--otp-slot-height` | `ds-input-otp--full-width` |

Slots are 32 × 32 on `field`, joined in 8 px rounded groups with 1 px dividers; Cells puts each slot in its own box, 8 px apart. One real `<input autocomplete="one-time-code">` lies invisible over the slots: typing, Backspace, paste (only accepted characters are kept) and the phone's code autofill all work, and screen readers meet one text field named by the Field's label or `aria-label`. Focus makes the next empty slot active with a blinking caret.

## Select

A field that opens a list of options: the WAI-ARIA select-only combobox (arrows, Home/End, PageUp/PageDown, Enter/Space, Escape, Tab, type-ahead). Sort UI 2.0 **Select**, **Select Item**, **Select Label**, **Select Separator** and **Select Content**, with the **Checkbox** and **Radio** components for `indicator`. Multi-select, tags, avatars and flags, captions, badges, notes and descriptions are ours; they wear the 2.0 look. The menu search and the menu button are in the [backlog](docs/backlog.md).

```tsx
<Select label="Owner" placeholder="Select a user" options={users} value={owner} onValueChange={setOwner} leadIcon={<RiUser3Line />} />
<Select label="Reviewers" options={users} multiple value={reviewers} onValueChange={setReviewers} />
<Select label="Reviewers" options={users} multiple tags defaultValue={['simon-alt']} />
<Select
  label="Region"
  name="region"
  options={[
    { label: 'Regions', caption: '3', options: [{ value: 'eu', label: 'Europe', caption: 'EU', badge: 'Default' }, { value: 'us', label: 'North America' }] },
    { type: 'separator' },
    { value: 'global', label: 'Global', icon: <RiGlobalLine /> },
  ]}
/>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Size | `size`: `xl` (40 px) · `lg` (36 px) · `default` (32 px, the default) · `sm` (28 px); the same heights as Button's and Input's sizes of the same name | `ds-field--<size>` |
| — (one style in 2.0) | `variant`: `default` · `shadow` (+ Shadow/xs) · `soft` (borderless, tinted) | `ds-select__trigger--<variant>` |
| Value = Placeholder / Filled | `placeholder` / `value` · `defaultValue` | `ds-select__value--placeholder` |
| State = Focus | focus (the menu opens on click or keys) | `:focus` |
| — (hover, ours) | a dark 1.5 px stroke, as in Input | `:hover` |
| State = Invalid · Field Error | `error` (replaces the description, sets `aria-invalid`, label turns red) | `ds-select__trigger--invalid` |
| State = Disabled | `disabled` (field and label at 50 %) | `ds-select__trigger--disabled` |
| Field Label · Description | `label` · `caption` (wired with `aria-labelledby` / `aria-describedby`) | `ds-field__label` · `ds-field__caption` |
| Leading icon | `leadIcon`; `tailIcon` sits before the chevron | `ds-select__icon` |
| Placeholder | `placeholder` | |
| Select Item | `options: [{ value, label, caption?, icon?, badge?, disabled? }]` | `ds-select__option` |
| Select Item State = Highlighted · Disabled; Selected | highlight (mouse or keys) · `disabled`; selected (check mark on the right) | `[data-highlighted]` · `[aria-disabled]` · `[aria-selected]` |
| Select Item Description | option `description` (second line, 12 px muted) | `ds-select__text` · `ds-select__description` |
| Select Label | `{ label, caption?, options }` (a group) | `ds-select__group-label` |
| Select Separator | `{ type: 'separator' }` | `ds-select__separator` |
| Select Content | the menu (popover, 12 px radius, Surface/Popover shadow; items 8 px) | `ds-select__menu` |
| Checkbox · Radio | `indicator`: `check` (default) · `checkbox` · `radio` (the Checkbox and Radio components, drawn inert: the option takes focus and clicks) | `ds-select__check` · `ds-checkbox` · `ds-radio` |
| — | `multiple` (`value`/`defaultValue` are arrays; options toggle and the menu stays open; the trigger lists the labels) | `[aria-multiselectable]` on the menu |
| — | `multiple tags`: each value is a `Badge` (sm, Neutral, Soft, Border, Close Icon). × removes it with the mouse, Backspace/Delete removes the last one, the menu toggles any; removals are announced. Tags that do not fit wrap onto more rows (default), or with `tagsOverflow="count"` stay on one row with a "+N" badge (its tooltip and screen-reader text name the hidden values). No buttons inside the combobox: the × is a pointer target only. | `ds-select__tags` · `--count` · `ds-select__more` · `ds-select__status` |
| — | option `media` (20 px picture: `<Avatar size="xs" shape="square" …/>`, a flag `<svg>`); a single select shows the selected option's `media` in place of the lead icon | `ds-select__media` in the option and the trigger |
| — | `{ type: 'caption', label }`: a note in the menu (read as the menu's description) | `ds-select__note` |

Forms: `name` submits the value through a hidden input (one per value with `multiple`, read them with `formData.getAll(name)`), and resetting the form restores `defaultValue`. The menu opens below the field and scrolls past 296 px; it does not flip near the bottom of the viewport yet.

## Accordion

A list of items whose headers show or hide their panels: the Sort UI 2.0 **Accordion** (a card holding **Accordion Item**s, each with a trigger slot, a content slot and a divider).

```tsx
<Accordion defaultValue="arrive">
  <AccordionItem value="arrive">
    <AccordionTrigger>When will my order arrive?</AccordionTrigger>
    <AccordionContent>
      <p>Most orders ship within 24 hours…</p>
    </AccordionContent>
  </AccordionItem>
</Accordion>
<Accordion type="multiple" variant="separated" value={open} onValueChange={setOpen}>…</Accordion>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Accordion (card surface) / "Accordion" demo / "Separated items" demo | `variant`: `card` (default), `flush`, `separated` | `ds-accordion`, `--flush`, `--separated` |
| Accordion Item State=Open | `value` / `defaultValue` / `onValueChange` on the Accordion; `type` (`single`, `multiple`), `collapsible` | `ds-accordion__item[data-state]` |
| Accordion Item State=Disabled | `disabled` on `AccordionItem` | `ds-accordion__trigger:disabled` |
| Divider | `divider` (default true; never under the last item) | `ds-accordion__item--no-divider` |
| trigger (slot) | `AccordionTrigger` (`icon` for the "With icons" demo) | `ds-accordion__trigger`, `__title`, `__chevron` |
| content (slot) | `AccordionContent` | `ds-accordion__content` |
| — | `headingLevel` (default 3) | `ds-accordion__heading` |

Each trigger is a button with `aria-expanded` and `aria-controls` inside a heading; each panel is a `role="region"` labelled by its trigger; it animates its height open and closed (no motion with `prefers-reduced-motion`) and is hidden once collapsed, so closed content leaves the tab order. Up / Down (wrapping), Home and End move between the enabled triggers; Enter or Space toggles. With `type="single"` (default) opening an item closes the others, and pressing the open one closes it unless `collapsible={false}`.

## Alert

A callout for a short message: Sort UI 2.0 **Alert** (Variant) with an icon, a title, a description and an action.

```tsx
<Alert icon={<CircleCheckIcon />} title="Booking confirmed" description="Your stay is booked for Sep 18 – 21." />
<Alert variant="destructive" icon={<CircleAlertIcon />} title="Payment failed" description="Your card was declined."
  action={<Button variant="outline" size="sm">Retry</Button>} />
```

| Figma property | React prop | CSS class |
|---|---|---|
| Variant = Default · Destructive | `variant`: `destructive` draws the title, icon and description in `destructive-foreground` | `ds-alert` · `ds-alert--destructive` |
| icon | `icon`: a 16 px icon using `currentColor`, decorative (hidden from screen readers) | `ds-alert__icon` |
| Title · Description | `title`; `description` or children (text, `<p>`s, a `<ul>`) | `ds-alert__title` · `ds-alert__description` |
| action | `action`: small buttons at the end | `ds-alert__action` |

It is a live region, so an alert added while the page is open is read out: `role="status"` by default and `role="alert"` when destructive. Pass another `role`, or `role={undefined}` for an alert that is part of the page from the start.

## Alert Dialog

A modal that asks to confirm an action: Sort UI 2.0 **Alert Dialog** (Size, Media, footer). A native `<dialog>` opened with `showModal()` and `role="alertdialog"`.

```tsx
<AlertDialog
  trigger={<Button variant="destructive">Delete account</Button>}
  variant="destructive"
  media={<TrashIcon />}
  title="Delete your account?"
  description="This permanently deletes your profile. You can't undo this."
>
  <AlertDialogCancel>Cancel</AlertDialogCancel>
  <AlertDialogAction variant="destructive" onClick={deleteAccount}>Delete account</AlertDialogAction>
</AlertDialog>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Size = default · sm | `size`: 448 px with the media beside the text, or 320 px centred with the buttons sharing the width | `ds-alert-dialog` · `ds-alert-dialog--sm` |
| Media | `media`: a 20 px icon on a 48 px tile; `variant="destructive"` tints it red (the "Destructive" demo) | `ds-alert-dialog__media` · `ds-alert-dialog--destructive` |
| Title · Description | `title` (`titleAs`, `h2` by default) names the dialog; `description` describes it | `ds-alert-dialog__title` · `__description` |
| footer | children: `AlertDialogCancel` (Outline) then `AlertDialogAction` (Default, or `variant="destructive"`) | `ds-alert-dialog__footer` |

Open it with `trigger`, or control it with `open` / `onOpenChange`. Focus starts on Cancel and stays in the dialog; the page behind is inert and does not scroll; Escape and Cancel close it and focus goes back to the trigger. A click on the backdrop does not close it, as it asks for an answer. The action closes it after `onClick` unless that calls `event.preventDefault()` (to keep it open while saving).

## Calendar

A month grid to pick a day or a range: the WAI-ARIA date grid. Sort UI 2.0 **Calendar** (Mode, Type), **Calendar Navigation** (Variant) and **Calendar Day** (Selection, Day, State).

```tsx
<Calendar selected={date} onSelect={setDate} />
<Calendar mode="range" selected={range} onSelect={setRange} numberOfMonths={2} />
<Calendar captionLayout="dropdown" min={new Date()} disabled={(d) => d.getDay() === 0} />
```

| Figma property | React prop | CSS class |
|---|---|---|
| Mode = single · range | `mode`; `selected` / `defaultSelected` / `onSelect` (a `Date`, or `{ from, to }`) | — |
| Type = panel · flat | `variant` | `ds-calendar--flat` |
| Calendar Navigation Variant = label · dropdown · dropdown-months · dropdown-years | `captionLayout`; `startMonth` / `endMonth` set the years | `ds-calendar__nav`, `ds-calendar__dropdown` |
| Calendar Day Selection = selected · range-start · range-middle · range-end | from `selected` | `[aria-pressed="true"]`, `ds-calendar__cell--range-*` |
| Calendar Day Day = today · outside · disabled | `today` (default the current date), `showOutsideDays`, `min` / `max` / `disabled` | `ds-calendar__day--today` · `--outside` · `:disabled` |
| Calendar Day State = hover · focus | `:hover` · `:focus-visible` | — |
| — (the demos) | `month` / `defaultMonth` / `onMonthChange`, `numberOfMonths`, `orientation`, `footer`, `aside`, `weekStartsOn`, `locale` | `ds-calendar--vertical`, `__footer`, `__aside` |

The panel is a 256 px popover surface (14 px radius, Surface/Popover); flat drops the surface, e.g. inside a Popover or Card. Days are 28 px tall and share the month's width; the selected day is primary, today fill-2, and a range draws a fill-2 band rounded at its ends and where a week starts or ends. Several months sit side by side (the navigation on the last) or stacked (on the first). Each grid is one Tab stop: the arrow keys move by a day or a week (crossing months), Home and End go to the week's ends, Page Up and Page Down by a month (Shift: a year), Enter or Space picks. Days are named in full ("Friday, March 27, 2026") and today is `aria-current="date"`; month and weekday names come from Intl in `locale`.

## Card

A surface for related content and actions: Sort UI 2.0 **Card** (Size, Media) with its slots as parts. Every part is optional; content gets the space above or below when it starts or ends the card.

```tsx
<Card as="article">
  <CardMedia><img src={photo} alt="Lake at dusk" /></CardMedia>
  <CardHeader title="Lakeside cabin" description="Entire cabin · 2 guests" action={<Button variant="outline" size="sm">Share</Button>} />
  <CardContent>A timber cabin on the shore of the lake…</CardContent>
  <CardFooter justify="between">…price… <Button>Reserve</Button></CardFooter>
</Card>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Size = default · sm | `<Card size>`: 20 px or 16 px around the parts; `as` (`div` · `article` · `section` · `li`) | `ds-card` · `ds-card--sm` |
| Media (16:9) | `<CardMedia ratio>` with an `<img>` (needs `alt`), `<video>` or `<svg>` | `ds-card__media` |
| header: Title · Description · action | `<CardHeader title titleAs description icon action>` (`titleAs` `h3` by default; set it to fit the page) | `ds-card__header` · `__title` · `__description` · `__icon` · `__action` |
| content | `<CardContent>` | `ds-card__content` |
| footer | `<CardFooter justify muted>`: `end` (default) · `start` · `between`; `muted` puts it on a fill-1 band (the "With action" demo) | `ds-card__footer` · `--start` · `--between` · `--muted` |

The card does not clip its content, so menus and tooltips inside it can overflow; media is rounded with the card's top corners.

## Carousel

Slides shown one (or a few) at a time: Sort UI 2.0 **Carousel** (Orientation), following the WAI-ARIA carousel pattern.

```tsx
<Carousel aria-label="Destinations">
  <CarouselSlide>…</CarouselSlide>
  <CarouselSlide>…</CarouselSlide>
</Carousel>
<Carousel aria-label="New albums" perView={3} gap={8}>…</Carousel>
<Carousel aria-label="Upcoming events" orientation="vertical" perView={2} gap={8} slideSize={88}>…</Carousel>
<Carousel aria-label="Getting started" indicators>…</Carousel>
<Carousel aria-label="Photos" controls="overlay" indicators gap={0}>…</Carousel>
<Carousel aria-label="Reviews" controls="none" index={index} onIndexChange={setIndex}>…</Carousel>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Orientation = Horizontal · Vertical | `orientation`; vertical slides are `slideSize` px tall (default 192) | `ds-carousel` · `ds-carousel--vertical` (`--carousel-slide-size`) |
| Previous · Next | Button Variant=Outline, Size=sm, icon only, 20 px from the viewport; disabled at the ends · `controls="overlay"` (round translucent buttons over the bottom corners, for media slides: keep text out of the bottom 52 px; each control and the dot pill stay dark (white arrow) on light and grey content and turn white (black arrow) only on near-black content, read from a slide's `tone`, an `<img>`'s pixels or a background colour or gradient; `controlsTone` fixes it) · `controls="none"` | `ds-carousel__previous` · `__next` · `__control` · `ds-carousel--overlay` |
| viewport › slides | `perView` (slides in view, stepping one at a time) · `gap` (default 16 px) · `index` / `defaultIndex` / `onIndexChange` | `ds-carousel__viewport` · `__track` · `__slide` (`--carousel-index`, `--carousel-per-view`, `--carousel-gap`) |
| Indicators (the "With indicators" demo) | `indicators`: a 16 px pill for the current position, 6 px dots for the rest | `ds-carousel__indicators` · `__indicator` |
| — | `slideLabel` (default "1 of 3") · `<CarouselSlide>` fills its slide | — |

The carousel is a `region` with `aria-roledescription="carousel"`, named with `aria-label`; each slide is a `group` with `aria-roledescription="slide"`. Slides out of view are `aria-hidden` and `inert`, so Tab skips them. The arrow keys (Up and Down when vertical), Home and End move it while the viewport has focus, and a swipe works on touch. The track slides 300 ms; with reduced motion it jumps.

## Chart

Bar, line, area, pie and radial charts: the Sort UI 2.0 **Chart** page, built from **Chart Grid**, **Chart Axis**, **Chart Bar** (Vaiant, Orientation), **Chart Reference Line**, **Chart Tooltip** and **Swatch** (Variant). Drawn with HTML and SVG, no chart library.

```tsx
const data = [{ month: 'Jan', web: 186, ios: 80 }, { month: 'Feb', web: 305, ios: 200 } /* … */];
const series = [{ key: 'web', label: 'Web' }, { key: 'ios', label: 'iOS' }];

<BarChart aria-label="Visitors" data={data} index="month" series={series} stacked />
<LineChart aria-label="Visitors" data={data} index="month" series={series} curve="monotone" references={[{ value: 250, label: 'Goal' }]} />
<AreaChart aria-label="Deploys" data={deploys} index="month" series={[{ key: 'deploys', label: 'Deploys' }]} curve="step" />
<PieChart aria-label="Browsers" variant="donut" data={[{ label: 'Chrome', value: 275 }, { label: 'Safari', value: 200 }]} value="925" caption="Visitors" />
<RadialChart aria-label="7,240 of 10,000 steps" variant="progress" data={[{ label: 'Steps', value: 7240 }]} max={10000} value="7,240" caption="Steps" />
<ChartLegend items={[{ label: 'Web', color: 'var(--ds-chart-7)' }, { label: 'iOS', color: 'var(--ds-chart-3)' }]} />
```

| Figma | React prop | CSS class |
|---|---|---|
| Chart Grid | `grid` (intervals, default 6; `0` hides it) · `<ChartGrid lines vertical>` | `ds-chart__grid` · `__grid-line` |
| Chart Axis Axis = X · Y | the `index` field of each row (bars), or `ticks` (lines with more points than labels); a value axis with `yAxis={{ side, ticks, format }}`; categories on the left of horizontal bars · `<ChartAxis>` | `ds-chart__axis--x` · `--y` · `--categories` · `--values` |
| Chart Bar Vaiant = Default · Capped, Orientation = Vertical · Horizontal | `<BarChart variant layout stacked labels>`: bands 8 px in, grouped bars 4 px apart | `ds-chart__band` · `ds-chart__bar` · `--capped` · `--stacked` · `ds-chart--horizontal` |
| Line and Area samples Default · Linear · Step · Multiple · Dots | `<LineChart curve dots area min>` · `<AreaChart>`: 1.5 px lines; areas fade from 15 % to 0 | `ds-chart__lines` · `__line` · `__area-stop` · `__dot` |
| Chart Reference Line | `references={[{ value, label }]}`: 1 px, dashed 4/4, the label above its end | `ds-chart__reference` · `__reference-label` |
| Chart Tooltip | on hover or keyboard focus (`tooltip`, `tooltipLabel`, `formatValue`; `activeIndex` / `defaultActiveIndex` / `onActiveIndexChange`) · `<ChartTooltip label items description>` | `ds-chart-tooltip` · `ds-chart__tooltip` · `__band--active` · `__cursor` |
| Swatch Variant = Default · Line · Line Horizontal · Dashed · Dashed Horizontal | `<ChartSwatch variant color>` | `ds-chart-swatch` · `--line` · `--line-horizontal` · `--dashed` · `--dashed-horizontal` |
| Pie samples Default · Donut · Donut with Label | `<PieChart variant data size value caption>`: slices clockwise from 12 o'clock, the donut 10 % thick | `ds-chart-pie` · `__slice` · `__center` |
| Radial samples Simple · Stacked · Text | `<RadialChart variant="rings" · "half" · "progress" max>` | `ds-chart-pie--rings` · `--half` · `--progress` · `__track` |
| Totals (demos) | `<ChartLegend variant="totals" columns>`; header legend: `variant="inline"` | `ds-chart-legend` · `--totals` |

A series takes `{ key, label, color }`; without a colour the charts use `--ds-chart-7`, `-3`, `-5`, `-6`, `-1`… in turn, as the demos do. The plot is a `group` named with `aria-label` (or `aria-labelledby`); it takes focus, the arrow keys (Up and Down for horizontal bars), Home and End move between categories, Escape clears, and the tooltip (a `status`) describes the plot. Every chart also renders its data as a visually hidden table; pies and rings are named images.

## Checkbox

A native `<input type="checkbox">` drawn as the Sort UI 2.0 **Checkbox**, alone or in a **Field** Orientation=Horizontal (label, description, error), and **Field Group** for a set of checkboxes under a legend. Indeterminate is ours: Figma's demos draw it with a minus on the unchecked box.

```tsx
<Checkbox label="Subscription renewal emails" caption="Send customers email receipts" checked={renewals} onCheckedChange={setRenewals} />
<Checkbox label="Accept the terms" name="terms" required error={termsError} />
<Checkbox aria-label="Select all rows" checked={all} indeterminate={some && !all} onCheckedChange={selectAll} />
<CheckboxGroup label="Import from Tunely" caption="Choose what to bring over to your new library.">
  <Checkbox label="Playlists" name="import" value="playlists" />
  <Checkbox label="Liked songs" name="import" value="liked" defaultChecked />
</CheckboxGroup>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Checked | `checked` · `defaultChecked`; `onCheckedChange(checked)` or the native `onChange` | `ds-checkbox__input:checked` |
| State = Focus | keyboard focus (ring stroke and a 3 px ring) | `:focus-visible` |
| State = Disabled | `disabled` (the checkbox at 50 %; in a Field the label and description too) | `:disabled` |
| State = Invalid | `invalid`, or `error` in a Field (sets `aria-invalid`, the label turns red) | `[aria-invalid="true"]` |
| — | `indeterminate` (minus on the unchecked box; a click clears it) | `:indeterminate` |
| Field Orientation = Horizontal · Field Label · Description · Error | `label` · `caption` · `error` (replaces the description, as in Input); wired with `<label for>` and `aria-describedby` | `ds-field--horizontal` · `ds-field__control` · `ds-field__content` |
| Field Control = Start · End | `control`: `start` (default) · `end` | `ds-field--control-end` |
| Choice Card | `card`: the field in a bordered 16 px card, filled when checked; a click anywhere on the card toggles it; hover gives it a dark 1.5 px stroke | `ds-field--card` |
| Field Group | `<CheckboxGroup label caption error disabled>`: a `<fieldset>` with a legend, fields 12 px apart | `ds-fieldset` · `ds-fieldset__legend` · `ds-fieldset__fields` |

Without `label`, the types require `aria-label` or `aria-labelledby`. Other props (`name`, `value`, `required`, `ref`…) go to the input.

## Item

A row with media, a title and description, and actions: the Sort UI 2.0 **Item**, **Item Media**, **Item Group** and **Item Separator**.

```tsx
<ItemGroup aria-label="Backups">
  <Item
    variant="outline"
    media={<ItemMedia variant="image"><DatabaseIcon /></ItemMedia>}
    title="Production database"
    description="Snapshot of 14 tables."
    actions={<Button variant="outline" size="sm">Restore</Button>}
  />
  <Item variant="muted" href="/audit" title="Open the audit log" actions={<ChevronRight />} />
</ItemGroup>
<Item as="label" title="Error alerts" actions={<Switch aria-labelledby="…" />} />
```

| Figma property | React prop | CSS class |
|---|---|---|
| Variant | `variant`: `default`, `outline`, `muted` | `ds-item--outline`, `--muted` |
| Size | `size`: `default`, `sm`, `xs` | `ds-item--sm`, `--xs` |
| State=Hover / Focus | rows that are one action: `href` (link), `as="button"`, `as="label"` | `ds-item--interactive` |
| header / footer slots | `header`, `footer` | `ds-item__header`, `__footer` |
| media slot (Item Media Icon / Image) | `media` (`ItemMedia variant="icon" \| "image"`, an Avatar, a Radio…) | `ds-item__media`, `ds-item-media--image` |
| content slot | `title`, `description`, `children` | `ds-item__title`, `__description` |
| actions slot | `actions` | `ds-item__actions` |
| Item Group / Item Separator | `ItemGroup` (`variant="joined"` for the "Navigation" demo), `ItemSeparator` | `ds-item-group`, `--joined` |
| — | `flush` (no padding, "Separated list" demo) | `ds-item--flush` |

`ItemGroup` is a list (`<ul>`); each Item is a list item and an `ItemSeparator` is a hidden line between them. A row with its own buttons stays a `<div>` so the buttons keep their own focus; a row that is one action becomes a link, button or label (around a Switch, Radio or Checkbox, so a click anywhere toggles it) and takes Figma's Hover and Focus states. Item Media icons are decorative (`aria-hidden`).

## Kbd

Keyboard keys and shortcuts: Sort UI 2.0 **Kbd** (Variant, Size, Key, Icon) and **Kbd Group**.

```tsx
<KbdGroup>
  <Kbd label="Command">⌘</Kbd>
  <Kbd>K</Kbd>
</KbdGroup>
<Kbd>Space</Kbd>
<Kbd icon={<CornerDownLeftIcon />} label="Enter" />
<Kbd variant="inverted" size="sm">Esc</Kbd>   {/* on dark surfaces, as in Tooltip */}
```

| Figma property | React prop | CSS class |
|---|---|---|
| Variant = Default · Inverted | `variant`: `default` (muted key on fill-2) · `inverted` (background-coloured key on a 20 % background tint, for dark surfaces) | `ds-kbd` · `ds-kbd--inverted` |
| Size = default · sm | `size`: `default` (20 px) · `sm` (16 px) | `ds-kbd--sm` |
| Key · Show key | children | — |
| Icon · Icon swap | `icon` (12 px, the key colour) | `ds-kbd > svg` |
| — | `label`: a spoken name for a symbol ("Command" for ⌘); the symbol is then hidden from screen readers | `ds-kbd__label` |
| Kbd Group | `<KbdGroup>`: the keys of one shortcut, 2 px apart (a `<kbd>` of `<kbd>`s, as HTML marks a key combination) | `ds-kbd-group` |

Input's `shortcut` (one key, also `aria-keyshortcuts`) and Tooltip's `shortcut` (Inverted sm keys) draw the same keys; for several keys in an Input, put a `KbdGroup` in `suffix` and set `aria-keyshortcuts` yourself.

## Marker

A quiet line in a feed or a chat — an event, a date between messages, a step: Sort UI 2.0 **Marker** (Variant, Icon, Trailing icon).

```tsx
<Marker icon={<UserPlusIcon />}>Alex from Support joined the chat</Marker>
<Marker variant="separator">Today</Marker>
<Marker icon={<CheckIcon />}>Refund issued · <a href="/receipt">View receipt</a></Marker>
<Marker loading>Comparing guest reviews…</Marker>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Variant = Default · Separator · Border | `variant`: `separator` centres the text between two rules; `border` puts a rule 8 px under it | `ds-marker` · `ds-marker--separator` · `ds-marker--border` |
| Icon · Trailing icon | `icon` · `trailingIcon` (16 px, `currentColor`, decorative) | `ds-marker__icon` |
| Text | children; links inside stay muted and underlined | `ds-marker__content` |
| — (the "Loading" demo) | `loading`: a spinner in the foreground colour (still with reduced motion) | `ds-marker__icon--spin` |

It is plain text: give a list of steps `role="list"` / `listitem` (and `aria-current="step"`) or put markers in your own list, as the "Loading" story does.

## Menubar

An application menu bar: the Sort UI 2.0 **Menubar** and **Menubar Trigger**, each opening a Dropdown Menu.

```tsx
<Menubar aria-label="Editor">
  <MenubarMenu label="File">
    <DropdownMenuItem shortcut="⌘N">New Tab</DropdownMenuItem>
    <DropdownMenuSub label="Share">…</DropdownMenuSub>
  </MenubarMenu>
  <MenubarMenu label="View">
    <DropdownMenuCheckboxItem type="menubar" checked={urls} onCheckedChange={setUrls}>Always Show Full URLs</DropdownMenuCheckboxItem>
  </MenubarMenu>
</Menubar>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Menubar ("triggers" slot) | `Menubar` (`aria-label`, `defaultValue`) | `ds-menubar` |
| Menubar Trigger "Label" | `MenubarMenu label` | `ds-menubar__trigger` |
| Menubar Trigger State=Hover / Open | the pointer; an open menu | `[aria-expanded="true"]` |
| Menubar Trigger "slot" (the menu) | `MenubarMenu` children: Dropdown Menu items (`type="menubar"` puts checkbox and radio checks on the left) | `ds-dropdown__content` |

It follows the WAI-ARIA menubar pattern: `role="menubar"` with `menuitem` triggers and one Tab stop; Arrow Left / Right (Home / End) move between the triggers; Enter, Space or Arrow Down opens a menu on its first item (Arrow Up on its last). While a menu is open, Arrow Left / Right in it, or pointing at another trigger, switches to that menu; submenus keep their own Left / Right. Escape closes the menu and returns focus to its trigger; a click outside closes it.

## Message

One chat message laid out around its bubbles: Sort UI 2.0 **Message** (Align, Avatar, Footer), with the demos' Message Group and typing line.

```tsx
<div role="log" aria-label="Payments thread">
  <MessageGroup avatar={<Avatar initials="J" name="Jonas Lindqvist" />}>
    <Message sender="Jonas Lindqvist" badge={<Badge shape="pill">Payments</Badge>}>
      <Bubble variant="muted">Weekly checkout digest is in.</Bubble>
    </Message>
    <Message footer="Today, 9:02 AM">
      <Bubble variant="muted">Only invoices still use the old flow.</Bubble>
    </Message>
  </MessageGroup>
  <Message align="end" avatar={<Avatar initials="M" name="Mira Okafor" />} footer="9:05 AM · Seen by Jonas">
    <Bubble>Great. Are invoices blocked on capacity?</Bubble>
  </Message>
  <MessageTyping>Olivia is typing…</MessageTyping>
</div>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Align = Start · End | `align`: theirs with the avatar on the left · yours with it on the right | `ds-message` · `--end` |
| Avatar = True · False | `avatar` (an `Avatar`, 32 px column, 8 px from the bubbles, level with the last bubble's bottom); none drops the column, `avatarSpace` keeps it empty | `ds-message__avatar` · `--no-avatar` |
| bubbles | children: `Bubble`s, a carousel, a file… 8 px apart, hugging up to 320 px | `ds-message__bubbles` |
| header | `sender` (12/16 Medium) and `badge`, or a custom `header`, 8 px above the bubbles | `ds-message__header` · `__sender` |
| Footer = True | `footer`: the time, receipts, actions or a send error, 12/16 muted, 8 px below | `ds-message__footer` |
| Message Group (demos) | `<MessageGroup align avatar>`: one sender's messages 8 px apart, the avatar on the last one | `ds-message-group` |
| typing-shimmer (demo) | `<MessageTyping>`: a 12/16 Medium line with a light sweeping across it (still with reduced motion), `role="status"` | `ds-message-typing` |

Put a conversation in an element with `role="log"` and a name so new messages are announced. Avatars take `--avatar-fill` and `--avatar-ink` for the coloured fallbacks the demos use. The "With a trace" demo waits for AI Trace.

## Message Scroller

A chat transcript in a fixed height: Sort UI 2.0 **Message Scroller** (Fade, Button end, Button start, content).

```tsx
const scroller = useRef<MessageScrollerHandle>(null);

<MessageScroller aria-label="Conversation" anchorOffset={64} controlRef={scroller} style={{ height: 440 }}>
  {turns.map((turn) => (
    <MessageScrollerItem key={turn.id} id={turn.id} scrollAnchor={turn.role === 'user'}>
      <Message align={turn.role === 'user' ? 'end' : 'start'}>
        <Bubble variant={turn.role === 'user' ? 'muted' : 'ghost'}>{turn.text}</Bubble>
      </Message>
    </MessageScrollerItem>
  ))}
</MessageScroller>

scroller.current?.scrollToItem('turn-12');
```

| Figma property | React prop | CSS class |
|---|---|---|
| content | children: `MessageScrollerItem`s (an `id` to jump to, `scrollAnchor` for a turn that settles near the top edge) holding Messages and Markers, 32 px apart | `ds-message-scroller__content` · `__item` |
| Fade | `fade` (default true): 40 px from the background at 5 % to the surface (`--message-scroller-surface`, default card), while there is more below | `ds-message-scroller__fade` |
| Button end | `scrollToEndButton` (default true): an outline sm icon button 16 px above the bottom, while the reader is above the live edge (`scrollToEndLabel`) | `ds-message-scroller__to-end` |
| Button start | `scrollToStartButton` (default false): the same 16 px below the top, while the reader is below the first message (`scrollToStartLabel`) | `ds-message-scroller__to-start` |
| "Following the Live Edge" demo | `autoScroll` (default true): messages that arrive or stream keep the live edge in view while the reader is at it | — |
| "Anchoring Turns", "Group Chat", "Keeping Context Visible" demos | a new `scrollAnchor` turn added at the end settles at the top edge with `anchorOffset` px of the previous reply in view; room below it lets it get there before its reply fills the view | `ds-message-scroller__spacer` |
| "Opening Saved Threads" demo | `defaultScrollPosition`: `end` (default) · `start` · `last-anchor` | — |
| "Loading Earlier Messages" demo | messages added above keep the first visible message in place, the same in every browser | — |
| "Animating New Messages" demo | `animation`: `none` (default) · `fade` · `slide` · `scale`, for turns added at the end (still with reduced motion) | `[data-animation]` · `__item[data-entering]` |
| "Jumping to Messages" demo | `controlRef`: `scrollToStart()`, `scrollToEnd()`, `scrollToItem(id)` | — |
| "Tracking the Reader's Position" demo | `onAnchorChange(id)`: the anchored turn at the top edge as the reader scrolls | — |
| "Reading Scroll State" demo | `onScrollStateChange({ atStart, atEnd })` | `[data-at-start]` · `[data-at-end]` |

The transcript is a focusable `role="log"` (name it with `aria-label`), so new messages are announced and the arrow keys, Page Up/Down, Home and End scroll it. The buttons hide once used, and focus moves to the log. Figma draws no scrollbar, and neither does the code; the buttons and the keyboard move through it. The demos' composer is a stand-in until AI Chat Composer ships.

## Navigation Menu

A site's main navigation: the Sort UI 2.0 **Navigation Menu**, **Navigation Menu Trigger**, **Navigation Menu Content** and **Navigation Menu Link**.

```tsx
<NavigationMenu aria-label="Main">
  <NavigationMenuItem label="Product" width="368px">
    <NavigationMenuList columns={2}>
      <NavigationMenuLink href="/hosting" title="Hosting" description="Deploy from Git" icon={<ServerIcon />} />
      <NavigationMenuLink href="/databases" title="Databases" description="Postgres and Redis" />
    </NavigationMenuList>
  </NavigationMenuItem>
  <NavigationMenuItem href="/pricing" label="Pricing" active />
</NavigationMenu>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Navigation Menu Trigger Type=Trigger | `NavigationMenuItem label` with panel content | `ds-navigation-menu__trigger` (a button) |
| Navigation Menu Trigger Type=Link | `NavigationMenuItem href` | `ds-navigation-menu__trigger` (a link) |
| Trigger State=Hover / Focus | pointer and keyboard | — |
| Trigger State=Active | an open trigger; `active` on a link (`aria-current="page"`) | `[aria-expanded="true"]`, `[aria-current="page"]` |
| Trigger State=Disabled | `disabled` | — |
| Navigation Menu Content | the item's children; `width`, `align="end"`, `flush` | `ds-navigation-menu__content`, `--end`, `--flush` |
| Navigation Menu Link (State=Hover / Active) | `NavigationMenuLink` (`title`, `description`, `icon`, `iconPlacement`, `active`) | `ds-navigation-menu__link`, `--top` |
| — | `NavigationMenuList columns` ("Grid" demo) | `ds-navigation-menu__links` |

The menu is a `nav` landmark with a list of items; a trigger is a button with `aria-expanded` and `aria-controls` whose panel follows it in the reading order, so Tab moves from the trigger into its links (it is not an ARIA menu: the links are ordinary links). Enter, Space or a click toggles a panel, Arrow Down opens it and focuses the first link, and resting the mouse on a trigger opens it (touch uses the click). One panel is open at a time; Escape returns focus to its trigger, and Tab out of the item or a click outside closes it. Arrow Left / Right, Home and End move between the top-level items.

## Pagination

Page links with Previous and Next: the Sort UI 2.0 **Pagination** and **Pagination Ellipsis** (built from Ghost and Outline Buttons).

```tsx
<Pagination page={page} pageCount={12} onPageChange={setPage} />
<Pagination page={5} pageCount={12} getHref={(p) => `?page=${p}`} />
<Pagination iconsOnly page={page} pageCount={5} onPageChange={setPage} />
```

| Figma | React prop | CSS class |
|---|---|---|
| Previous / Next (Ghost Buttons with a chevron) | `labels.previous` / `labels.next` | `ds-pagination__edge` |
| Link (32 px Ghost Button) / Link (active) (Outline) | `page`, `pageCount`, `onPageChange`, `getHref` | `ds-pagination__page`, `aria-current="page"` |
| Pagination Ellipsis | `siblingCount`, `boundaryCount` (which pages show around a gap) | `ds-pagination__ellipsis` |
| "Icons only" demo | `iconsOnly`, `showFirstLast` | `ds-button--icon-only` |
| — | `align` (`center`, `start`), `labels` (other languages), `aria-label` | `ds-pagination--start` |

It is a `nav` landmark (named "Pagination" unless you pass `aria-label`) holding a list of buttons, or links with `getHref`. Each page link is named "Page 3" (`labels.page`); the current one has `aria-current="page"`. Previous / Next (and First / Last) are disabled on the first / last page; disabled links lose their `href`. Ellipses are `aria-hidden`. The pages shown are the first and last (`boundaryCount`), the current one with `siblingCount` on each side, and an ellipsis for each gap; a gap of one page shows that page instead (page 2 of 12 → 1 2 3 … 12). `paginationRange(page, pageCount, siblingCount, boundaryCount)` is exported for custom layouts (from `ds-react` and `ds-core`, which the Angular Pagination shares). The "Previous and next" and "Rows per page" demos are layouts made of Button and Select (see the stories).

## Permission Request

A pattern from the Sort UI 2.0 **Patterns** page: an agent asks for one specific right (**Permission Request**, node `6108:1474`).

```tsx
<PermissionRequest
  agent="Support agent" action="read #billing"
  tool="Slack · Acme workspace" toolIcon={<RiSlackFill />}
  reason="To answer Ana Silva’s question about a double charge, it needs to see what billing said last week."
  state={state} duration={duration}
  onAllow={(d) => allow(d)} onDeny={deny} onRevoke={revoke}
  outcome="Support agent · 52 min left"
>
  <PermissionRequestScope can={['Read messages in #billing']} cannot={['Post, edit or delete messages']} />
</PermissionRequest>
```

| Figma | React prop | CSS class |
|---|---|---|
| Header: agent tile, "Agent wants to action", tool | `agent`, `action`, `icon` (a robot by default), `tool`, `toolIcon` (12 px) | `ds-permission__header` · `__icon` · `__title` · `__tool` |
| Why | `reason` (muted, a 2 px rule at its start) | `ds-permission__reason` |
| It can · It cannot | `PermissionRequestScope` (`can`, `cannot`: lists with green checks and muted crosses) | `ds-permission__section` · `__list` · `__item--can` · `--cannot` |
| Files | `PermissionRequestFiles` (`files` with name and size, `total`: the count badge and "N more") | `ds-permission__section--files` · `__file` · `__size` · `__more` |
| For how long: Just once · 1 hour · Always | a Toggle Group (sm, 4 px apart); `durations`, `duration` / `defaultDuration` / `onDurationChange`; the Allow button says it ("Allow for 1 hour") | `ds-permission__duration` |
| Destructive | `destructive`: a red Tint badge, only "Just once", a note, and a destructive Allow | `ds-permission--destructive` |
| Deny (Esc) · Allow (↵) | `onDeny`, `onAllow(duration)`; Esc and Enter work anywhere in the card (Enter not on buttons, links or fields) | `ds-permission__footer` |
| Answered: allowed, denied, expired | `state` `allowed` · `denied` · `expired`: one status line (`outcomeTitle` or "Allowed for 1 hour · read #billing", `outcome`) with Revoke (outlined, `onRevoke`), Change (`onChange`) or Ask again (`onAskAgain`) | `ds-permission--answered` · `__answered` · `__status--allowed` · `--denied` · `--expired` |
| Texts | `labels` (and on the scope and files), for other languages | — |

## Popover

A small non-modal panel that opens from a button, with a title, a description and any content: Sort UI 2.0 **Popover** (header, content, Actions).

```tsx
<Popover trigger={<Button variant="outline">Share</Button>} title="Share this playlist" description="Anyone with the link can listen along." align="start">
  <Input aria-label="Playlist link" readOnly defaultValue="https://sort.fm/p/late-night-focus" />
  <PopoverActions>
    <PopoverClose><Button size="sm">Done</Button></PopoverClose>
  </PopoverActions>
</Popover>
```

| Figma property / layer | React prop | CSS class |
|---|---|---|
| header: Title, Description | `title`, `description` | `ds-popover__header`, `__title`, `__description` |
| content | children | `ds-popover__body` |
| Actions | `PopoverActions` | `ds-popover__actions` |
| — (the demos' placements) | `side`: `bottom` (default) · `top` · `left` · `right`; `align`: `center` (default) · `start` · `end` | `ds-popover__content--top` · `--left` · `--right`, `--start` · `--end` |
| width 288 | `width` (any CSS length) | `--popover-width` |

The trigger gets `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`; the panel is a `role="dialog"` named by its title (or `aria-label`). It opens 4 px from the trigger and focus moves to its first control. Escape closes it and returns focus to the trigger; a click outside or focus leaving the trigger and the panel closes it. `PopoverClose` makes a button inside close it. `open`, `defaultOpen` and `onOpenChange` work as usual.

## Progress

How far a task has got: Sort UI 2.0 **Progress** (Variant, header, footer) and **Progress circle** (Value).

```tsx
<Progress label="Copying" value={54} description="2.5GB of 5GB" />
<Progress label="Storage" value={70} valueLabel="Used: 70GB of 100GB" />
<Progress variant="dashed" label="Steps" value={3} max={10} valueLabel="3/10 completed" />
<Progress label="Preparing your export" />            {/* no value: indeterminate */}
<ProgressCircle value={75} label="75%" aria-label="Tailwind CSS" />
```

| Figma property | React prop | CSS class |
|---|---|---|
| Variant = Default · Dashed | `variant`: one bar · one 4 px segment per step (`max` steps, `value` done; meant for a handful of steps, as Figma's 10) | `ds-progress__track` · `ds-progress__track--dashed` · `ds-progress__step--done` |
| header › Label · Value | `label` (names the bar; otherwise `aria-label`) · `valueLabel` (default "54%" or "3/10"; read as the value; `false` hides it) | `ds-progress__label` · `ds-progress__value` |
| track › Indicator | `value` of `max` (default 100); none: indeterminate (a sliding third; with reduced motion a still, half-tint bar) | `ds-progress__indicator` (`--progress`) · `ds-progress__track--indeterminate` |
| footer › Description | `description` (also describes the bar) | `ds-progress__description` |
| Progress circle Value = Empty · Filled | `<ProgressCircle value max label size thickness variant>`: 72 px by default, a ring 10 % of the size from 12 o'clock; `variant="destructive"` (the "Circle" demo's warning) | `ds-progress-circle` (`--progress`, `--progress-circle-size`, `--progress-circle-thickness`) |

Both are `role="progressbar"` with `aria-valuenow`, `aria-valuemax` and the shown value as `aria-valuetext`.

## Radio

Native `<input type="radio">`s drawn as the Sort UI 2.0 **Radio**, in a **Radio Group** (a fieldset with a legend that shares the name, the value and Invalid with its radios, so the arrow keys and forms work as usual), with **Field** Orientation=Horizontal for labels and **Choice Card** for `card`.

```tsx
<RadioGroup label="Streaming quality" caption="Higher quality uses more data." value={quality} onValueChange={setQuality}>
  <Radio value="auto" label="Automatic" />
  <Radio value="high" label="High · 320 kbps" />
  <Radio value="lossless" label="Lossless" disabled />
</RadioGroup>
<RadioGroup label="Billing period" name="plan" defaultValue="yearly" required error={planError}>
  <Radio card control="end" value="monthly" label="Monthly" caption="$12 a month, cancel any time." />
  <Radio card control="end" value="yearly" label="Yearly" caption="$120 a year — two months free." />
</RadioGroup>
<RadioGroup label="Default landing page" columns={2}>…</RadioGroup>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Checked | the group's `value` · `defaultValue` · `onValueChange(value)`; a lone radio takes `checked` / `defaultChecked` | `ds-radio__input:checked` · `ds-radio__dot` |
| State = Focus | keyboard focus (ring stroke and a 3 px ring) | `:focus-visible` |
| State = Disabled | `disabled` on a radio or the whole group (the radio at 50 %; in a Field the label and description too) | `:disabled` |
| State = Invalid | the group's `invalid`, or `error` (replaces the description); a radio's own `invalid` (sets `aria-invalid`, the label turns red) | `[aria-invalid="true"]` |
| Radio Group (Field Group) | `<RadioGroup label caption error invalid name required disabled columns>`: a `<fieldset>` with a legend, radios 12 px apart (choice cards 8 px); `columns` lays them out in a grid | `ds-fieldset` · `ds-fieldset__fields--grid` (`--fieldset-columns`) |
| Field Orientation = Horizontal · Field Label · Description · Control = Start · End | `label` · `caption` · `control`: `start` (default) · `end` | `ds-field--horizontal` · `ds-field--control-end` |
| Choice Card (Title, Description, Checked, State) | `card` (filled when checked; a click anywhere selects; focus puts the ring on the card; hover draws a dark 1.5 px stroke) | `ds-field--card` |

Without `label`, the types require `aria-label` or `aria-labelledby`. Other props (`value`, `ref`…) go to the input.

## Button Group

Buttons, an Input or a Select joined into one control: Sort UI 2.0 **Button Group** (Orientation), its **Button** set (Start, Middle, End) and **Button Group Text**. The items touch, only the group's outer corners are rounded, and each item after the first drops the stroke it shares with the previous one; Secondary and Ghost buttons are split by a hairline. A group of groups spaces them 8 px apart (Figma's "Button Group" and "Nested" demos). A group has `role="group"` and needs a name.

```tsx
<ButtonGroup aria-label="Review">
  <Button variant="outline">Preview</Button>
  <Button variant="outline">Share</Button>
</ButtonGroup>
<ButtonGroup aria-label="Follow">
  <Button variant="outline">Follow</Button>
  <DropdownMenu trigger={<Button variant="outline" icon={<ChevronDown />} aria-label="More follow options" />} align="end">…</DropdownMenu>
</ButtonGroup>
<ButtonGroup aria-label="Website">
  <ButtonGroupText>https://</ButtonGroupText>
  <Input aria-label="Website" placeholder="example.com" />
</ButtonGroup>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Orientation = Horizontal · Vertical | `orientation`: `horizontal` (default) · `vertical` | `ds-button-group` · `ds-button-group--vertical` |
| Button Variant = Start · Middle · End | any `Button` (or a Dropdown Menu's button trigger) in the group, by position | `ds-button-group > .ds-button` (uses `--btn-stroke-shape`) |
| Button Group Text (Label, Icon) | `<ButtonGroupText icon>`: the field fill, 12 px padding, xs medium | `ds-button-group__text` |
| items (Input, Select) | an `Input` or a `Select` takes the room left by the buttons | `ds-button-group > .ds-field` |
| nested Button Groups | a `ButtonGroup` of `ButtonGroup`s: 8 px apart, each with its own corners | `ds-button-group:has(> .ds-button-group)` |

The focused item rises above its neighbours so its ring is not covered. Without `aria-label` or `aria-labelledby` the types report an error.

## Textarea

A native `<textarea>` drawn as the Sort UI 2.0 **Textarea**, in a **Field** for the label, description and error. It is at least 64 px tall and grows with its text (Figma: Hug; `field-sizing: content`, so browsers without it keep 64 px and scroll). `showCount` puts the "Character limit" demo's count and **Progress circle** in the label's trail add-on.

```tsx
<Textarea label="Summary" placeholder="What changed in this release and why?" caption="Shown at the top of the release notes." />
<Textarea label="Post" value={post} onChange={(e) => setPost(e.target.value)} maxLength={280} showCount />
<Textarea label="Tagline" limit={48} showCount />   {/* a soft limit: typing may go over, the count turns red */}
<Textarea aria-labelledby="feedback-title" placeholder="I expected the export to include my archived projects…" />
```

| Figma property | React prop | CSS class |
|---|---|---|
| Value = Placeholder · Filled | `placeholder` · `value` / `defaultValue` | `ds-textarea` (`::placeholder`) |
| State = Focus | focus (ring stroke and a 2 px ring) | `:focus` |
| — (one style in 2.0) | `variant`: `default` · `shadow` (+ Shadow/xs) · `soft` (borderless, tinted), as Input and Select | `ds-textarea--shadow` · `--soft` |
| State = Disabled | `disabled` (the box at 50 %, and the label) | `:disabled` |
| State = Invalid | `invalid`, or `error` (replaces the description) | `[aria-invalid="true"]` |
| Field Label · Description | `label` · `caption` | `ds-field__label` · `ds-field__caption` |
| Field Label trail add-on: count · Progress circle | `showCount` with `maxLength` (hard) or `limit` (soft; over it the count is negative and red, and the textarea is invalid). The count is announced as "195 of 280 characters left"; the ring beside it is a 16 px `ProgressCircle`, hidden from screen readers. | `ds-field__label-row` · `ds-field__addon` · `ds-textarea__count` · `ds-progress-circle ds-textarea__progress` |
| — (ours) | `resizable`: a vertical drag handle | `ds-textarea--resize` |

Hover draws the dark 1.5 px stroke of Input and Select. Other props (`rows`, `name`, `ref`…) go to the textarea.

## Separator

A 1 px line between groups of content: Sort UI 2.0 **Separator** (Orientation).

```tsx
<Separator />
<div style={{ display: 'flex', gap: 16 }}>
  248 posts <Separator orientation="vertical" /> 12.4k followers
</div>
<Separator decorative={false} />   {/* role="separator": sections a screen reader should hear as separate */}
```

| Figma property | React prop | CSS class |
|---|---|---|
| Orientation = Horizontal · Vertical | `orientation`: `horizontal` (default) fills the container's width; `vertical` takes the height of its row (set `height` for a shorter line) | `ds-separator` · `ds-separator--vertical` |
| — | `decorative` (default `true`: `role="none"`); `false` gives `role="separator"` and `aria-orientation="vertical"` when upright | — |

The line is the element's own 1 px `border` (`--ds-border`), so it works in any flex or grid layout and in every brand and scheme.

## Sheet

A modal panel along an edge of the screen: Sort UI 2.0 **Sheet** (Side, header, content, footer, Close button).

```tsx
<Sheet
  trigger={<Button variant="outline">Edit profile</Button>}
  side="right"
  title="Edit profile"
  description="Make changes to your profile here. Click save when you're done."
  footer={<>
    <SheetClose><Button>Save changes</Button></SheetClose>
    <SheetClose><Button variant="outline">Cancel</Button></SheetClose>
  </>}
>
  …fields…
</Sheet>
```

| Figma property / layer | React prop | CSS class |
|---|---|---|
| Side = right · left · top · bottom | `side` (default `right`) | `ds-sheet--right` · `--left` · `--top` · `--bottom` |
| header: Title, Description | `title` (`titleAs`), `description` | `ds-sheet__header`, `__heading`, `__title`, `__description` |
| Close button = true · false | `closeButton` (default `true`), `closeLabel` | `ds-sheet__close` |
| content | children; `bodyPadding="flush"` | `ds-sheet__body`, `--flush` |
| footer | `footer`; `footerVariant="muted"` | `ds-sheet__footer`, `--muted` |
| width 384 (left, right) | `width` | `--sheet-width` |

Left and right sheets are full-height and 384 px wide; top and bottom are full-width and as tall as their content. The footer stacks full-width buttons, the main action first (put a row in a `div` for side-by-side buttons). The content scrolls; the header and footer stay. It behaves like Dialog (the two share their code): a native modal `<dialog>` that slides in from its edge (fades with reduced motion), keeps focus inside, closes on Escape, Close or a click on the backdrop and returns focus to the trigger. `SheetClose` makes a button close it.

## Sidebar

An app's side navigation: the Sort UI 2.0 **Sidebar**, **Sidebar Group**, **Sidebar Group Label**, **Sidebar Menu Item**, **Sidebar Menu Button**, **Sidebar Menu Sub Item** and **Sidebar Collapse Icon**.

```tsx
<SidebarLayout>
  <Sidebar aria-label="Workspace">
    <SidebarHeader plain>…</SidebarHeader>
    <SidebarContent>
      <SidebarGroup label="Workspace" labelSize="sm" action={<Button variant="ghost" size="xs" icon={<PlusIcon />} aria-label="New project" />}>
        <SidebarMenuItem label="Projects" icon={<FolderIcon />} href="/projects" active badge="16" />
        <SidebarMenuItem label="Components" icon={<FolderIcon />}>
          <SidebarMenuItem label="Input" href="/input" />
        </SidebarMenuItem>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter>…</SidebarFooter>
  </Sidebar>
  <SidebarInset>
    <SidebarTrigger /> …
  </SidebarInset>
</SidebarLayout>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Sidebar Type=Default / Floating | `Sidebar variant` | `ds-sidebar`, `--floating` |
| Header / Content / Footer slots | `SidebarHeader`, `SidebarContent`, `SidebarFooter` (`plain`: no line) | `ds-sidebar__header`, `__content`, `__footer` |
| Sidebar Group / Group Label (Size, Action, Collapsible) | `SidebarGroup` (`label`, `labelSize`, `action`, `collapsible`, `defaultOpen`) | `ds-sidebar__group`, `__group-label`, `--sm` |
| Sidebar Menu Button Size=Default / sm / lg | `SidebarMenuItem size` (`description` for lg) | `ds-sidebar__button`, `--sm`, `--lg` |
| Menu Button State=hover / active / focus | the pointer; `active` (`aria-current="page"`); the keyboard | — |
| Leading Icon / Media, Badge, Dropdown | `icon`, `badge`, `action` | `ds-sidebar__icon`, `__badge`, `__action` |
| Collapsible + Sidebar Menu Sub Item (Level 2…5) | children of a `SidebarMenuItem` (`defaultOpen`) | `ds-sidebar__sub`, `ds-sidebar__menu--sub` |
| Sidebar Collapse Icon (Default / Up Down) | the chevron of items with sub items; `endIcon` (a switcher's up-down) | `ds-sidebar__chevron` |
| Menu Button Collapsed=True | `SidebarLayout` collapsed (`collapsed` / `defaultCollapsed`, `SidebarTrigger`) | `[data-state="collapsed"]` |

The sidebar is an `aside` landmark of lists of links; the current page has `aria-current="page"`. An item with sub items is a button with `aria-expanded` and `aria-controls`, and its sub menu animates its height (as Collapsible does); a collapsible group's label works the same way. `SidebarTrigger` (named "Toggle sidebar", with `aria-expanded`) collapses the sidebar to a 48 px rail of 32 px icon buttons; their names stay for assistive technology and show as tooltips, while group labels, badges, actions and sub menus hide. Narrow screens (40 rem and less) start with the rail; the open sidebar lies over the dimmed content there, and a click on it or Escape closes it. `SidebarInset` is the page's `main` (`as="div"` inside a page that has one) and scrolls on its own.

## Slider

Pick a number, or a range, along a track: the WAI-ARIA slider. Sort UI 2.0 **Slider** (Orientation, Range, State) and **Slider Thumb** (State).

```tsx
<Slider label="Stagger" valueText={`${ms} ms`} value={ms} onValueChange={setMs} min={0} max={160} step={5} />
<Slider label="Delay window" value={[40, 120]} onValueChange={setWindow} max={160} aria-label={['Shortest delay', 'Longest delay']} />
<Slider aria-label="Volume" defaultValue={50} orientation="vertical" />
```

| Figma property | React prop | CSS class |
|---|---|---|
| — | `value` / `defaultValue` / `onValueChange`, `onValueCommit`; `min` (0), `max` (100), `step` (1) | `ds-slider` |
| Range = False · True | a number · `[from, to]` | — |
| Orientation = Horizontal · Vertical | `orientation` (vertical runs bottom to top, 160 px tall by default) | `ds-slider--vertical` |
| State = Default · Disabled | `disabled` | `ds-slider--disabled` |
| Slider Thumb State = Default · Hover · Focus | — · `:hover` · `:focus-visible` (and while dragged) | `ds-slider__thumb` |
| — (the demos' label row) | `label`, `valueText` | `ds-slider-field` |
| — | `name` (a hidden input per thumb), `getAriaValueText`, `aria-label` (one name, or two for a range) | — |
| — (the demos' looks) | `variant`: `"default"` · `"block"` (24 px track, 20 × 24 thumbs) · `"scrubber"` (32 px bar, label and value inside) | `ds-slider--block` · `--scrubber` |
| — (block step dots) | `marks`: `true` (every step) or values, `{ value, emphasis }` for a bar | `ds-slider__mark` (`--emphasis`) |
| — ("Color picker") | `thumbDot`: a colour dot in the thumb | `ds-slider__dot` |

`variant="block"` is the look of the "Autoscaling range", "Claude Effort Slider" and "Color picker" demos: a 24 px fill-2 track with a 6 px radius, 20 × 24 thumbs and a fill-4 fill, with optional step dots. `variant="scrubber"` is the "Scrubber": the whole 32 px bar is the control, a 2 px line marks the value, and the label and value sit inside (the bar takes the focus ring). Both are horizontal only. The track is a 4 px fill-2 pill and the fill primary; the 16 px thumbs stay inside the track and the fill reaches their outer edges. `--slider-track`, `--slider-fill` and `--slider-thickness` repaint it (a hue gradient, a colour). Each thumb is a `role="slider"` with its own Tab stop: the arrow keys move by a step (Up and Right raise), Page Up and Page Down by ten, Home and End to the ends. A click or a drag on the track moves the nearest thumb; a range's thumbs cannot cross.

## Sonner

Toasts: short notifications that close on their own. Sort UI 2.0 **Sonner** (Type, Title, Description, actions, Close). Mount `<Toaster />` once near the root and call `toast()` anywhere.

```tsx
<Toaster />                                   // position, duration (4000), closeButton, visibleToasts (3), stacked

toast('Table booked for 4', { description: 'Friday at 7:30 PM', action: { label: 'Undo', onClick: undo } });
toast.success('Your order is on its way');    // .info · .warning · .error · .loading
toast.promise(upload(), { loading: 'Uploading…', success: 'Uploaded', error: 'Upload failed' });
const id = toast.loading('Saving…'); toast.success('Saved', { id });   // update in place
toast.dismiss(id);                            // or toast.dismiss() for all
```

| Figma property | React | CSS class |
|---|---|---|
| Type = Default · Success · Info · Warning · Error · Loading | `toast.<type>()` or `type`; the icon and its colour (Default has none, Loading spins) | `ds-toast` · `ds-toast--success` · `--info` · `--warning` · `--error` · `--loading` |
| Title · Description | the first argument; `description` | `ds-toast__title` · `ds-toast__description` |
| actions | `action` (Default xs button) and `cancel` (Secondary xs); a click closes the toast unless `onClick` calls `event.preventDefault()` | `ds-toast__actions` |
| Close | `closeButton` on the Toaster or the toast: a round button on the top-left corner | `ds-toast__close` |
| — | `<Toaster position>`: `top-left` · `top-center` · `top-right` · `bottom-left` · `bottom-center` · `bottom-right` (default) | `ds-toaster` · `ds-toaster--<position>` |
| — (not in Figma) | `<Toaster stacked>`: a pile, the newest in front and up to two older ones 14 px out behind it, 5 % smaller each; hover or focus inside spreads it into the list | `ds-toaster--stacked` (+ `data-expanded`) |

`<Toast>` draws one toast on its own (for documentation or a custom stack). Accessibility: toasts are added to a polite live region, so screen readers read them out without moving focus; they wait while the pointer is over them, focus is inside or the page is hidden; Alt+T moves focus to the region and Escape returns it. Put anything people must act on in the page too, as a toast closes on its own. By default toasts are listed 14 px apart (the newest nearest the edge), as in Figma; `stacked` piles them up like the Sonner library.

## Spinner

A turning indicator for work in progress: Sort UI 2.0 **Spinner** (Variant, Size).

```tsx
<Spinner />                                   {/* role="status", named "Loading" */}
<Spinner variant="gradient" size="lg" label="Syncing your library" />
<Button disabled leadingIcon={<Spinner decorative />}>Please wait</Button>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Variant = Default · Gradient | `variant`: `default` (the Lucide loader arc in the current text colour, 1.25 px at every size) · `gradient` (a 1.5 px ring fading from foreground 50 % to 5 %) | `ds-spinner` · `ds-spinner--gradient` |
| Size = sm · default · lg · xl | `size`: 12 · 16 (default) · 20 · 24 px | `ds-spinner--sm` · `ds-spinner--lg` · `ds-spinner--xl` |
| — | `label` (default "Loading") names the `role="status"`; `decorative` hides it when the text next to it already says what is happening (a "Please wait" button, a "Processing payment…" row) | — |

It turns once a second (the gradient the other way, so its dark end leads); with reduced motion it turns three times slower instead of stopping, so it still reads as in progress.

## Stepper

The steps of a flow in order: Sort UI 2.0 **Stepper**, **Stepper Item** and **Stepper Indicator** (ported from Sort UI 1.3).

```tsx
<Stepper aria-label="Create a workspace" current={1} steps={[
  { label: 'Account', caption: 'Email and password' },
  { label: 'Workspace', caption: 'Name and address' },
  { label: 'Team', caption: 'Invite people' },
]} />

<Stepper aria-label="Import" variant="bar">
  <StepperItem state="complete" label="Upload" caption="contacts.csv" />
  <StepperItem state="error" label="Check columns" caption="2 columns have no name" />
  <StepperItem label="Import" />
</Stepper>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Stepper Orientation = Horizontal · Vertical | `orientation`: `horizontal` (steps share the width, 8 px apart) · `vertical` (stacked, the lines join them) | `ds-stepper` · `ds-stepper--vertical` |
| Style = Indicator · Bar | `variant`: `indicator` (a 24 px marker and a line to the next step) · `bar` (a 2 px bar on top, the number and the label in small capitals; horizontal only) | `ds-stepper--bar` |
| Steps = 3 · 4 · 5 | `steps` (label, caption, `error`) with `current` (0-based; earlier steps are complete), or `StepperItem` children | `ds-stepper__item` |
| Stepper Item State = Upcoming · Current · Complete · Error | `state` on `StepperItem`; the current step has `aria-current="step"`, complete and error steps add "completed" / "error" for screen readers (`statusLabel`) | `ds-stepper__item--upcoming` · `--current` · `--complete` · `--error` |
| Label · Caption (Show caption) | `label` · `caption` | `ds-stepper__label` · `ds-stepper__caption` |
| Number | `number` (defaults to the step's place); Complete shows a check, Error a cross | `ds-stepper__indicator` · `ds-stepper__mark` |
| Show line | `showLine` (default: every step but the last) | `ds-stepper__line` · `ds-stepper__item--line` · `--no-line` |

It is an ordered list and shows where someone is; it does not move between steps itself: a form drives `current` (see the "In a form" story).

## Switch

A setting that takes effect at once: a native checkbox with `role="switch"`, drawn as the Sort UI 2.0 **Switch**, with **Field** Orientation=Horizontal for labels (the switch at the end, as in every demo) and the choice card for `card`. Space and a click on the label toggle it. Use a Checkbox for choices sent with a form.

```tsx
<Switch label="Download over Wi-Fi only" caption="Cellular data is never used for downloads." checked={wifiOnly} onCheckedChange={setWifiOnly} />
<SwitchGroup label="Collections">
  <Switch size="sm" label={<>Liked songs <span className="ds-field__helper">1,204 tracks</span></>} defaultChecked />
</SwitchGroup>
<Switch card label="Sleep timer" caption="Stops playback after 30 minutes." />
<Switch aria-label="Autoplay" />
```

| Figma property | React prop | CSS class |
|---|---|---|
| Size = default · sm | `size`: `default` (32 × 20) · `sm` (24 × 16) | `ds-switch` · `ds-switch--sm` |
| Checked | `checked` · `defaultChecked` · `onCheckedChange(checked)` | `ds-switch__input:checked` · `ds-switch__thumb` |
| State = Focus | keyboard focus (ring stroke and a 3 px ring) | `:focus-visible` |
| State = Disabled | `disabled` (the switch at 50 %; in a Field the label and description too) | `:disabled` |
| State = Invalid | `invalid`, or `error` (replaces the description) | `[aria-invalid="true"]` |
| Field Label · Helper · Description · Control | `label` (a `ds-field__helper` span adds the muted Helper) · `caption` · `control`: `end` (default) · `start` | `ds-field--horizontal` · `ds-field__helper` · `ds-field--control-end` |
| Choice card (the "Choice cards" demo) | `card` (filled when on; a click anywhere toggles; focus rings the card; hover draws the dark stroke) | `ds-field--card` |
| Field Group | `<SwitchGroup label caption error disabled>`: a `<fieldset>`, switches 12 px apart | `ds-fieldset` |

Without `label`, the types require `aria-label` or `aria-labelledby`. Other props (`name`, `value`, `ref`…) go to the input.

## Table

Rows of data in a native `<table>`: the Sort UI 2.0 **Table**, **Table Row** and **Table Cell**.

```tsx
<Table caption="Invoices for the Team plan.">
  <TableHeader>
    <TableRow>
      <TableHead sort={sort} onSort={toggleSort}>Invoice</TableHead>
      <TableHead align="right">Amount</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow selected>
      <TableCell>INV-2041</TableCell>
      <TableCell align="right">$48.00</TableCell>
    </TableRow>
  </TableBody>
  <TableFooter>…</TableFooter>
</Table>
<Table variant="card" aria-label="Members">…</Table>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Table header / body / footer / caption slots | `TableHeader`, `TableBody`, `TableFooter`, `caption` | `thead`, `tbody`, `tfoot`, `ds-table__caption` |
| Table Row Type=Head / Body / Footer | `TableRow` in the header, body or footer | — |
| Table Row State=Hover / Selected | the pointer; `selected` | `tr[data-state="selected"]` |
| Table Row Divider | lines under the header and between body rows, above the footer | — |
| Table Cell Type=Head / Cell / Footer | `TableHead` (a column header), `TableCell` | `ds-table__head`, `ds-table__cell` |
| Table Cell Align | `align`: `left`, `right` | `ds-table__head--right`, `ds-table__cell--right` |
| — | `fit` (a checkbox or chevron column), `wrap` (text that wraps) | `ds-table__cell--fit`, `--wrap` |
| — | `TableHead sort` + `onSort` ("Sorting" demo) | `ds-table__sort` |
| — | `variant="card"` (the demos' layout: the header on the muted fill, the body in a bordered box) | `ds-table--card` |

The table is a native `<table>` with column headers (`scope="col"`), so screen readers announce rows and columns; name it with `caption` or `aria-label`. A sortable header is a button inside the header cell, which carries `aria-sort`. Selection, expandable rows, editable cells, an empty state, a toolbar and paging are built from Checkbox, Button, Input, Empty and Select (see the stories). The table scrolls sideways when it is wider than its container.

## Tabs

Switch between panels of content: the WAI-ARIA tabs pattern. Sort UI 2.0 **Tabs Trigger** (Variant, State, Size, Layout) and **Tabs List** (Variant, Orientation, Size).

```tsx
<Tabs defaultValue="overview">
  <TabsList aria-label="Order">
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="tracking" count={2}>Tracking</TabsTrigger>
    <TabsTrigger value="invoice" disabled>Invoice</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">…</TabsContent>
  <TabsContent value="tracking">…</TabsContent>
</Tabs>
```

| Figma property | React prop | CSS class |
|---|---|---|
| — | `Tabs` `value` / `defaultValue` / `onValueChange` | `ds-tabs` |
| Variant = Default · Secondary · Primary · Line · Line Vertical | `Tabs` `variant`: `"default"` · `"secondary"` · `"primary"` · `"line"` (with `orientation="vertical"` for Line Vertical) | `ds-tabs-list--secondary` · `--primary` · `--line` |
| Orientation = Horizontal · Vertical | `Tabs` `orientation` | `ds-tabs--vertical`, `ds-tabs-list--vertical` |
| Size = Default · lg | `Tabs` `size`: `"default"` (28 px) · `"lg"` (32 px) | `ds-tabs-list--size-lg` |
| State = Active · Hover · Focus · Disabled | selected tab · `:hover` · `:focus-visible` · `TabsTrigger` `disabled` | `[aria-selected="true"]` |
| Layout = Inline · Eyebrow · Icon top | `TabsTrigger` children (label), `icon`, `count`; `eyebrow`; `description` | `ds-tabs__trigger--eyebrow` · `--icon-top` |
| — ("Full width" demo) | `TabsList` `fullWidth` | `ds-tabs-list--full-width` |
| — | `TabsContent` `value`, `forceMount` | `ds-tabs__content` |

Default draws a fill-2 track with the selected tab raised; Secondary fills the selected tab; Primary fills it with `colors/primary` (label and count in primary-foreground) on Default's track, for a choice that has to stand out, as in Trust Levels; Line underlines it with a 2 px bar (on the right when vertical). The list is a `role="tablist"` with one Tab stop (the selected tab): the arrow keys along the orientation, Home and End move between the tabs and select them as they go, skipping disabled ones; Tab then moves into the panel (`role="tabpanel"`, named by its tab). Name the list with `aria-label` when the page has more than one.

## Toggle

A button that is on or off: Sort UI 2.0 **Toggle** (Variant, Size, Pressed, State, Label, icons).

```tsx
<Toggle defaultPressed>Art</Toggle>
<Toggle variant="outline" leadingIcon={<BookmarkIcon />} pressed={saved} onPressedChange={setSaved}>Save</Toggle>
<Toggle icon={<BoldIcon />} aria-label="Bold" />
```

| Figma property | React prop | CSS class |
|---|---|---|
| Variant = Default · Outline | `variant`: `"default"` · `"outline"` | `ds-toggle--outline` |
| Size = sm · default · lg | `size`: `"sm"` · `"default"` · `"lg"` | `ds-toggle--size-sm` · `--size-lg` |
| Pressed = False · True | `pressed` / `defaultPressed` / `onPressedChange` | `aria-pressed="true"` |
| State = Hover · Focus · Disabled | — (`:hover`, `:focus-visible`), `disabled` | — |
| Label, Show Label | children; `icon` + `aria-label` for icon only | `ds-toggle__label`, `ds-toggle--icon-only` |
| Leading Icon, Trailing Icon | `leadingIcon`, `trailingIcon` | `ds-toggle__icon` |

It renders a `<button type="button" aria-pressed>`: a click, Space or Enter flips it and screen readers announce "pressed" or "not pressed". Use Switch for a setting that applies at once, Toggle Group for a set of options.

## Toggle Group

Toggles in a group, one or several on: Sort UI 2.0 **Toggle Group** (Spacing, Orientation, Variant).

```tsx
<ToggleGroup type="single" aria-label="Platform" defaultValue="ios" variant="outline">
  <ToggleGroupItem value="web">Web</ToggleGroupItem>
  <ToggleGroupItem value="ios">iOS</ToggleGroupItem>
  <ToggleGroupItem value="android">Android</ToggleGroupItem>
</ToggleGroup>
<ToggleGroup type="multiple" aria-label="Text formatting" spacing={0}>
  <ToggleGroupItem value="bold" icon={<BoldIcon />} aria-label="Bold" />
  …
</ToggleGroup>
```

| Figma property | React prop | CSS class |
|---|---|---|
| — | `type`: `"single"` (at most one on) · `"multiple"`; `value` / `defaultValue` / `onValueChange` | — |
| Variant = Default · Outline | `variant` (every item) | `ds-toggle-group--outline` |
| Spacing = 2 · 1 · 0 | `spacing`: `2` (8 px, default) · `1` (4 px) · `0` (joined) | `ds-toggle-group--spacing-1` · `--spacing-0` |
| Orientation = Horizontal · Vertical | `orientation` | `ds-toggle-group--vertical` |
| — (Toggle Size) | `size` (every item) | — |
| items | `ToggleGroupItem` (`value`, label or `icon` + `aria-label`, `disabled`) | `ds-toggle` |

A joined group (Spacing 0) is a pill, or a 16 px rounded box when vertical; a joined Outline group has one border and 1 px dividers. The group is a named `role="group"` of `<button aria-pressed>`s with one Tab stop (the pressed item, or the first): the arrow keys along the orientation, Home and End move between the items, skipping disabled ones. In a single group, pressing the pressed item turns it off; ignore an empty value in `onValueChange` to keep one always on.

## Tool Call

A pattern from the Sort UI 2.0 **Patterns** page: an agent's tool calls (**Tool Call Card**, node `6102:1367`).

```tsx
<ToolCall icon={<RiDatabase2Line />} name="query_deals" summary="12 open deals · €184k" duration="0.6 s"
  args={'{ "stage": "open" }'} result="12 deals, total €184,200" />

<ToolCallGroup duration="2.4 s" failed={1}>
  <ToolCall … />
  <ToolCall icon={<RiMailLine />} name="send_email" summary="SMTP timeout" status="error" error="Error: connect ETIMEDOUT" onRetry={retry} />
</ToolCallGroup>
```

| Figma | React prop | CSS class |
|---|---|---|
| Tool call line: icon, name, what it does, status, time, chevron | `icon`, `name` (Mono), `summary` (cut with an ellipsis), `status` (`running`: a Spinner · `done`: green check · `error`: red cross, the icon and name in red; named for screen readers), `duration` | `ds-tool-call__trigger` (a button with `aria-expanded`) · `__icon` · `__name` · `__summary` · `__status--running` · `--done` · `--error` · `__time` |
| Open: Arguments, Result (each with Copy) | `args`, `result` (strings; Copy writes them to the clipboard and says "Copied"); while running without a result, "Waiting for the result…"; `open` / `defaultOpen` / `onOpenChange` | `ds-tool-call__details` · `__section` · `__label` · `__code` · `__waiting` |
| Failed: Error, Retry, Copy error | `error` (red box), `onRetry`; a failed call starts open | `ds-tool-call--error` · `__code--error` · `__actions` |
| Group: "4 tool calls · 2.4 s · 1 failed" | `ToolCallGroup` with `ToolCall` children (rows, not cards), `duration`, `failed`; open shows the count, folded "Used 4 tools" with a check (a cross if any failed) | `ds-tool-call-group` · `--open` · `__trigger` · `__title` · `__meta` · `__calls` |
| In chat: "Using tools… · 0.9 s" | `status="running"` (starts open): a plain muted line with the current tool's `icon`, the calls as cards under it | `ds-tool-call-group--running` |
| Texts | `labels` on both, for other languages | — |

## Tooltip

Short help for a control: the WAI-ARIA tooltip. It describes its trigger (`aria-describedby`), shows on hover after `delay` ms (500 by default) or at once on keyboard focus, stays while the pointer moves onto it, and hides on Escape, blur or when the pointer leaves. A click does not show it. Sort UI 2.0 **Tooltip** (Side, Leading slot, Trailing slot) with **Kbd** Variant=Inverted, Size=sm for shortcuts.

```tsx
<Tooltip content="Refund this payment">
  <Button variant="outline">Refund</Button>
</Tooltip>
<Tooltip content="Search payments" shortcut={['⌘', 'K']} side="bottom">
  <Button variant="outline" aria-keyshortcuts="Meta+K">Search</Button>
</Tooltip>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Side = top · bottom · left · right | `side` (default `top`): 8 px from the trigger, centred, the arrow pointing at it | `ds-tooltip--top` · `--bottom` · `--left` · `--right` |
| Label | `content` (wraps at 320 px) | `ds-tooltip__text` |
| Leading slot (L slot) | `icon` (16 px, `currentColor`) | `ds-tooltip__icon` |
| Trailing slot with a Kbd Group | `shortcut`: the keys, e.g. `['⌘', 'K']` (2 px apart; the end padding drops to 4 px) | `ds-tooltip__keys` · `ds-tooltip__kbd` |
| — | `delay` · `open` / `defaultOpen` / `onOpenChange` · `className` | `ds-tooltip-anchor` |

The trigger must take focus and keep its own name; the tooltip is help, not a label. Like the menus, the tooltip does not flip near the edge of the viewport yet.

## Usage Bar

How a whole splits into parts (a budget, a disk, a night's sleep): Sort UI 2.0 **Usage Bar** with **Usage Bar Segment** (Variant, State), **Usage Bar Legend Item** (Variant) and **Usage Bar Tick** (Align).

```tsx
<UsageBar aria-label="Database storage" axis={['0 GB', '25 GB', '50 GB']}>
  <UsageBarSegment value={18} label="Tables, 18 GB" />
  <UsageBarSegment value={9} variant="muted" label="Logs, 9 GB" />
  <UsageBarSegment value={11} variant="primary" label="Free, 11 GB" />
  <UsageBarSegment value={5} variant="dashed" label="Restore point, 5 GB" />
</UsageBar>
<UsageBarSegment value={42} color="var(--ds-chart-2)" label="Photos, 42 GB" tooltip="Photos · 42 GB" />
<UsageBarLegend columns={2}>
  <UsageBarLegendItem color="var(--ds-chart-4)" value="$1,200">Rent</UsageBarLegendItem>
  <UsageBarLegendItem variant="muted" value="$720">Left</UsageBarLegendItem>
</UsageBarLegend>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Usage Bar › track | `<UsageBar>` children: the segments share the 28 px bar in proportion to their `value`, 1 px apart | `ds-usage-bar` · `ds-usage-bar__track` |
| Usage Bar › axis · Usage Bar Tick Align = Start · Center · End | `axis`: the tick values, spread evenly (the first hangs right of its line, the last left); `<UsageBarTick align>` for other layouts | `ds-usage-bar__axis` · `ds-usage-bar-tick` · `--start` · `--end` |
| Segment Variant = Default · Muted · Primary · Dashed · Striped | `variant`; `color` recolours Default (the demos use the chart colours) | `ds-usage-bar__segment` · `--muted` · `--primary` · `--dashed` · `--striped` (`--usage-bar-value`, `--usage-bar-color`) |
| Segment State = Default · Active | `active`; also on hover and keyboard focus of a focusable segment (`tabIndex`, or a `tooltip`) | `ds-usage-bar__segment--active` |
| — | `label` (read by screen readers; without it the segment is hidden from them) · `tooltip` · `tooltipProps` | `ds-usage-bar__cell` (around a tooltip) |
| Legend Item Variant · Label | `<UsageBarLegendItem variant color value>` in `<UsageBarLegend columns>` (a wrapping row 16 px apart, or a grid) | `ds-usage-bar-legend` · `--columns` · `ds-usage-bar-legend__item` · `__swatch` · `__label` · `__value` |

The bar is a `group` named with `aria-label`; each labelled segment is an `img` named by its `label`, so the parts are read in order. Segments with a `tooltip` take focus and show it on keyboard focus.

## Collapsible

Shows or hides content under a trigger: the Sort UI 2.0 **Collapsible** (State=Closed / Open, a trigger slot and a content slot 16 px apart).

```tsx
<Collapsible open={open} onOpenChange={setOpen}>
  <CollapsibleTrigger>{open ? 'Hide replies' : 'Show replies'}</CollapsibleTrigger>
  <CollapsibleContent>…</CollapsibleContent>
</Collapsible>
<Collapsible>
  <CollapsibleTrigger asChild>
    <Button variant="outline" size="sm">Show details</Button>
  </CollapsibleTrigger>
  <CollapsibleContent>…</CollapsibleContent>
</Collapsible>
```

| Figma property | React prop | CSS class |
|---|---|---|
| State=Closed / Open | `open` / `defaultOpen` / `onOpenChange` | `ds-collapsible[data-state]` |
| trigger (slot; the sample: 14/20 Medium label and a chevron, 4 px apart) | `CollapsibleTrigger` (`showChevron`), or any button with `asChild` | `ds-collapsible__trigger`, `ds-collapsible__chevron` |
| content (slot) | `CollapsibleContent` (`keepMounted`) | `ds-collapsible__panel`, `ds-collapsible__content` |
| — | `disabled` | — |

The trigger is a button with `aria-expanded` and `aria-controls` pointing at the content; click, Enter or Space toggles it. The content animates its height open and closed (no motion with `prefers-reduced-motion`) and, once collapsed, stays in the DOM hidden, so it leaves the tab order; `keepMounted={false}` removes it as soon as it closes, without the animation. `--collapsible-gap` changes the 16 px between the trigger and the content, and closes with it. The trigger can sit anywhere inside the Collapsible: the "Order summary" and "Flight details" demos put a Ghost icon button or an Outline sm button in a header.

## Combobox

A text field that filters a list: Sort UI 2.0 **Combobox** (Size, Value, State, Leading icon / slot, Chips) with Combobox Content (the Select's options, groups and separators) and Combobox Empty. The WAI-ARIA combobox with list autocomplete.

```tsx
<Combobox label="New owner" options={people} leadIcon={<SearchIcon />} placeholder="Search teammates" />
<Combobox multiple aria-label="Frameworks" options={frameworks} defaultValue={['sveltekit', 'nextjs']} />
```

| Figma property | React prop | CSS class |
|---|---|---|
| Size = default · lg · xl | `size` (32 · 36 · 40 px) | `ds-field--default` · `--lg` · `--xl` on `ds-combobox` |
| — (one style in 2.0) | `variant`: `default` · `shadow` (+ Shadow/xs) · `soft` (borderless, tinted), as Input and Select | `ds-combobox__field--shadow` · `--soft` |
| Value = Placeholder · Filled | `placeholder`; `value` / `defaultValue` / `onValueChange` | `ds-combobox__input` |
| State = Focus · Invalid · Disabled | focus inside the field; `error`; `disabled` | `ds-combobox__field` · `--invalid` · `--disabled` |
| Leading icon · Leading slot | `leadIcon` (16 px); `leadMedia` (20 px, e.g. an Avatar) | `ds-combobox__icon` · `ds-combobox__media` |
| Chips | `multiple`: each value is a chip with a × (Backspace in the field removes the last one) | `ds-combobox__chip` · `__chip-label` · `__chip-remove` |
| Combobox Content | `options`: the Select's `SelectOption` (`description`, `icon`, `media`, `caption`, `disabled`), groups and separators | `ds-select__menu` · `ds-select__option` … (select.css) |
| Combobox Empty | `emptyMessage` (default "No results.") | `ds-combobox__empty` |

Typing filters the options (the label contains the text, ignoring case and accents; pass `filter` to change it) and reads out the number of results; ↓ / ↑ move, Enter picks, Escape closes the list and, when it is closed, clears the text. A click on the chevron opens and closes the list. A single field shows the selected label; emptying it and leaving clears the value. `name` submits the value through a hidden input (one per value with `multiple`), and resetting the form restores `defaultValue` and clears typed text.

## Command

A command palette: the Sort UI 2.0 **Command**, **Command Item**, **Command Group Heading** and **Command Separator**.

```tsx
<Command label="Commands">
  <CommandInput placeholder="Type a command or search…" />
  <CommandList>
    <CommandGroup heading="Suggestions">
      <CommandItem icon={<CalendarIcon />} onSelect={openCalendar}>Calendar</CommandItem>
      <CommandItem icon={<CalculatorIcon />} disabled>Calculator</CommandItem>
    </CommandGroup>
    <CommandSeparator />
    <CommandGroup heading="Settings">
      <CommandItem icon={<UserIcon />} shortcut="P" keywords={['account']}>Profile</CommandItem>
    </CommandGroup>
    <CommandEmpty><Empty title="No results found." /></CommandEmpty>
  </CommandList>
</Command>
<CommandDialog open={open} onOpenChange={setOpen} label="Search">…</CommandDialog>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Command Variant=Default | `Command` (`label`, `search` / `defaultSearch` / `onSearchChange`, `shouldFilter`, `loop`, `width`, `plain`) | `ds-command`, `--plain` |
| Search (an Input Group) | `CommandInput` (`placeholder`) | `ds-command__search` + `ds-input` |
| list | `CommandList` (`maxHeight`) | `ds-command__list` |
| Command Group Heading | `CommandGroup heading` | `ds-command__heading` |
| Command Separator | `CommandSeparator` | `ds-command__separator` |
| Command Item "L slot" / "Label" | `CommandItem icon`, children (`value`, `keywords` for the search), `description` | `ds-command__icon`, `__label`, `__description` |
| Command Item Shortcut "Keys" | `shortcut` (or any trailing note) | `ds-command__meta` |
| Command Item Checked | `checked` | `ds-command__check` |
| Command Item State=Selected / Disabled | the keyboard and pointer selection; `disabled` | `[aria-selected="true"]`, `[aria-disabled="true"]` |
| Command Variant=Empty | `CommandEmpty` | `ds-command__empty` |
| — | `CommandDialog` (a modal palette) | `ds-command-dialog` |

The search field is a combobox (`aria-controls`, `aria-activedescendant`) that keeps focus while Arrow Up / Down, Home and End move the selected option (skipping disabled items and wrapping unless `loop={false}`) and Enter runs it; the pointer selects what it is over and a click runs it. Typing filters the items by their text, `value` and `keywords`; groups with no match and the separators hide, and `CommandEmpty` shows when nothing matches (it sits outside the listbox). `CommandDialog` is a native modal `<dialog>`: the field takes focus, Escape or a click on the backdrop closes it and focus returns.

## Context Menu

The menu of actions for whatever is under the pointer: a right-click on the trigger opens it there, and Shift+F10 or the Menu key opens it at the trigger's corner with the first item focused. From then on it behaves like Dropdown Menu (arrows, Home/End, letters, → and ← for submenus, Enter or Space to pick, Escape to close and give focus back). A click outside, Tab, scrolling or resizing closes it. Sort UI 2.0 has no component set for it: its demos are **Dropdown Menu Content**, **Item**, **Label** and **Separator**, so the items are the Dropdown Menu parts.

```tsx
<ContextMenu aria-label="Photo" trigger={<figure>…</figure>}>
  <DropdownMenuLabel>IMG_2041.HEIC</DropdownMenuLabel>
  <DropdownMenuItem icon={<Copy />} shortcut="⌘C">Copy image</DropdownMenuItem>
  <DropdownMenuSub label="Status" icon={<CircleDot />}>…</DropdownMenuSub>
  <DropdownMenuSeparator />
  <DropdownMenuItem type="destructive" icon={<Trash />} shortcut="⌘⌫">Delete photo</DropdownMenuItem>
</ContextMenu>
```

| Figma | React prop | CSS class |
|---|---|---|
| the area that is right-clicked | `trigger` (gets `tabIndex` 0 unless it sets one, and `data-open` while the menu is open) | — |
| Dropdown Menu Content at the pointer | `aria-label` (required: the area does not name the menu) · `className` · `style` · `onOpenChange` · `disabled` (keeps the browser's menu) | `ds-context-menu` · `ds-dropdown__content` (fixed at the pointer, kept inside the viewport) |
| items | the Dropdown Menu parts, plus `DropdownMenuRow` / `DropdownMenuIconItem` for a row of reactions | see Dropdown Menu |

The menu is `position: fixed` in place, not portalled, so it inherits the brand and scheme of its section; an ancestor with a `transform` or `filter` would move it.

## Date Picker

A date (or range) field that opens a Calendar: the Sort UI 2.0 **Date Picker** demos (an Outline Button or an Input over a Calendar panel; Figma has no component set for it).

```tsx
<Field label="Review due">
  <DatePicker value={due} onValueChange={setDue} />
</Field>
<DatePicker mode="range" aria-label="Trip dates" showIcon value={range} onValueChange={setRange} />
<Field label="Subscription date">
  <DatePicker input name="start" />
</Field>
```

| Figma demo | React prop | CSS class |
|---|---|---|
| "Date Picker" (Outline Button with a chevron) | default; `value` / `defaultValue` / `onValueChange`, `placeholder`, `format` | `ds-date-picker__trigger` |
| "Range picker" | `mode="range"` (two months by default), `showIcon` | — |
| "Date of birth" | `captionLayout="dropdown"`, `startMonth` / `endMonth`, `max`, `format` | — |
| "Input" (Input Group with a calendar button) | `input`, `parse` | `ds-input`, `ds-input__action--ghost` |
| — | `align`, `fullWidth` (default inside a Field), `disabled`, `invalid`, `name` (YYYY-MM-DD), `min`, `isDateDisabled`, `weekStartsOn`, `locale`, `numberOfMonths`, `calendarWidth`, `open` / `defaultOpen` / `onOpenChange` | `ds-date-picker__panel` |

The trigger is a button with `aria-haspopup="dialog"`, named by the Field's label and the date ("Review due Mar 27, 2026"). Opening it shows the Calendar panel 4 px below in a non-modal dialog and moves focus to the selected (or today's) day; picking a date, or a range's second date, closes it and returns focus to the trigger, as does Escape; a click or focus outside closes it too. With `input`, typed text is read on Enter or blur (`Date.parse`, with YYYY-MM-DD as a local day; `parse` replaces it), written back in `format`, and dropped when it is not a date or not allowed; Alt+Down opens the calendar.

## Decision Card

A pattern from the Sort UI 2.0 **Patterns** page: an agent's question, asked right above the chat composer (**Decision Card**, node `6111:1606`).

```tsx
<DecisionCard
  context="Onboarding"
  question="Which plan should the new team start on?"
  options={[
    { label: 'Starter', description: 'Free, up to 3 people' },
    { label: 'Team', description: '€12 per person a month, with SSO', recommended: true },
    { label: 'Enterprise', description: 'Talk to sales first' },
  ]}
  page={1} pageCount={2} onPageChange={setPage}
  onLater={() => setFolded(true)} folded={folded} onOpen={() => setFolded(false)}
  onAnswer={(answer) => send(answer)}   /* { index } or { text } */
/>
```

| Figma | React prop | CSS class |
|---|---|---|
| Header: Needs you · context, pager, Later | `context`; `page`, `pageCount`, `onPageChange` (‹ › go round the ends); `onLater` | `ds-decision__header` · `__status` · `__ring` · `__context` · `__pager` |
| Question | `question` (names the answers' group) | `ds-decision__question` |
| An approval: what goes out | `details` (name–value rows, one line each) with `options` Approve / Decline | `ds-decision__details` |
| Numbered answers, one Recommended | `options` (`label`, `description`, `recommended`: a green Tint badge; the card starts on it); a click or the number answers | `ds-decision__answers` · `__option` · `--active` |
| A pick: preview tiles | `tiles` (`label`, `preview`, `recommended`), numbered before the options; the active one in blue | `ds-decision__tiles` · `__tile` · `--active` · `__preview` · `__caption` |
| Your own words | the last row (`allowOther`, `otherPlaceholder`, `defaultOtherText`); Send (↵) shows once there is text; numbers type there instead of answering | `ds-decision__other` |
| Later: one line | `folded` with `pageCount` ("2 questions waiting"), the question cut short and Answer (`onOpen`) | `ds-decision--later` · `__later` · `__title` · `__peek` |
| Texts | `labels`, for other languages | — |

## Dialog

A modal window with a header, any content and a footer of actions: Sort UI 2.0 **Dialog** (header, content, footer, Close button).

```tsx
<Dialog
  trigger={<Button variant="outline">Edit profile</Button>}
  title="Edit profile"
  description="Make changes to your profile here. Click save when you're done."
  footer={<>
    <DialogClose><Button variant="outline">Cancel</Button></DialogClose>
    <Button type="submit" form="profile">Save changes</Button>
  </>}
>
  <form id="profile">…</form>
</Dialog>
```

| Figma property / layer | React prop | CSS class |
|---|---|---|
| header: Title, Description | `title` (`titleAs`), `description` | `ds-dialog__header`, `__heading`, `__title`, `__description` |
| Close button = true · false | `closeButton` (default `true`), `closeLabel` | `ds-dialog__close` (a Ghost sm Button) |
| content | children; `bodyPadding="flush"` for media or a layout of its own | `ds-dialog__body`, `--flush` |
| footer | `footer`; `footerVariant="muted"` (the "Sticky footer" demo) | `ds-dialog__footer`, `--muted` |
| width 448 (demos 400–600) | `width` (any CSS length) | `--dialog-width` |

A native modal `<dialog>`: focus moves to its first control and stays inside, the page behind is inert and does not scroll. Escape, the Close button or a click on the backdrop closes it and focus goes back to the trigger; `DialogClose` makes a button close it. It never grows past the viewport: the content scrolls, the header and footer stay. `open`, `defaultOpen` and `onOpenChange` work as usual; without a `title`, give `aria-label`. Use Alert Dialog to ask for a confirmation.

## Drawer

A rounded modal panel that comes in from the bottom, the top or the side, with a swipe handle: Sort UI 2.0 **Drawer** (Direction, Swipe handle, header, content, footer).

```tsx
<Drawer
  trigger={<Button variant="outline">Step goal</Button>}
  title="Daily step goal"
  description="Set how many steps you want to walk each day."
  footer={<>
    <DrawerClose><Button>Save goal</Button></DrawerClose>
    <DrawerClose><Button variant="outline">Cancel</Button></DrawerClose>
  </>}
>
  …
</Drawer>
```

| Figma property / layer | React prop | CSS class |
|---|---|---|
| Direction = down · up · side | `direction` (default `down`) | `ds-drawer--down` · `--up` · `--side` |
| Swipe handle = true · false | `swipeHandle` (default `true`; down and up) | `ds-drawer__handle`, `__bar` |
| header: Title, Description | `title` (`titleAs`), `description` | `ds-drawer__header`, `__heading`, `__title`, `__description` |
| — (not in Figma) | `closeButton` (default `false`), `closeLabel` | `ds-drawer__close` |
| content | children; `bodyPadding="flush"` | `ds-drawer__body`, `--flush` |
| footer | `footer`; `footerVariant="muted"` | `ds-drawer__footer`, `--muted` |
| width 664 (down, up) · 384 (side) | `width` | `--drawer-width` |

It floats 8 px from its edge with 24 px corners: down and up are centred and 664 px wide with a centred heading, side is full-height and 384 px wide on the end edge. Dragging the handle towards the edge moves the drawer with the pointer; letting go past a quarter of its height (or after a quick flick) closes it, otherwise it springs back. The handle is decorative for assistive technology: Escape, a click on the backdrop or a `DrawerClose` button closes the drawer too, and focus goes back to the trigger. The footer stacks full-width buttons, the main action first; the content scrolls while the header and footer stay. Drawer shares its modal code with Dialog and Sheet.

## Dropdown Menu

A button that opens a menu of actions: the WAI-ARIA menu button (Enter, Space or the arrows open it; arrows, Home/End and type-ahead move; Enter or Space picks; → and ← open and close submenus; Escape closes; focus goes back to the button). Sort UI 2.0 **Dropdown Menu Trigger**, **Content**, **Item**, **Label**, **Separator** and **User Profile**. Radio items are ours: Figma draws them as Checkbox items.

```tsx
<DropdownMenu trigger={<Button variant="outline" trailingIcon={<ChevronDown />}>Account</Button>}>
  <DropdownMenuUserProfile name="Sam Rivera" handle="@sam" src={user.photo} onClick={openProfile} />
  <DropdownMenuSeparator />
  <DropdownMenuGroup label="My Account">
    <DropdownMenuItem icon={<RiUser3Line />} shortcut="⌘P" onClick={openProfile}>Profile</DropdownMenuItem>
    <DropdownMenuCheckboxItem checked={compact} onCheckedChange={setCompact}>Compact view</DropdownMenuCheckboxItem>
    <DropdownMenuSub icon={<RiUserAddLine />} label="Invite">
      <DropdownMenuItem>By email</DropdownMenuItem>
    </DropdownMenuSub>
  </DropdownMenuGroup>
  <DropdownMenuRadioGroup label="Panel position" value={position} onValueChange={setPosition}>
    <DropdownMenuRadioItem value="top">Top</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="bottom">Bottom</DropdownMenuRadioItem>
  </DropdownMenuRadioGroup>
  <DropdownMenuSeparator />
  <DropdownMenuItem type="destructive" icon={<RiLogoutBoxRLine />} onClick={signOut}>Sign out</DropdownMenuItem>
</DropdownMenu>
```

| Figma property | React prop | CSS class |
|---|---|---|
| Dropdown Menu Trigger (Slot, Menu) | `<DropdownMenu trigger={<Button …/>}>`: the trigger gets `aria-haspopup`, `aria-expanded`, `aria-controls`; the menu opens 4 px below it; `align`: `start` (default) · `end`; `open` · `defaultOpen` · `onOpenChange` | `ds-dropdown` · `ds-dropdown__content--end` |
| Dropdown Menu Content (items) | the menu (popover, 12 px radius with 8 px items, outside border, Surface/Popover); `<DropdownMenuContent aria-label>` on its own stays in the page flow (context menus, panels) | `ds-dropdown__content` |
| Item Type = Item · Destructive | `<DropdownMenuItem type>`: a click runs `onClick` and closes the menu unless it calls `preventDefault()` | `ds-dropdown__item` · `--destructive` |
| Item Type = Checkbox · Menubar checkbox; Checked | `<DropdownMenuCheckboxItem type="checkbox" \| "menubar" checked defaultChecked onCheckedChange>`; `<DropdownMenuRadioGroup value onValueChange label>` + `<DropdownMenuRadioItem value type>`. Checking keeps the menu open | `--checkbox` · `--menubar` · `ds-dropdown__check` · `[aria-checked]` |
| Item Type = Sub trigger | `<DropdownMenuSub label icon>{items}</DropdownMenuSub>`: opens on hover, →, Enter or Space, to the right of its trigger | `ds-dropdown__sub` · `ds-dropdown__chevron` |
| Item State = Focus · Disabled | the item under the pointer or the keyboard (and an open sub trigger) · `disabled` (`aria-disabled`, skipped by the keys, 50 %) | `:focus` · `[data-highlighted]` (static previews) · `[aria-disabled]` |
| Item Inset | `inset` (the label lines up after a 20 px icon) | `--inset` |
| Item Leading slot (L slot) · Label · Shortcut (Keys) | `icon` (16 px icon or a 20 px picture such as `<Avatar size="xs" />`) · children · `shortcut` (shown only; the app handles the keys) | `ds-dropdown__icon` · `ds-dropdown__text` · `ds-dropdown__shortcut` |
| Dropdown Menu Label Size · Inset | `<DropdownMenuLabel size="xs" \| "sm" inset>`, or `<DropdownMenuGroup label labelSize labelInset>`, which also names the group | `ds-dropdown__label` · `--sm` · `--inset` |
| Dropdown Menu Separator | `<DropdownMenuSeparator />` | `ds-dropdown__separator` |
| — (Context Menu "Chat message" demo: Reactions) | `<DropdownMenuRow aria-label>` of `<DropdownMenuIconItem aria-label>`s: 32 px square items (an icon or an emoji) spread across the menu | `ds-dropdown__row` · `ds-dropdown__item--icon` |
| Dropdown Menu User Profile Size · State | `<DropdownMenuUserProfile size="lg" \| "default" name handle src initials>` (Hover = the pointer) | `ds-dropdown__profile` |

The menu opens below its trigger; like Select's, it does not flip near the edge of the viewport yet.

## Working on the design system

```sh
npm install
npm run storybook        # http://localhost:6006
npm run build            # tokens + React package
npm test                 # token generator tests
npm run typecheck
npm run build-storybook && npm run test:storybook   # every story renders, axe report, keyboard/mouse behaviour
npm run test:visual      # every component matches Figma: renders (pixels) and exact layer values (report: tools/figma-visual/out/report.html)
```

- Branches: `<kind>/<topic>`, e.g. `component/tag-input`, `fix/…`, `tokens/…`, `tooling/…`, `docs/…` (Claude prefixes `claude/`); see [branch names](docs/branches.md).
- Try components before they are merged: every branch has a Storybook preview, plus a Playground form; see [previews](docs/previews.md).
- New component: [playbook](docs/playbook.md), [Definition of Done](docs/definition-of-done.md), [Figma checklist](docs/figma-checklist.md). With Claude Code, the `figma-to-component` skill runs the whole path.
- New brand: [adding a brand](docs/adding-a-brand.md).
- Releases: add a changeset (`npm run changeset`); the Release workflow opens a "Version packages" PR on each push to `main` (or from "Run workflow" in the Actions tab), and merging it publishes. It runs only when the repository variable `RELEASE_ENABLED` is `true` (Settings → Secrets and variables → Actions → Variables) and Actions may open pull requests (Settings → Actions → General → Workflow permissions: read and write, and "Allow GitHub Actions to create and approve pull requests").

## Popups near the window's edge

Select, Combobox, Dropdown Menu (and its submenus), Menubar, Date Picker, Popover, Hover Card, Tooltip and Navigation Menu keep their popup inside the window. When it opens, the popup is measured before it is painted:

- it flips to the opposite side when its side (`side`, or below the trigger) has no room and the other has more: a menu at the bottom of the page opens upwards, a submenu at the right edge opens on the left;
- it shifts along its side so it stays 8 px from the window's edges (`--popup-shift-x` / `--popup-shift-y`, added to its `transform`; a tooltip's triangle still points at the trigger);
- a Select or Combobox list gets shorter, and scrolls, when neither side has room for it (`--popup-max-block-size`).

It measures again when the page scrolls or the window resizes. The flipped sides are the `--top` / `--left` modifiers (`ds-select__menu--top`, `ds-dropdown__content--top`, `ds-dropdown__content--left`, `ds-date-picker__panel--top`; Popover, Hover Card and Tooltip use their side classes). Navigation Menu only shifts. Context Menu already opens inside the window at the pointer. See the Playground story "Popups near the edge".

## Known design findings

These come from the Figma files, not the code:
- Hover (2.0): Input, Select and Checkbox have no Hover state (Button has one). On hover the code draws a dark 1.5 px stroke (`muted-foreground`, `stroke-width-3`) on Input, Select and choice cards, without new tokens; Figma should add the state.
- Input (2.0): State=Invalid draws a `destructive-foreground` stroke and no ring, so an error at rest does not look focused (the same in Input Group, Select, Combobox, Textarea, Checkbox, Radio and Switch). There is no Invalid + Focus variant; the code keeps the red stroke and adds the ring in `invalid-ring` while focused.
- Input (2.0): Input Group's prefix/suffix text is 13 px in the component but 14 px in the demo frames; the code follows the component.
- Input Group (2.0): Input Group Dropdown Focus puts the button on the page background with a 3 px ring, while other controls use a 2 px ring with a stroke; the code follows Figma. The "Button" demo's last field joins a Default button to the input's edge; the code offers `addonAfter` with any content but no joined-button style yet.
- Input (2.0): Input Group Filled + Invalid keeps the value black, while Input Filled + Invalid turns it red; the code follows Input. Field Invalid shows the description and the error together; `error` replaces the description, as before.
- Input (2.0): disabled prefix/suffix text (muted at 50 %) is 2.1:1 (WCAG exempts disabled controls, but axe reports it).
- Select (2.0): State=Invalid keeps the value black, unlike Input.
- Select (2.0): Select Item reserves the check mark's 16 px in a 32 px right padding when not selected; the code keeps an empty 16 px slot, which looks the same.
- Radius (2.0): Button, Input, Input Group, Textarea, Combobox, Select and Input OTP are 8 px in Figma and in the code (the fields were 10 px in Figma until December 2026). The Select menu (also the Combobox's) is 12 px with 8 px items, as in Figma: what sits inside a 4 px inset takes the parent's radius minus 4. The Dropdown menu is the same: 12 px with 8 px items.
- Checkbox (2.0): there is no indeterminate variant; the "Nested" and "Table rows" demos override a checked checkbox with the unchecked fill and a muted minus, which the code draws for `indeterminate`. Checked + Focus draws the stroke in the primary colour, on the primary fill, so only the ring shows; Checked + Invalid draws it in `destructive-foreground`. The radius is 5 px, between the xs (4) and sm (6) tokens.
- Radio (2.0): Choice Card State=Hover fills the card with fill-1; the code keeps the dark 1.5 px hover stroke chosen for Input, Select and the Checkbox cards. In the Choice Card the radio sits level with the top of the title (16 px from the top), while the Field and the earlier Checkbox card demos centre the control on the title's 20 px line (18 px); the code centres it. Focus fills an unchecked card with the page background (`background`), which the code follows.
- Field (2.0): State=Disabled (Orientation=Horizontal) fades only the label to 50 %; the code fades the description too, for Checkbox, Radio and Switch.
- Alert (2.0): the component set's Destructive sample has a Ghost action and the "Destructive" demo an Outline one; both work. The icons are 17.3 px Lucide instances in a 16 × 20 box (the circle is 14.4 px); the stories pass 17.3 px icons, and any size centres in the box. The Destructive description is `alpha/destructive/90` (#fb2c36 at 90 %): 3.5:1 on the card in Light and 4:1 in Dark, under the 4.5:1 WCAG AA asks for 14 px text; the code draws it in `destructive-foreground` like the title (6.4:1 and 6.2:1).
- Sonner (2.0): Success draws its icon in blue (`palette/blue-solid`), not green; the code follows Figma. The Default type's sample action is filled with `foreground`, the other types' with `primary` (the same colour in theme-1); the code uses the Button's Default variant. The Close icon's colour is not readable from the file; the code uses `popover-foreground`.
- Alert Dialog (2.0): Figma draws no backdrop; the code dims the page with `alpha/black/50`. The "Destructive" demo tints the media with `alpha/destructive/10` and a `destructive-foreground` icon, which the code offers as `variant="destructive"`; the component set has only the fill-2 tile.
- Combobox (2.0): the menu is the Select's (12 px, items 8 px), the field 8 px. State=Default and Disabled lay the 1 px stroke out, so they are 2 px taller than Focus and Invalid (34 instead of 32 px); the code keeps one height per size. The "Button trigger" demo (a button that opens a list with a search field) is not built yet.
- Marker (2.0): the "Loading" demo's spinner is a Spinner instance in `foreground`, while the other icons are muted; the code draws it with `loading`. The Border variant's rule is a centred 1 px line on the bottom edge (half outside the box); the code draws it inside.
- Separator (2.0): the line is a centred 1 px stroke on a 0 px frame, so it takes no space in Figma's layouts (the "Separator" demo puts 16 px between the intro and the line and 16 px after it, 32 px in all); the code's line is 1 px in the layout, so the same gaps add up to 33 px. The "Vertical" demo gives each line a fixed height (20 px between the metadata, 16 px between the icon buttons); the code stretches an upright line to its row and takes `height` for a shorter one.
- Spinner (2.0): Variant=Default Size=default is 17.3 px (a Lucide 16 px icon in its 17.3 px frame), while Gradient default is 16 px; the code draws both at 16 px. Figma's Default keeps a 1.25 px stroke and Gradient a 1.5 px one at every size; the code follows. The "In buttons" demo shows the spinner in disabled buttons; Button has no loading state, so the stories pass `leadingIcon={<Spinner decorative />}` with `disabled`.
- Tool Call Card (2.0 pattern): the call shown in chat had 6 px corners while every other card (open, failed, the group) has 12 px; it is 12 px now in Figma too.
- Approval Card (2.0 pattern): with a preview, Figma's body was 8 px in on both sides, so the text sat 8 px from the edge while other bodies use 16 px; the summary now has its own 8 px frame (16 px in, the preview stays 8 px). The approving card does not fade Deny, Approve or "Always allow"; the code keeps them as drawn and ignores input until the state changes. Recipients' avatars are solid `secondary` with a 1 px inside ring in the page colour, 6 px over each other (Avatar Group draws `fill-2` with a 2 px outside ring and 8 px); the card styles its own group that way.
- Permission Request (2.0 pattern): "Expired" drew its clock in a muted circle; it is the plain 16 px muted clock now, as in Approval Card. Answered lines put a ghost action 16 px from the edge and an outlined one (Revoke) 8 px; the code follows.
- Decision Card (2.0 pattern): the answer rows were 6, 8 or 10 px round and 6 or 8 px from the card's sides; they are 6 px round and 6 px in now (the last row's field 8 px from the edge), and the Later line's ring is dashed like the header's. A Kbd with a `label` (↵ "Enter") drew its icon at 24 px; it is 12 px now, as without a label.
- Approval Gates (2.0 pattern): the gate's title and Why sat 8 px from the edge (the arguments box too); the text is 16 px in now and the box 8 px. The expanded decided gate had 12 px corners and 16 px padding while the others had 6 px and 12/10 px; all are 6 px with 12/10 px now, the reason lined up with the name.
- Decision Inbox (2.0): the answer buttons were set to radius 6 over the Button's 8 and the just-answered row had 10 px top and bottom where the empty row has 12; both were fixed in Figma (the library Button radius, 12 px).
- Review Center (2.0): the queue rows other than the first had no left padding and radius 10 (the first: 10 px, radius 6); the action buttons were set to radius 6 over the Button's 8; the top bar lost 4 px when Undo went; the action rows had 12 px under them and 10 above, and the reasons 12 px on the right; the all-reviewed check was 20 px where the other patterns' is 16. All were fixed in Figma (10 px and radius 6, the library radius, a 44 px bar, 10 px above and below with the buttons 8 px from the edge, a 16 px check with 12 px padding).
- Autonomy Dial (2.0): the lock's reason was a hand-drawn two-line frame (radius 6, 8 × 10 px padding, 13 px text) instead of the library Tooltip; it is the Tooltip now (Side=left), as the code shows it.
- Message Actions (2.0): the actions were drawn 28 px frames (radius 6, muted fill when pressed) instead of library components, the reasons under "What was wrong?" drawn chips, and the panel a drawn 300 px card (radius 12, the Message's shadow) instead of the library Popover. All are library components now: Button Ghost sm icon only (radius 8; thumbs and Read aloud are Toggles sm in code, pressed in Fill 2), Button Outline sm, and Popover (288 px, radius 14, title 16 px Medium), 4 px under thumbs down.
- Model Picker (2.0): the models were Select Items at the library's radius 10 while the one pointed at was 6 in a 6 px box; the price note had square corners and, with "+ thinking", ran past the menu's edge; the bars sat 33 px in where the labels start at 32. All are radius 6 now, the note wraps inside the menu, and the bars start at 32 px.
- Context Window (2.0): the grids did not match the sizes beside them ("In use" coloured 46 cells for 68.9K of files and 62 for 46.6K of conversation, 128 used for 136.4K; the other states were off by one or two cells), the conversation's cells while compacting were a lighter blue than its swatch, and the files' remove marks were bare icons. The grids now split the 200 cells by the sizes as the code does (largest remainder), the conversation keeps its blue, and remove is the library Button Ghost xs (icon only).
- AI Answer (2.0): the actions in every footer were bare 16 px icons 12 px apart, not the Message Actions bar; the source cards started 8 px in where everything else is 16, and the cards while searching were 80 px high, 8 px apart, where the sources are 82 px, 6 px apart. The footers now hold the Message Actions bar (library Ghost sm buttons, 2 px apart, 6 px above and below), and the sources start 16 px in, 6 px apart, all 82 px. The "+3 more" card was 56 px high beside the 82 px sources; it is 82 px too now (Figma and code).
- Cited Answer (2.0): in "Clicked" the answer was 8 px in on both sides where the other states (and the header and footer) are 16. It is 16 px now.
- Button (2.0): Size=xs drew radius 8 like the other sizes, while the patterns set their xs buttons to 6 by hand (and some of those were "fixed" back to 8). The library's xs variants are radius 6 (`radius/sm`) now, so every xs Button in the file is 6 with no override, and the code follows (`--btn-radius`, also in Button Group).
- Button (2.0), Destructive: the border was the 50 % destructive red (`alpha/destructive/50`, #fb2c3680), and in Focus the full `destructive` (#fb2c36), lighter than the label. It is the label's colour now (`destructive-foreground`, #c10007) in every state, in Figma and in code. Disabled keeps its own look per variant: Default the muted fill with `primary-control-disabled` and no border (its `primary-border-disabled` stroke showed as a dark band on the sides and the bottom under the effect's top highlight, so it was removed in Figma and in code; the style's 1 px white top highlight went too, in Figma's `Controls/primary-control-disabled` and in `--ds-controls-primary-control-disabled`), Outline and Destructive their Hover fill, all at 50 %.
- Button (2.0), Default in Focus: under the ring stroke it drew a second, dark 0.5 px outline (`primary-border`) inside the 2 px ring, a double edge the other variants do not have (Size=xl without an icon already lacked it). Removed in Figma and in code; the drop shadow and the inner glow stay.
- Inline Diff (2.0): the states did not add up ("Reviewing" showed 3 edits and said "4 suggestions"; "One accepted" had two edits gone and said 3; "All decided" said "3 edits accepted · 1 rejected" over a text with every edit accepted), the focused edit was not darker than the others though the description says so, and the Accept / Reject popover sat on the focused edit's words. Fixed in Figma: 3, then 2 suggestions (only the first edit accepted) and "3 edits accepted", the focused edit in the strong tints with its words in the text colour (red or green text on the strong tints is under 4.5:1), the popover 4 px above it with radius 10 (the xs buttons' 6 plus its 4 px padding).
- Agent Checkpoints (2.0): a checkpoint left behind (Rewound) or stopped fades its whole body to 60%, which puts its grey words and the Failed badge under 4.5:1 contrast; the code fades only the logo. The rows are radius 8 and the pointed-at one radius 6; the code follows both. the current dot's ring is the Control, Sidebar or Background colour from frame to frame, the code uses the card's.
- Agent Monitor (2.0): the Needs you and Finished frames list the newest step first, Running, Paused, Failed and Step details the oldest first; the code lists the last three in the order they ran. The time strip's segments are drawn by hand in Figma (Drafted the release notes is 80 px in one frame, 60 in another); the code sizes them after the square root of each step's time, which comes within 7 px of each segment in the Running frame. The Failed frame's well uses the raw `red/50` colour rather than a palette variable; the code uses `--ds-palette-red-tint` (the same colour in Light). Step details is a Popover with a 12 px radius (Popover is 14 px) and its own padding. The Finished well's clock is grey in Figma; on the green tint in Dark that is 4.32:1, so the code draws it in the well's green.
- Agent Plan (2.0): the Edit frame insets the list 8 px (the other frames 16) and pads its rows 8 px, so every step's content sits 8 px further left than in Review; the code keeps the 24 px inset of the other frames in every state and draws the hover fill 8 px past the content, as the Edit frame's hovered row does. Rows are rounded 10 px (8 when done) with no fill, the hovered one 6 px; the Done footer is padded 16 px on the right, the others 8 px (the code keeps 8). The Dragging frame numbers the remaining steps 1–4 while the lifted one says 4, and has no static state in code, so the interaction tests cover it instead of the visual check.
- Running Now (2.0): the Open frame pads the task list 8 px at the sides (rows 332 px), the other frames 4 px (rows 340); the code uses 8 in every state. The panel is rounded 12 px, not the Popover's 14, and the pill is filled with the card colour (white), not the page background. The Open frame draws the panel 22 px under the pill; the code keeps the Popover's offset.
- Smart Recommendation (2.0): the header's fold button is a Ghost xs icon Button whose chevron has no fill, so nothing shows; the code makes the heading itself the button that folds the card. The Alternatives menu is drawn without a check column; the code keeps the menu's radio items (`aria-checked`) without the check mark, so the reason, signal and Accept show which option is picked. Its items are rounded 6 px under the pointer and 8 px otherwise; the code uses 6.
- Parallel Attempts (2.0): Finished and Switched fade the failed attempt's whole row to 55%, which puts its words under 4.5:1 contrast; the code fades only its letter and bar and greys the model name. "Best score" is an Outline Badge (white, the card's line, foreground words), which the Badge has no variant for; the pattern sets the soft neutral bordered Badge to it. The 72 px Numbers column wraps "3:52 · $0.09" onto two lines, so that row is 80 px tall; the code keeps the column and the wrap. An empty Action column is drawn 1 px high.
- Agent Handoff (2.0): a past handoff card is faded whole to 35%, under 4.5:1 contrast; the code greys its task and fades only its icon and status mark. The wires and dots between the agents and the columns are loose vectors placed by hand, so the code draws them per column (an SVG of the same paths); the Relay frames are 12 to 14 px taller than what they hold. The opened card's stroke is 1.5 px of `input`, the others 1 px of `border` (the same colour). In Dragging, the Writer to Checker column has lost its Refund reply macro card although only the writer's copy is dragged. Narrow shortens the pricing card's summary.
- Agent Inbox (2.0): the opened card's stroke is `input`, the others `border` (the same colour). Figma wraps the failed task's opened summary on four lines in 163 px, Chromium on three, so that frame is checked in its spec, not its pixels. No List frame shows an opened row: the code opens it under itself, indented to the title, with the same steps and next step as the board.
- Agent Fleet (2.0): Figma's header says 14 sub-agents, but its agents add up to 13 (3 + 4 from "2 of 4 running" + 3 + 3); the code counts them, and the running count (7) holds only when leads and sub-agents are counted together, so it does. Figma fades the agents that are not opened to 55 % opacity, which takes their names, tasks and costs under 4.5:1 contrast: the code turns that text muted and fades only logos, tools and marks. Figma draws Release manager's connector 12 px below its middle; the code links the middles. Figma draws no sub-agents for Support lead and Market analyst; the fixtures give them the ones their footers count.
- Agent Queue (2.0): Figma draws Idle and Paused workers as an Outline badge (control fill, the card's line), a style the Badge does not have; the pattern sets it on a bordered Badge. Figma's Drained frame shows Failed 0 in the foreground and the other frames in red, so the code turns it red only when something failed. Figma draws the chart on a fixed 0–40 scale; the code keeps it and raises it to a round number when the queue grows past 40.
- Agent Lanes (2.0): Figma places the blocks and hand-offs by hand on a 440 px axis; the code places them from minutes ago, so the axis grows with the card and the hand-offs are drawn between the blocks they link. Figma leaves 18 px after the axis inside the body's padding; the code keeps it as right padding. The block that needs you opens a question under it in Figma's Waiting block opened frame, which hangs below the card; the code shows it in place (not in a layer above the page), so a page gives the card room below or lets it overflow.
- Eval Scorecard (2.0): Failed says 26 cases failed Tone, while Tone scores 74% of 200 cases (52 failed), and the tick on the overall bar sits 1 px off its pass mark. The code shows the numbers it is given and places every tick by its mark.
- Fan-out Grid (2.0): Running's header and legend say 134 done and 89 waiting, while its grid draws 131 done and 92 waiting; the code counts the cells, so it shows 131 and 92. The grid is laid out by hand (cells at 14 px steps); the code lays the cells out in rows of `columns`. Hovering a failed task, the legend is drawn over the task's card (Figma stacks the legend above the grid); the code keeps the card on top. Figma draws no card for a cell that is not failed; the code gives each status its mark (done, running, retrying, waiting).
- Delegate Board (2.0): In Dragging onto Writer, the lifted card and the ghost in Writer's queue are drawn as two separate cards; the code draws the ghost in the queue and, for the keyboard, the lifted card over it (a pointer drag uses the browser's own drag image). Auto on's busy-until times (Researcher 13:08 to 13:15, Ops 13:05 to 13:12) do not add up to the minutes of the tasks they took; the code previews the old time plus the task's `minutes`. Figma's lock and grip are 12 and 14 px Remix icons, which the code styles by position so both adapters render the same markup.
- Agent Findings (2.0): the header adds up the agents’ own counts (Done with findings: 3 critical, 2 warnings), not the feed, which shows the latest findings only and lists notes too; the code does the same. In Finding opened the agents have run 12 + 10 + 6 + 8 = 36 checks but the header says 34; the code adds them up (36). Clean is titled "Latest findings" and the done list "All findings"; the code says "All findings" only when the done list has findings. Figma’s Separators are drawn as the header’s and the agent list’s bottom borders.
- Agent Tree (2.0): the header counts do not match the cards (Running says 2 running while the Orchestrator, Coder and Tester all spin; A sub-agent failed says 1 failed while the Coder and its Tester both show a red cross); the code counts running agents and the failures no sub-agent caused (the ones that offer Retry), so Running reads 3 running. Researcher's folded branch shows no "2 agents · $0.04" line while the Coder's does; the code shows that line under every folded branch. A card's cost is its whole branch (Done: the Coder $0.75 with its two Testers at $0.08), as the description says. Figma's Separator is the header's bottom border.
- Agent Graph (2.0): the elbow of a link turns 21 px after it leaves a node; the code turns halfway between the two nodes, and a link out of a node's bottom starts below its labels (Figma runs Notion's link through its name). The pulses sit at the middle of their link when still. The header leaves tools out in Quiet ("5 agents · 0 calls/min") and replaces tools and calls with the alerts in Needs you; the code does the same.
- Conflict Radar (2.0): A way picked shows the picked way of a conflict that still counts as one to settle; the code reads it as picked but not yet applied (the app sets `kept` once it is), so the row turns green only then. Figma lays out the picked way with its 1.5 px stroke outside, so the ways grow 3 px when one is picked; the code draws it inside and the panel keeps its height. The disabled Merge is the Default button faded to 40% by hand; the code uses the Button's disabled look.
- Tool Access Map (2.0): Not started says "0 of 8 tools" with six tools on the map, four of which it can reach; the code counts the tools on the map ("4 of 6 tools"). Running and A call failed fade the tools without access to 70%, which puts their muted words under 4.5:1 contrast; the code keeps them at full opacity, muted and dashed. Tool opened widens the left column to 172 px, which moves the agent 16 px to the right, and the code does the same.
- Trace Waterfall (2.0): the header counts 5 LLM calls and 11 tool calls (12 when done) while the folded Researcher and Writer alone hide five spans each; the code counts every span. Writer's badge says +4 over five segments; the code shows one segment per span and counts them. Branch folded draws the Coder's segments at other lengths than its six calls, and Done ends the Orchestrator at 66.0 s while its last call (started at 60 s, 6.2 s long) ends at 66.2 s; the code ends an agent with its last span. The details card floats over the top of the timeline, 31 px above the row it belongs to; the code keeps it there and drops it under the row when the row sits higher.
- Cost Waterfall (2.0): Running says 99k tokens (93k in · 6k out) where its steps add up to 98.8k (90.3k in · 8.5k out), and check_links has run 0.4s where Save report says 875ms; the code adds the steps up and writes times under a second in ms. The axis ends on 0.5 dollars but on 140k tokens (ticks of 0.2 and 60k); the code takes the next of 1, 1.2, 1.4, 1.5, 1.6, 2, 2.5, 3, 4, 5, 6 or 8 × 10ⁿ at or past the total, and the largest round tick that fits twice.
- Context Map (2.0): Compacted's header says 96k used and 104k free while its tiles add up to 92k; the code adds the tiles up (92k, 46%, 108k free). Filling shows 18k free where the tiles leave 17.9k. The agent Select (sm) rounds its corners by 6 px; the library's sm Select uses 8 px. Each column is as wide as its share of the window and the free column keeps at least 44 px, which matches the drafts to half a pixel; inside a column the code lays the tiles out as a squarified treemap, which Compacted's second column departs from.
- Fallback Chain (2.0): No model answered says 12.4s while its four tries add up to 7.8s; the code adds the tries up. The flow's spacing differs between states (the models sit 45 px from the request in three states and 36 px in the fourth); the code spreads request, models and response across the width. Times read to a tenth of a second and costs to a hundredth of a cent ($0.0006), unlike the other run patterns.
- Judge Bracket (2.0): the header's "5 of 7" in Judging counts the matches scored (four quarterfinals and a semifinal), and Too close to call's "7 of 7" counts the final the judge could not call; the code counts done and too-close matches. Match opened draws the two answers 297 and 295 px wide; the code splits the row evenly. The open match's answers get a 1.5 px line (the loser's the input colour) only when a person opens a match, not for the one being judged, as drawn.
- Root Cause Tree (2.0): Investigating draws the second row 1 px lower than the other three states; the code keeps a 52 px gap. The open node's 1.5 px line in the input colour replaces its status colour (Coupon ignored, checking, is grey while open), as drawn. Not checked yet fades like Ruled out (60%).
- Decision Tree (2.0): the branches are placed by hand, 21 to 22 px apart, and the outcomes 11 or 12 px apart; the code spaces them 21 and 12 px. Path chosen's header says 1 waiting while the arrow still offers the next of 2; the app sets `waiting`. The footer's note for Usage and margin (risky) is not drawn; the fixtures give it one.
- Agent Ledger (2.0): Undone's header says 9 changes while it draws 8 rows; the code counts the rows. Pointing at Undo draws the list 8 px in with 584 px rows where the other states are 6 px and 588; the code keeps 6 and 588. Plain rows are rounded 10 px and the highlighted ones 6; the code rounds them all 6.
- Agent Recap (2.0): Acted on a card's Done column says 3 while 4 are done; the code shows the total and at most three cards (`limit`). The approved refund's dot stays amber; the code turns it grey once done. Quiet night draws a 608 px chart in a 624 px body. The header says "1 needs you" and "2 need you"; `labels.needs` takes the count.
- Away Summary (2.0): Acted on a row insets its Needs you section 2 px; the code keeps every section at the edge. Rows are rounded 10 px in some states and 6 in others; the code rounds them all 6.
- Scheduled Runs (2.0): the header counts 11 tasks over 12 cards (Migrate auth is split 1/2, 2/2); the code counts a split task once. The day chips sit side by side after a 40 px indent, not over their columns; the code puts each over its column. Auto's placement is drawn by hand (it is not first-fit); the stories show it as fixture data, and `autoPlace` places first-fit, biggest first. The rows are set by hand to 135 and 222 px; `scheduleRowHeight` gives the same from the fullest session. The ghost card's edge is dashed.
- KPI Chart (2.0): the chart is a fixed 392 px frame that stops 16 px short of the body's right padding; the code keeps that gap. In Hovering a day the tooltip runs 23 px past the card and Mar 9 is drawn over it; the code keeps the tooltip on top. The tooltip's values are Geist Mono; the library Chart Tooltip sets them in Inter with tabular figures.
- Breakdown Chart (2.0): Empty sprint keeps the 0–100 axis with nothing to count; the app passes `max`, else the axis fits the tallest bar. The table's last column ends 2 px short of the padding (542 px, the rows hug their cells); the code lets it take the rest of the row.
- Compact Breakdown (2.0): the bar's segments are sized by hand (105, 97, 56, 42 and 40 px for shares of 32, 29, 17, 13 and 9 %) and set 2 px apart, where the library Usage Bar sets them 1 px apart; the code sizes them by value, 2 px apart. Each share is rounded on its own, so the 90 days add up to 99 %; the code does the same.
- Change Summary (2.0): This week draws no chevrons on its rows while A row opened draws one on every row; the code shows a chevron on every row that opens (one with reasons). Only Support tickets has its reasons written out; the stories fill in the others.
- Usage Meter (2.0): the feature segments are sized by hand (Chat 189 px for 3,980 of 10,000 credits) and Over the limit ends in a 4 px red mark and a 5 px grey stub; the code sizes the segments by value and ends past the limit with the 4 px red mark alone. Seats at 10 of 10 fill about 85 % of their bar; the code fills it. Projects (unlimited) is hatched in upright strokes; the library Usage Bar's Striped variant runs them at 45°.
- Experiment Card (2.0): Too early to tell draws its bars on Running's scale (3.9 % fills 277.7 px where the best of the three would fill 96 %); the code scales every state so the best rate fills 96 %. The winner's bar is 334.6 px in a 332 px track; the code keeps it in the track. The footer pads 16 px on the right before a ghost button and 8 px before Ship B; the code does the same.
- Data Table (2.0): Rows ticked, sorted by Renews marks the column as sorted but keeps the rows in their first order (Mar, Jan, Aug, May, Nov); the code sorts them (descending: Nov first), and the visual check compares that state's ticks without the sort. The links lose their underline in Editing a cell and in Rows ticked; the code underlines them always. "drive.google.com" runs past its 132 px cell; the code ends it in an ellipsis. The editing row grows to 40 px (the frame inside the cell), as drawn.
- Billing Schedule (2.0): in With a minimum the API usage row is 71 px, not 66 (an empty text beside "Metered" sits on the baseline), and the Add row pads 16 px on the right instead of 8; the code keeps 66 and 8. The same state offers Add minimum's place to nothing and no Add discount although there is none; the code offers Add discount whenever there is no discount and a product to discount. The minimum reads "/ year" for a 12-month phase; the code writes a per-phase price as the duration's `per` ("year" for 12 months).
- Project Card (2.0): Overdue draws the in-review subtask's segment grey; the code keeps the ring in the subtasks' status colours in every state. The filter chips and the lit subtask rows have square corners; the code rounds them (4 and 6 px, radius by role). The status Badge shows its chevron only in Status picker open; the code shows it while the badge is hovered, focused or open.
- Date Range Picker (2.0): the draft puts the previous-month arrow on the first month and the next one on the second; the library Calendar puts both on the last month. The trigger shows the range while the comparison is off and the preset with the comparison once it is on ("Last 30 days · vs previous period"); the code follows. Days of the next month in the first month's grid stay plain, as drawn (the library Calendar would shade them inside a range).
- Tag Input (2.0): the chips are the 2.0 Badge (12 px icon and ×, 6 px each side), not the library Badge's 16 px slots; the pattern sizes them as drawn.
- Filter Bar (2.0): the open chip's 1 px ring (`ring` on `secondary`, 2.6:1 in light) is under 3:1; kept as drawn until the contrast of every active control (inputs, dropdowns, chips) is raised together. The draft's tables use the Figma Table Row (36 px with the line drawn over it), while the code's Table rows are 37 px plus the tint Badge's fraction; the visual check compares the cards at the code's height. The key legend in the panels' footers is the exception to "never a key legend", as in Command.
- Progress Tracker (2.0): the open card has no control that folds it; the code makes its header a button that folds it (the folded bar opens it again).
- Setup Guide (2.0): All done's sentence ("Your workspace, billing and account are ready.", 305 px) is wider than the 288 px its 16 px padding leaves; the code lets it run up to 12 px into the padding, as drawn, so it stays on one line. Edit counts 1/6 with a group unticked; the code keeps every group in the count while editing and drops the hidden ones after Done.
- Stepper Form (2.0): the review's price is for every seat, the person who sets the workspace up included (2 invites on Team at €12 a person make €36 a month). Ghost sm buttons (Back, Skip for now, Add another) keep the library's radius 8 while Default sm is 6, as on the rest of the page.
- Dropzone (2.0): the file rows are the library Attachment, but inside the card they are boxes of their own: radius 6 and no shadow (Radius by role), overridden in the pattern. A browser does not tell a page the names of files while they hang over it, only how many; the code says "Drop to upload 2 files" and shows names only when given (`dragging`). Retry is the Remix `refresh-line` (the draft used lucide's rotate-ccw), and the failed row's × keeps the muted colour of the others.
- Integration Picker (2.0): the service in focus is filled with `muted` in the draft; the code uses `secondary`, the system's highlighted item (Tomek's decision). A service that is not connected has both a switch and Connect; the code keeps only Connect (Tomek's decision). The ⌘/ hint is one key with both symbols; the code draws a Kbd Group, ⌘ as the Remix `command` icon and "/" (Tomek's decision). The draft writes details only for Notion and Figma.
- Comment Thread and Comments Panel (2.0): the highlighted @ suggestion was `colors/muted`, where the drafting rules give an option under the pointer `colors/secondary`; it is `colors/secondary` in Figma and code since 2026-12-24. The panel's Tabs List instance still has radius 6; the library's is 8 since #293. Both cards use Surface/Popover, as drawn.
- Notification Stack, Reaction Bar and Profile Menu (2.0): The cards behind a notice are drawn as cards (Surface/Card), the notice in front as a popup (Surface/Popover). The Profile Menu's header is a User Profile item without its chevron, and its groups sit edge to edge between 1 px separators (no 4 px separator padding as in Dropdown Menu).
- Integration Settings (2.0): the paused status is amber in the draft; the code uses orange (Tomek's decision). Figma's wrong address keeps its value black; the library Input turns it red. Ghost sm Discard keeps the library's radius 8 next to Save's 6, as on the rest of the page.
- Agent Cursors (2.0): the bar pads 16 px on the right without a button and 8 px with Accept all, and is 44 px high with it, 38 px without. The cursor name tags and the image's size are white 12 px text on the palette's solid 500 (violet 4.4:1, pink 3.5:1, teal 2.5:1), below 4.5:1; the code puts them on the palette's text colour (700 in light, 200 with dark text in dark), the same as the selection around the image. Writer's popover sits 19 px left of its suggestion and Coder's comment starts 29 px above the code it is about; the code lines the popover's text up with the suggestion and the comment 28 px above its block. The comment hangs 59 px past the card's right edge, so a page with comments needs room to its right. In Comment beside the page and All accepted the code still says "second week of November" after Coder's "Nov 10" was accepted; the stories follow Figma.
- Collaboration Stream (2.0): A question for you pads its stream 8 px all round and the other states 8 × 4 px with each message indented 4 px, and Filtered to Writer pads its filters 16 px on the left where the others pad 8 px; the code pads every stream and filter row the same, so A question for you's ordinary messages are 4 px wider. The chosen filter is rounded 6 px and the others 8 px. With Details open Figma draws no Details link, so there is no way to close the panel; the code keeps the toggle in the panel's top right corner. The composer's send button is drawn enabled with nothing typed (Live); the code's AI Chat Composer disables it. In dark mode the muted time and Details on the amber question fall under 4.5:1, so the code darkens them a step there (in both schemes).
- Agent Steering (2.0): the Writing frame draws the note field with a 1.5 px grey stroke; the code gives the focused field the Input's focus (the ring colour and a 2 px ring). Figma's Spinner is a 16 px ring drawn rotated, so the rail of the step at work is 17.3 px wide; the code's Spinner is 16 px.
- Plan vs Actual (2.0): in the Behind frame the second step's plan bar has no stroke (Finished draws it) and starts at the plan's 0:20 while the step started at 0:16; everywhere else a plan bar starts where its step did, and the code draws them all that way.
- Agent Trail (2.0): a step not started that will ask for your OK has a dashed amber ring in the Working frame but a grey ring in the Long run frame (Drop the old table, with the same Needs you badge); the code draws the dashed amber ring for both, as the drafting rules say (needs you is a dashed amber ring). Figma's Spinner instance measures 17.3 px, the code's Spinner 16 px, so the step at work's words sit 1.3 px further left.
- Memory Panel (2.0): the memory rows were radius 6 when pointed at and 10 otherwise; the edit, pause and forget actions and the search were bare 16 px icons, not buttons; "Forgotten" had its list 8 px in where the others are 16, and its Undo line's words 10 px in where the memories' are 8. Fixed in Figma: rows 6, the actions and the search Ghost xs icon Buttons, 16 and 8 px. The counts (All 8) cover more memories than the frames show: the list scrolls, and the code takes `listMaxHeight`.
- Agent Card, Agent Gallery and Agent Builder (2.0): the small Agent Card (the @mention's hover card) wraps its four apps onto two lines in Figma's 320 px; the code shows three and "+1" (the hidden names are read out). The gallery's Added button on the sheet is Disabled and also at 50 % opacity, which fades it twice; the code uses the Disabled button alone. In the Added frame the last sample step still says "Drafting a reply" although it is checked off. The builder's avatar toggles are 41.3 px wide in Figma (six share the row); the code draws square 32 px toggles. The composer's Send is drawn enabled with an empty prompt; the code keeps it disabled until there is a question (the Playground story sends the sample question). Agent Builder is 792 px wide, past the 640 px of the compact rule, because the form and the chat sit side by side. An offline Agent Card dims its apps to 50 %, so their names are 3.7:1 (axe reports it).
- Tool Catalog, MCP Servers and Automation Card (2.0): in the Searching frame the matched word “Send” is drawn in the foreground on a foreground highlight, so it cannot be seen; the code does not highlight matches. The MCP list shows GitHub with “4 tools” and the open server “4 tools · 1 off” (Open pull requests is off only there); the code counts what is off. The Saved frame of Tool Catalog counts the tools after the save (3 can change data), as the code does. Workflow Canvas: the Plan B frame says the AI step did "7 of 12 done" although every step is checked off (the backup model answered the other 5), which the code keeps; Tidy up is drawn enabled while the steps are already tidy, and in code it does nothing then. Steps move only with the pointer; arrow keys move the focus, not the step. The skipped branch fades to 50% as drawn, which axe reports as color-contrast (as in Changeset Review).
- Extracted Fields, AI Column and NL Filter (2.0): the AI Column tooltip is drawn left-aligned with its cell; the library Tooltip centres it over the text. The AI Column progress fill is drawn 138 px wide; the code computes it from the count (132 px at 7 of 8 rows). NL Filter's chip says "Close date is" while its editor's Operator says "is within"; the code uses one operator ("is") for both. The Reading frame draws the field in Focus (the sentence was just sent from it), and the editor's Value Select is drawn in Focus too; a static story shows neither.
- Browser Frame and Research Progress (2.0): the Paused frame draws the Card number Input in Focus (you have just clicked into it); a static story does not. The live ring's pulse is drawn at its first moment (both rings fully shown); in code the rings pulse unless motion is reduced. The web search Done frame sits above an answer paragraph that is not part of the pattern; the story draws it the same way.
- Agent Dock and Bulk Generation (2.0): Live Pill · Open had its run card in the flow below the header, off the pill's centre; it is centred under the pill now, 16 px below it, as a popover in a 600 × 315 frame (Figma), as the code places it. The run card's bar is drawn 160 of 262 px at step 2 of 3; the code fills two thirds. Bulk Generation's Set up draws the Desk lamp's new text muted (as a dropped row in review) though nothing is dropped yet; the code shows every preview in the foreground. Its row map's tiles are rounded 2 px, smaller than any radius token, so the CSS keeps the 2 px. The instruction's {Column} marks are Medium in Figma; the code thickens them with a stroke so the textarea's caret stays in line with the text under it. Figma's Write into menu sits 4 px under the field and the library Select's 6 px.
- Prompt Library (2.0): Use prompt was drawn "off" as the Default button at 45 % opacity instead of State=Disabled; Copy, Use prompt and New prompt (Button sm) were radius 6; the template rows were radius 6 when chosen and 8 otherwise; the search (Input Group) was set to 6 over the library's 10; the template column was 14 px from the top (2 px below "Prompts") and 8 px from the right where its left is 16; and "Prompts" and "No prompts match" sat 4 and 6 px in where the rows' names are 8. Fixed in Figma: State=Disabled, radius 8, rows 6, search 10, the column 12 / 16 px, the heading and the note 8 px in.
- Email Draft (2.0): Send email (Button sm) was radius 6 and the recipient Select sm 6 where the library draws both 8; "Draft discarded" had Restore 16 px from the edge where Undo (and every footer button) is 8; while editing, the tone toggles moved 8 px left with the field; the open recipient list had 8 px padding with 4 at the bottom and rows of radius 6 and 10. Fixed in Figma: 8, 8, 8 px, the toggles back at 16, the list 4 px all round with radius 6 rows. The Select trigger in code shows the name only; Figma's also shows the address.
- Writing Assistant (2.0): the header was 8 px in on the left and 16 on the right (the mark sat 8 px from the edge where everything else is 16), "Reply ready" had its conversation 8 px in where the other states are 16, and the composer was Layout=Row, whose placeholder "Ask about anything…" wrapped to two lines in the 368 px panel. Fixed in Figma: 16 px on both sides, and the composer is Layout=Column where it holds the placeholder (the recording one stays a row).
- Thinking Loader (2.0): Stop was a drawn frame (muted fill, 2 × 8 px padding, radius 6) instead of the library Button; it is Button Variant=Secondary, Size=xs now, as in the code.
- Thinking State (2.0): the running steps used the small Spinner (12 px) beside 16 px icons, so their words started 4 px left of the others; they use the default Spinner now, as the drawing rules ask (the code draws it 16 px, Figma 17 px).
- Stepper (2.0): the Stepper sets left every step's Number at "1", and Style=Bar drew the Upcoming, Complete and Error labels in Regular while Current was Medium; both were fixed in Figma (numbers 1–5, all labels Medium). The Error label and the Bar's cross were `colors/destructive` (3.8:1 on white, below 4.5:1); they are `colors/destructive-foreground` now, in Figma and in code, as other error texts. The Error marker's cross is `colors/primary-foreground` (it was `destructive-foreground`, dark red on red); in Dark that is black on the same red. The code numbers steps by their place. Figma's Inter draws "1" 7 px wide at 13 px and the web font 5.33 px, so the Bar's number box is narrower in code (the spec check skips that width).
- Kbd (2.0): the Icon slot is an 8.65 px frame (a Lucide 8 px icon), hidden in every variant and demo; the code draws `icon` at 12 px, the key text's size. Figma renders the Inverted variants on white, where they are invisible; they are meant for dark surfaces such as Tooltip.
- Field (2.0): State=Invalid shows the description and the error together; `Field` does too, while Input, Select, Combobox and Textarea's own `error` replaces their `caption` (unchanged). State=Disabled fades the label and the control to 50 % but not the description. The Field Label's label-addon Badge is Badge Variant=Outline (control fill, border), which the code draws with Badge `shape="pill" border`. The "Orientation" demo's "Responsive" field is not a Figma variant; the code offers it as `orientation="responsive"`.
- Empty (2.0): the icon is a 17.3 px Lucide frame (a 16 px icon) in the 32 px tile; the code draws 16 px icons. The "No results" demo's search field spans the content (336 px), which the code does for any Field inside an Empty.
- Progress (2.0): the Progress circle's ring is 10 % of its size in the component (80 % inner radius) and 7.5 % in the "Circle" demo (85 %); the code defaults to 10 % and takes `thickness`. The demo's red ring (alpha/destructive/10 track, destructive indicator) is not a variant; the code offers it as `variant="destructive"`. Figma has no indeterminate state; the code slides a third of the bar while there is no value.
- Aspect Ratio (2.0): the component set has square corners and the demos round them (12 px, radius-xl); the code offers `rounded`. Card's media uses an Aspect Ratio instance in Figma; `CardMedia` keeps its own `ratio` for now.
- Popover (2.0): the panel keeps its 14 px radius (radius-14) like the other surfaces (Card, Alert Dialog, Sonner); menus and controls use 8 px. The header slot is a horizontal auto-layout with a 12 px gap that never shows (it holds one frame); the code draws the header as the title-and-description column. Figma has no placement property; the demos show bottom and top, the code adds `side` and `align`.
- Dialog (2.0): Figma draws no backdrop; the code dims the page (alpha black 50, as for Alert Dialog). The "Sticky footer" demo fills the footer with `muted`, which the component has no property for; the code offers `footerVariant="muted"`. Demo widths vary (400, 448, 480, 600 px) without a size property; the code offers `width`.
- Sheet (2.0): Figma draws top and bottom 800 px wide and left and right 640 px tall as samples; the code fills the screen's width or height. The panel has no radius and no backdrop in Figma; the code keeps the square edges and dims the page like Dialog. Several demos put two buttons side by side in the footer while the component stacks them; the code stacks direct children and lets a row inside lay out its own.
- Drawer (2.0): the component centres the sample body text when down or up; the code centres only the heading, so fields and lists in the content stay start-aligned (centre a paragraph yourself, as the Step goal demo does). The "side" drawer has a Swipe handle property but draws no handle; the code shows none. There is no Close button in Figma, yet several side demos draw one; the code offers `closeButton`. Figma draws no backdrop; the code dims the page like Dialog.
- Hover Card (2.0): the surface matches Popover (288 px, 14 px radius, Surface/Popover) but with 16 px padding all round and no header. Figma has no placement or timing; the code opens below the link after 700 ms and offers `side`, `align`, `openDelay` and `closeDelay`. The sample's separator is a 0 px line; the code's is 1 px, so the card is 1 px taller.
- Toggle (2.0): default and lg toggles have a 10 px radius (radius-lg) while Button's are 8 px; sm toggles are 6 px (radius-sm, in Figma and code since 2026-12-24, after the Reaction Bar draft). The focus ring is 3 px (Button's is 2 px) and Default turns its background to the page colour when focused; the code follows Figma. The sample icons are 17 px; the code draws 16 px icons like Button.
- Toggle Group (2.0): Figma holds nine items and shows three; the code renders the items you give it. A joined group clips its items, so a focused item's ring is drawn inside it. Figma has no single or multiple choice; the code offers `type`.
- Tabs (2.0): the list is 8 px like Button and Input (10 px until December 2026) and a selected or focused tab 6 px, 2 px inside it; the other tabs are 8 px. Variant=Default, Orientation=Vertical, Size=lg start-aligns its labels while every other vertical list centres them; the code centres them everywhere. Tabs Trigger State=Focus draws an unselected tab; Figma has no focused selected tab, and the code keeps the selected surface under the ring. The icons are 17 px as in Figma, while Button and Toggle draw 16 px. Figma has no tab panel and no full-width list; the code adds `TabsContent` and `fullWidth` from the demos.
- Slider (2.0): the thumb's Hover and Focus states use a smaller shadow (4/6 px and 2/4 px blur at 10 %) that is not an effect style; the code keeps Shadow/md and adds the 4 px ring. The thumb is white (an unbound colour); the code uses `control` (white in Light, neutral-800 in Dark). Disabled vertical sliders are 180 px tall and the others 160 px; the code defaults to 160 px. The demos' label row and their block ("Autoscaling range", "Claude Effort Slider", "Color picker") and scrubber looks are compositions of the slot and the thumb, not properties; the code offers them as `label` / `valueText`, `variant` (`block`, `scrubber`), `marks` and `thumbDot`, compared with the demo instances. The colour-picker thumbs carry the dot as an extra layer; the code draws it from `thumbDot`. The scrubber's label is muted in Figma; on the Dark fill that is 3.9:1, so the code draws it in foreground (the value stays muted).
- Input OTP (2.0): Slots round their outer corners 10 px inside an 8 px group; the code rounds them 8 px to follow the group's edge. The "Input OTP" demo stretches 48 px tall cells across the card, which no property gives; the code offers `fullWidth` and `--otp-slot-height`.
- Calendar (2.0): Figma clips each week to a 6 px radius so a range band rounds at the week's ends; the code rounds the end days instead, so a focused day's ring is not clipped. The "Range" demos highlight the outside days that fall inside the range, as the code does. Figma has no limits, locales or week start; the code adds `min`, `max`, `disabled`, `locale` and `weekStartsOn`, and `footer` / `aside` for the "Presets" and "Range with presets" demos (whose preset column is left-aligned in Figma; the stories use a vertical Toggle Group).
- Date Picker (2.0): Figma has no Date Picker component, only demos that place an Outline Button (or an Input Group with a calendar button) over a Calendar panel 4 px below; the code packages them as `DatePicker` and compares the "Date Picker" and "Input" demo frames. The demos shrink the Calendar to the 240 px field; the code keeps 256 px unless `calendarWidth` is set. The "Range picker" demo labels the trigger "Mar 27, 2026 - Apr 14, 2026"; the code uses the same hyphen.
- Collapsible (2.0): the trigger slot's sample is a detached "Button" frame with no padding, background or hover state, and Figma draws no focus state for it; the code adds the 3 px ring the other controls use. The "Settings panel" demo has no Collapsible instance (four inputs and an icon button) and the "Order summary" demo uses Item, which is not built yet; the stories rebuild both from Card, Input and Button. The fallback avatar in the sample puts `primary-foreground` initials on `palette/orange-solid`, which turns dark on orange in Dark.
- Accordion (2.0): the Accordion component is drawn as a card, while its first demo ("Accordion") overrides it to a flush list and "Separated items" to muted boxes 8 px apart; the code offers the three as `variant`. The chevron is the 16 px icon scaled to 17.33 px, drawn 2 px down. Figma has no hover or focus state for the trigger; the code adds the 3 px ring the other controls use. The Divider is a 0 px line on the item's bottom edge; the code draws it as a 1 px inset shadow, which renders the same.
- Breadcrumb (2.0): the Breadcrumb's slot is fixed at 20 px while its Ellipsis is a 24 px Ghost xs button, so the ellipsis overflows the row by 2 px above and below; the code lets the list grow to 24 px with the items centred on the same line. Chevron and Dot separators are the 16 px icons scaled to 17.33 px. Figma has no focus state for links; the code adds the 3 px ring the other controls use.
- Pagination (2.0): the current page is an Outline Button that keeps the default 8 px side padding inside its fixed 32 px width, while the other page links have none; the code gives every page link the same box. The Pagination component's sample (1, 2, [3], …, 8) is not a range a rule produces; the code follows the "Pagination" demo (page 2 of 12: 1, [2], 3, …, 12). Figma does not draw Previous or Next disabled at the ends; the code disables them there.
- Item (2.0): Item Media Variant=Icon holds a 17.33 px square-dashed icon in a 16 px box; the code centres any icon in the 16 px box. The Default and Outline variants show State=Hover and Focus, but rows with their own buttons cannot be one action, so the code gives the states only to link, button and label rows. The "Navigation" demo joins Muted rows into one clipped block with bottom lines; the code offers it as `ItemGroup variant="joined"`. The xs Row is 424 px while its header and footer are 428 px; the code gives all three the box's width.
- Table (2.0): the row dividers are 1 px centre strokes on the row's edge, so half the line falls outside the row; the code draws the whole line inside the row's bottom edge. The Footer row's line is positioned over its top edge the same way. Most demos ("Table", "Sorting", "Editable cells", "Empty state", "Toolbar and pagination") lay the header on the muted fill and the body in a white bordered box with the xs shadow, which no component property draws; the code offers it as `variant="card"`. Table Cell lays its content out with an 8 px gap; table cells hold inline content, so several items go in their own flex wrapper. The checkbox and chevron columns drop the cell's end padding; the code offers that as `fit`.
- Navigation Menu (2.0): Navigation Menu Link is 10 px rounded in its component set but 8 px in the Navigation Menu Content component; the code uses 10 px, as the demos do. Trigger State=Active is drawn both for an open trigger (with the chevron turned up and the panel 8 px below) and for Type=Link; the code uses it for open triggers and for the link to the current page. The "Featured" and "Groups" demos are layouts inside the panel (a promoted card, labelled columns), built in the stories from Badge, Button and NavigationMenuList; `flush` drops the panel padding for "Groups".
- Menubar (2.0): the menus are the Dropdown Menu component placed in the trigger's slot 8 px below it; the code reuses DropdownMenu (and its Menubar checkbox type for the demos' left-hand checks). Figma draws no keyboard focus for Menubar Trigger; the code gives it the fill-1 tint and the 3 px ring the other controls use. The demos set the bar 320 px wide with the triggers at the start; the component hugs its triggers and the stories set the width.
- Command (2.0): the Command Separator's line is 384 px wide in a 372 px list (it runs to the edges past the list's 6 px padding); the code does the same. The separator and the empty state are not options, so they sit outside what assistive technology reads as the listbox (the separator is decoration and the empty state follows the listbox). Shortcuts are drawn as 12/16 muted text, not Kbd keys; the code follows Figma. The "Dialog" demo shows the palette under its trigger; the code's CommandDialog is a modal window 15 % from the top, as palettes usually are, and the "In a popover" demo puts a `plain` Command in a Popover.
- Sidebar (2.0): Sidebar Menu Button's Size=sm variant keeps its Tree chevron and dropdown when an instance turns them off (the properties are not wired in that variant), so the visual check compares its size and spec only. The Sub Item puts the 24 px indent on each row; the code puts it on the sub menu, with the 1 px line 16 px in. Figma shows the collapsed rail and Floating but no narrow-screen behaviour; the code starts collapsed on narrow screens and lays the open sidebar over dimmed content. The group label sizes in the demos are sm (12/16) while the component defaults to 14/20; the code keeps the component's default and the stories use `labelSize="sm"`.
- Usage Bar (2.0): Figma has no states for hovering or focusing a segment; the code shows State=Active on hover and keyboard focus of a focusable segment, with the focus ring. The Dashed segment is drawn as an inset outline (a border would add to its share of the bar) and the Dashed swatch's 2/2 dashes with gradients; Active Dashed turns the stroke solid, as in Figma. Figma's ticks are 24 or 48 px boxes spread with space-between; in code a tick takes no width, so its line sits exactly on its point whatever the value's width. The "Sleep" demo's wake window is drawn as a plain track; the story uses Slider Variant=Scrubber, which puts the label and value inside it.
- Chart (2.0): Figma draws charts from parts and demos rather than one component, so the code offers chart components (BarChart, LineChart, AreaChart, PieChart, RadialChart) that compute those parts from data. Figma's Axis component spreads 32 px ticks from edge to edge, while every demo centres one tick per band; the code follows the demos. The radial "Simple" rings run counter-clockwise from 3 o'clock and the "Stacked" half ring layers arcs from 3 o'clock; the code keeps those directions but draws the half ring's data side by side from the left. The pie samples start at 3 o'clock; the code starts slices at 12 o'clock, as is usual. Figma shows a hovered state (tooltip, highlighted band, cursor) but no keyboard path; the plot takes focus and the arrow keys move between categories. The dashed swatch is a 0 px vector in Figma; the code draws a 1.5 px dashed line.
- Carousel (2.0): Figma's overlay controls are always dark (foreground at 20 %); the code reads what lies under each control and switches to a white control (white at 90 %, a black icon) over near-black pictures (relative luminance under 0.05), so the circle never disappears. Cross-origin images without CORS cannot be read: give their slides a `tone`. The component has only Previous and Next; the "With indicators" and "Image Carousel" demos draw the dots and the overlay controls themselves, and the code offers them as `indicators` and `controls="overlay"`. Figma has no slide transition, focus state for the viewport or keyboard path; the code slides the track in 300 ms (none with reduced motion), rings the focused viewport and moves with the arrow keys. The overlay buttons and dot pill use black at 40 % with a faint white ring and white icons where Figma's demo uses foreground at 20 % and primary-foreground: at 20 % they disappeared on darker photos, and primary-foreground is black in Dark.
- Bubble (2.0): the Destructive border is destructive at 70 % instead of Figma's 30 %, as on Attachment's Error state (design review). The component samples 13 px reactions, every demo uses 14 px; the code follows the demos. Figma counts the reactions pill's 0.5 px border in its layout (39 × 21 for two emoji); the code adds the half pixel to the padding. The demos place reactions on the bottom-end corner of start bubbles, the bottom-start corner of end bubbles and the top-start corner when a bubble's top is free; the code makes those the defaults and the `reactionsPlacement` options. Figma's "Long message" bubble draws its border outside; the code keeps it inside like the other bubbles. Figma's Default and Destructive bubbles carry Surface/Card's inset white top highlight; under the 1 px border it reads as a glow on dark cards, so the code keeps only the two soft drop shadows (black at 5 %).
- Message (2.0): Figma's Time text in the footer is Regular while the component's text style is Medium; the code follows the demos (Regular, with the sender in Medium). The demos colour fallback avatars with palette solids; Avatar gained `--avatar-fill` and `--avatar-ink` for that instead of a new prop.
- Message Scroller (2.0): the component is a single component with a slot, not a set; its booleans (Fade, Button end, Button start) are the props, and the eleven demos describe behaviour (anchoring, streaming, opening position, history, animation, commands, outline, scroll state) that the adapter implements. Figma shows the fade and the end button whatever the position; the code shows them only while there is more below. Figma draws no scrollbar; the code hides it too and keeps the transcript keyboard-scrollable. The sample's fallback avatars put white initials on `palette/orange-solid` (2.88:1, under the 4.5:1 AA minimum).
- Attachment (2.0): the Error border is destructive at 70 % instead of Figma's 30 %, which was hard to see in Light and Dark (design review); Bubble's Destructive border follows. Figma draws the text on a picture in `primary-foreground`, which turns dark in Dark; the code keeps it white in both schemes (the white of `alpha-white-90`, made opaque). The Card and Image squares pad two inner frames (12 12 0 12 and 12) in an unpadded square; the code pads the square by 12 px, which lands every part in the same place. A card's actions only appear in Figma's Hover and Error variants; the code also shows them on keyboard focus.
- File Icons (2.0): the fills are illustration colours (radial gradients and tints with raw values), not variables, so they stay the same in Dark; only the outline is bound (control-border) and follows the scheme. The code draws Figma's SVG export unchanged apart from the outline colour.
- Diff (2.0): an added line's bar is bound to the primitive green/600 (#00a63e), which the Sort UI 2.0 semantic variables (and so the tokens) do not include; the code uses palette green-solid (#00c950), and the removed bar's red/500 is palette red-solid. The header icon is a 16 px icon scaled to 17.3 px, drawn at 16 px as in AI Trace. In the Empty and Hunk variants the sign frame is hidden but its text layer is not; the code draws no sign. The "Folded context" demo numbers its removed line 31 after line 32; the stories keep Figma's numbers.
- AI Trace (2.0): the line's icon and chevron are 16 px lucide icons scaled to 17.3 px (an instance scaled by 1.08, no token); the code draws them at 16 px, which puts the icon's centre on Trace Content's rule and the title on its 24 px indent, so a line is 1.3 px narrower per icon (design review; `sizeOverride` in the visual check). Figma's lines have a 10 px radius that only shows as the 4 px focus ring; the code keeps both. The code interpreter demo's lines are separate 16 px text layers 4 px apart; `TraceCode` is one block with 20 px lines, which lands the text in the same places. The Description (muted at 70 %, about 3.2:1 on white) and Pending steps (60 %, about 2.6:1) fall below 4.5:1 (axe reports them); the code follows Figma.
- AI Chat Composer (2.0): Figma's box has an inset white top highlight; under the 1 px border it reads as a glow in Dark, so the code leaves it out, as on Bubble. Figma's trailing frame stretches over the bar's free middle (and, while dictating, wraps the waveform or status); the code's hugs its buttons, with every part in the same place. A /command in the prompt cannot take room (the textarea's text would no longer line up), so the token's 4 px sides are drawn with shadows there. The Effort slider of Figma's model menu is shown as a radio group in the stories.
- Card (2.0): the radius is 20 px (radius-3xl), larger than the 8 px control radius; the code follows Figma, as cards are surfaces, not controls. The "Stats" demo puts 4 px between the label and the value while the header frame has 6 px; the stories follow the component.
- Tooltip (2.0): the "Side" demo puts left and right tooltips 14 px from the button and top and bottom ones 8 px; the code uses 8 px on every side. Left and right arrows are drawn smaller (7.2 px instead of 8 px squares); the code uses one 8 px arrow. The "Long label" demo wraps the text at 248 px although the component allows 320 px; the code wraps at 320 px.
- Switch (2.0): the Thumb's stroke is a white gradient (30 % at the top to nothing; 25 % when on) and its unchecked fill has an 8 % white highlight; the code draws a 1 px white rim along the top and uses the 10 % token. Both are invisible on the white thumb and only show in Dark.
- Textarea (2.0): State=Invalid keeps a filled value in `foreground`, while Input turns it red (`destructive-foreground`); the code follows each. The "Character limit" demo's Progress circle shows 25 % for 85 of 280 characters (30 %); the code draws the real share.
- Checkbox (2.0): Field Orientation=Horizontal State=Invalid shows the description and the error together, as the vertical Field does; `error` replaces the description, as in Input and Select.
- Dropdown Menu (2.0): Item State=Focus fills with `fill-2`, while User Profile State=Hover uses `accent` (the same colour today, but two variables for one highlight). The User Profile chevron is `accent-foreground`, the Sub trigger chevron `muted-foreground`.
- Dropdown Menu (2.0): Inset=True keeps the Leading slot visible, so an inset item with an icon is indented twice; Inset is meant for items without an icon. There is no radio item: the "Radio" demo uses Checkbox items.
- Select (2.0): a disabled field's label at 50 % (Field State=Disabled) is 3.69:1. axe reports it for Select, whose combobox is not a native control, but not for Input, whose label belongs to a disabled input.
- Badge: Strong badges put white text on the accent colour, below WCAG AA's 4.5:1 for every colour but Neutral (Lime 1.91, Green 2.19, Cyan 2.38, Orange 2.9, Fuchsia 3.71, Pink 3.73, Blue 3.76, Red 3.97, Violet 4.43).
- Badge: Border has no effect on Strong badges, except Neutral, where Strong + Border looks exactly like Soft + Border. The Style value is spelled "Srong".
- Badge: Orange + Strong + Dot draws the dot in the badge's own colour, so it is invisible (every other colour uses white); the code uses white.
- Badge: the Orange Soft label still draws #ba420d although its variable (orange/700) is #a73b0c; the component has not picked up the library update. The code follows the variable.
- Badge: the Close Icon stays grey (Control buttons Style=Default): invisible on Strong badges and faint on dark Soft colours. The code gives it the label colour and a round hover in Pill badges.
- Button (2.0): Variant=Default draws Hover exactly like Default, so the primary button gives no hover feedback; in Focus the Default variant drops its inset highlight and Outline drops its control shadow (local effects instead of the effect styles).
- Status Badge: Offline uses icon/black-disabled, which is the same dark grey in Dark mode, so the dot disappears on dark backgrounds.
- Conversation List, Branch Switcher and Response Variants (2.0): Message Edit draws its Textarea in the Focus state; the code rings it only while it has focus (the static story shows it at rest, the pixel check allows the ring). Conversation List's Search draws the match in bold inside one text layer; the spec check skips that mixed-weight layer and compares the pixels. Response Variants keeps its cards side by side down to 480 px, between Figma's 640 and 380 px frames.
- Welcome Screen, Mention Menu and Voice Input (2.0): Mention Menu's chips are Badges in Figma (12 px Medium, with padding); in a textarea they cannot take room, so the code tints the 13 px text, 4 px out at the sides, and widens the field's spaces by 3 px; the words of one mention are drawn a normal space apart, except in a mention that runs over a line end; picking a mention right after another leaves two spaces between them, so they do not touch. The send button is disabled while the message is empty, as in AI Chat Composer; Figma draws it enabled. Mention Menu's list stays at the card's left edge, as drawn, instead of following the caret. The docked composer's line keeps its colour while the field has focus. Voice Input's mic in the status line is a button that turns the mic off and on; Figma draws only the icon.
- Artifact Panel, Source Viewer and Pinned Context (2.0): Artifact Panel's tint on changed lines of code runs as far as the longest line, so it stays whole when the code scrolls sideways; Figma lets that line run 5 px past its row. On a phone the Document or Code badge goes, so the file's name keeps its room. Source Viewer's Citation 4 is drawn with only the last lines of page 3; the code shows the page as it is given and scrolls to the passage.
