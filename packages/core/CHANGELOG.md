# @helloantek/ds-core

## 2.77.0

### Minor Changes

- 3d41d74: Comment Thread (Patterns/Comment Thread): one comment with its replies, pinned to a selection. An assistant answers in the thread and says what it did; its result folds open to the changes, with Undo edit; typing @ in the reply suggests who to ask (arrows, Enter or Tab, Escape); the thread can be resolved. React `CommentThread`, Angular `<section dsCommentThread>`; `mentionQuery`, `mentionOptions`, `mentionMatches`, `mentionMove` and `insertMention` in ds-core.
- 3d41d74: Comments Panel (Patterns/Comments Panel): a sidebar of comments next to a document, with tabs for all, questions and edits (the count says how many edits wait). An /edit comment can be run by the assistant, shows that it is running and then what it changed, with Undo; resolved comments fade back, and a composer sits at the bottom. React `CommentsPanel`, Angular `<section dsCommentsPanel>`; `commentsInTab`, `editsWaiting` and `parseEditCommand` in ds-core.
- 3d41d74: Notification Stack (Patterns/Notification Stack): notices for one person piled up in a corner, the newest in front with a counter ("1 of 3") and up to two cards peeking out below. Pointed at or focused, the stack fans out to show them all; each notice can be dismissed (focus moves to the next) or acted on. React `NotificationStack`, Angular `<section dsNotificationStack>`; `noticePosition` and `noticesBehind` in ds-core.
- 3d41d74: Profile Menu (Patterns/Profile Menu): the signed-in person's menu in the top bar, on Dropdown Menu. The trigger shows their Avatar and name; the menu has the account, the app's own items, Log out and, until it is done or dismissed, how far the profile setup got. React `ProfileMenu`, Angular `<ds-profile-menu>`; `setupProgress` in ds-core.
- 3d41d74: Reaction Bar (Patterns/Reaction Bar): the reactions under a post or message, each a small Toggle with its icon and a shortened count (1200 → 1.2k), pressed when you gave it, with Share at the end and a borderless compact variant. React `ReactionBar`, Angular `<div dsReactionBar>` with `dsReactionIcon` templates; `toggleReaction` in ds-core.

## 2.76.0

## 2.75.0

### Minor Changes

- db0f26f: Filter Bar (Patterns/Filter Bar) replaces Filter Menu: filters for a list or table in a bar above it, as in Shopify Admin. Saved views as tabs (with `saveViews`, people name new views that keep the filters and the search, or save into a view), a search that is a button until it is used and a field while it has a phrase, one Filter Chip per filtered field ("Stage is Qualified, Proposal sent") that opens its values with is / is not, a search and checkboxes applied at once, Add filter with a field picker, Clear all with the number of fields on, the number of items under the list, an empty state with a way out, and optional pinned fields. React `FilterBar`, Angular `<section dsFilterBar>`; `filterFieldChips`, `filterFieldCount`, `clearFilterField`, `matchFilterLabels`, `sameFilters` and `matchesFilters` and `onLeave` in ds-core.

  The clear button of every `type="search"` Input follows the theme (Chrome drew its own, in blue).

  New component Filter Chip (Components/Filter Chip): Applied, Open and Empty. React `FilterChip`, Angular `<span dsFilterChip>`.

  Filter Menu (React `FilterMenu`, Angular `<ds-filter-menu>`) is deprecated and leaves Storybook; it will be removed in the next major.

  Angular Tabs: a tab added to an `@for` after the first render no longer throws (NG0950).

  Filter Bar: in a narrow bar the view's actions go under the tabs, and more views than fit scroll sideways; a chip's × and Clear all give the focus to Add filter.

- c024101: Integration Picker (Patterns/Integration Picker): the integrations page of a command menu. A search, connected services first and the rest under them; the one in focus opens on the right with what it does and its switch, or Connect. Up and Down move, Enter connects or disconnects, ⌘/ goes back to the search; no match offers to ask for one. React `IntegrationPicker`, Angular `<section dsIntegrationPicker>`; `integrationGroups`, `integrationInFocus` and `integrationMove` in ds-core.
- c024101: Integration Settings (Patterns/Integration Settings): the settings card of one connected service, with a switch that pauses it, a section per setting and a save bar with Discard and Save that shows once something changed; a wrong value says why and holds Save back. React `IntegrationSettings`, `IntegrationSettingsSection` and `IntegrationSettingsKey`, Angular `<form dsIntegrationSettings>`; `settingsChanged`, `addressProblem`, `suggestAddress` and `maskKey` in ds-core.

## 2.74.0

### Minor Changes

- 96f1b9d: Date Range Picker (Patterns/Date Range Picker): a field for a span of dates. The trigger names the range, or the preset and the comparison; it opens a card with presets on the left (Last 30 days and the like) and two months side by side (the Calendar). Picking a start and an end selects the days between, the footer names the range and its length, Compare adds the previous period or year, and nothing changes until Apply. React `DateRangePicker`, Angular `<ds-date-range-picker>`; `DATE_RANGE_PRESETS`, `dateRangePreset`, `dateRangePresetOf`, `dateRangeDays`, `dateRangeComparison`, `dateRangePick` and `formatDateRange` in ds-core.
- c50628b: Dropzone (Patterns/Dropzone): an area to drop files on or browse for them, with the types and the size limit under it. It lights up while files hang over it; every file gets a row (Attachment) with its size and a bar with the time left while it uploads; a failed file says why and offers Retry, and the footer counts what is done with Cancel or Clear. React `Dropzone`, Angular `<div dsDropzone>`; `formatFileSize`, `megabytes`, `acceptsFile`, `fileProblem`, `uploadCounts`, `secondsLeft` and `uploadPercent` in ds-core.
- 96f1b9d: Filter Menu (Patterns/Filter Menu): grouped filters for a list, table or board in a card under an Outline Filters button that counts them. Every active filter is a chip with its own ×, Clear all drops them, each group opens to its options with checkboxes and says how many of its filters are on; the groups are a tree worked with the arrow keys and Enter. React `FilterMenu`, Angular `<ds-filter-menu>`; `filterCount`, `filterChips`, `filterRows`, `filterRowKey` and `toggleFilter` in ds-core.
- c27e1d9: Progress Tracker (Patterns/Progress Tracker): a short onboarding checklist that shows how far you are. A count and a bar on top, a row per step that ticks and strikes through when done, Start on the next step; when every step is done it says so and offers Dismiss; the header folds it into a small bar with a ring and the count. React `ProgressTracker`, Angular `<ds-progress-tracker>`; `stepsDone`, `nextStep` and `toggleId` in ds-core.
- c27e1d9: Setup Guide (Patterns/Setup Guide): an onboarding panel for a corner of the dashboard. A bar with how many tasks are done, then groups of tasks that open one at a time; each task unlocks the next (locked ones have a dashed ring), a finished task and group strike through and the next group opens; Edit hides groups you do not need; it folds into a small bar and back, and says when everything is done. React `SetupGuide`, Angular `<ds-setup-guide>`; `guideTaskStates`, `guideGroupDone`, `guideOpenGroup` and `guideProgress` in ds-core.
- c50628b: Stepper Form (Patterns/Stepper Form): a long setup split into steps you go through one at a time. A Stepper (Style=Bar) on top fills in as you go, each step checks its fields in place, Back keeps what was typed, the last step reviews everything with Edit back to each step, and then the card becomes the result. React `StepperForm`, `StepperFormStep`, `StepperFormReview`, `StepperFormResult`; Angular `<form dsStepperForm>` with `<ng-template dsStepperFormStep>`, `<dl dsStepperFormReview>`, `<section dsStepperFormResult>`; `slugify`, `slugProblem`, `freeSlug`, `filledInvites`, `inviteNames`, `nameFromEmail` and `seatPrice` in ds-core.
- 96f1b9d: Tag Input (Patterns/Tag Input): several short values in one field as chips. Enter or a comma adds a value, a pasted list splits at commas, spaces and new lines; a wrong value turns red and says why (a click puts it back to fix), a duplicate stays in the field in red and flashes the chip already there, Backspace removes the last chip, and a limit is counted under the field. React `TagInput`, Angular `<div dsTagInput>`; `splitTags`, `addTags`, `tagIndex` and `looksLikeEmail` in ds-core.
- c27e1d9: Tips Panel (Patterns/Tips Panel): a grid of short tips for features people have not tried yet, each with one action. A taken tip turns into a quiet done state that says what happened, with Undo; the header counts what is done and the footer what waits below; when every tip is taken the panel says so. React `TipsPanel`, Angular `<section dsTipsPanel>`; `tipsShown` in ds-core.

## 2.73.0

### Minor Changes

- 7ed211f: Billing Schedule (Patterns/Billing Schedule): one billing phase in a card. Its start date and length; the products with how often they repeat, their price and when they are billed; an optional discount and a minimum; the first invoice and the phase total update live ("≥" while metered use can add to it). A missing price is flagged on its row with a field to type it in and keeps the totals empty. React `BillingSchedule`, Angular `<section dsBillingSchedule>`; `billingTotals`, `billingDiscount`, `billingMissing` and `formatBillingAmount` in ds-core.
- 7ed211f: Data Table (Patterns/Data Table): a small table that works like a spreadsheet, on the library Table. Click a cell to select it, drag or Shift-click (or Shift+arrows) for a range; double-click, Enter or typing edits in place (Enter saves, Esc cancels); copy and paste between cells as tab-separated text; undo and redo in the header; a column header sorts; tick rows for bulk Copy and Delete; Add row at the bottom. Tag columns wear the palette colours. React `DataTable`, Angular `<section dsDataTable>`; `cellRange`, `moveCell`, `sortRows`, `toTsv`, `parseTsv`, `pasteCells` and the `history*` helpers in ds-core.
- 7ed211f: Project Card (Patterns/Project Card): a project in two lines that quietly unfolds. A ring with one segment per subtask in its status colour and the number still open; the name, a status that opens a picker and the due date (red when late); the people on it. Hovering, or pressing the name, unfolds the subtasks with their owner and filters them by status; pointing at a person lights their subtasks; a done project closes its ring in green with a check. React `ProjectCard`, Angular `<section dsProjectCard>`; `projectRing`, `projectOpen` and `projectCounts` in ds-core.

## 2.72.0

### Minor Changes

- d011c04: Change Summary (Patterns/Change Summary): what moved this week, in plain words. A row per metric with an arrow in a small tile and one sentence: green when the change is good (even when the number goes down, like churn), red when it is bad, grey when it barely moved. A row with reasons opens to why it changed, with one action; too little data says so. React `ChangeSummary`, Angular `<section dsChangeSummary>`.
- d011c04: Experiment Card (Patterns/Experiment Card): an A/B test at a glance. Its name, status and day, the leading variant and its lift; a switch between the metrics; a row per variant with its letter, rate, lift against the base (green up, red down) and a bar in its own colour. When the result is clear the winner is marked and can be shipped; early on it says it is too soon. React `ExperimentCard`, Angular `<section dsExperimentCard>`; `experimentBars` and `experimentLift` in ds-core.
- d011c04: Usage Meter (Patterns/Usage Meter): what a plan has used this period and what is left. The credits used of the limit with a share, a bar split by feature in shades of one colour and a row per feature; a small bar per day with the average (days still to come are stubs); then the other limits (seats, storage, projects), each with its own bar. Near a limit it turns amber, over it red with a mark where the limit ends and a solid Upgrade; an unlimited limit is hatched. React `UsageMeter`, Angular `<section dsUsageMeter>`; `usageShare`, `usageTone`, `usageDays` and `usageAverage` in ds-core.

## 2.71.0

### Minor Changes

- 599ae63: Breakdown Chart (Patterns/Breakdown Chart): a count split two ways at once. Selects choose what to measure, what each bar is and how it is split; the bars stack the segments in category colours and the table under them holds the same numbers. Pointing at or focusing a bar lights its row and shows its parts; with no segment the bars are one colour; with nothing to count the plot says so. React `BreakdownChart`, Angular `<section dsBreakdownChart>`; `breakdownStack` and `breakdownTicks` in ds-core.
- 599ae63: Compact Breakdown (Patterns/Compact Breakdown): one total split into its parts in a small card: the total and its change, a Usage Bar cut into the parts and a row per part with its value and share, the largest named in the footer, and a period switch in the header. Pointing at a part lights it and dims the rest; a fall turns the change red; with nothing to show it says so. React `CompactBreakdown`, Angular `<section dsCompactBreakdown>`; `breakdownShares` and `breakdownLargest` in ds-core.
- 599ae63: KPI Chart (Patterns/KPI Chart): one number that matters, its change against the previous period and how it got there. A line per series in category colours over a light grid with three values, the first, middle and last day under it, and a footer that names what is shown. Pointing at a day, or the arrow keys on the plot, shows every series' value that day; a fall turns the change red; a single series is filled under its line; a period without data says so. React `KpiChart`, Angular `<section dsKpiChart>`; `kpiLine`, `kpiArea`, `kpiTicks`, `kpiDays` and `kpiDayAt` in ds-core.

## 2.70.1

## 2.70.0

### Minor Changes

- 3c85198: Agent Ledger (Patterns/Agent Ledger): everything an agent changed in your systems, newest on top, each change with its before and after, when and where. Undo sits on every row it can take back (not an email sent); undoing a change with knock-on effects first says what else goes back and what can't, and an undone change offers Redo. React `AgentLedger`, Angular `<section dsAgentLedger>`; `ledgerTotals`, `ledgerUndoable`, `ledgerUndo` and `ledgerApplyUndo` in ds-core.
- 3c85198: Agent Recap (Patterns/Agent Recap): what the agents did while you were away. The night is a small activity chart with a peak per event, its dot coloured by how it ended; under it a board of what needs you, what failed and what's done, each acted on right on the card. Pointing at a peak shows that moment; a quiet night says so instead of a board. React `AgentRecap`, Angular `<section dsAgentRecap>`; `recapCurve`, `recapCounts` and `formatRecapSpan` in ds-core.
- 3c85198: Away Summary (Patterns/Away Summary): the "While you were away" card in a chat thread. It says how long you were gone and lists what needs you, what failed and what's done, one short row each with one action; done items fold behind a count. Got it folds the card into a one-line divider in the thread, which opens it again. React `AwaySummary`, Angular `<section dsAwaySummary>`.
- 3c85198: Scheduled Runs (Patterns/Scheduled Runs): agent tasks sorted into a week of usage-limited sessions. Each task shows its agent, what it touches and how much of a session it needs; each session fills up to its limit, and a big task is split across two. Auto places everything; in Manual you pick up a task (or drag it) and see the session fill before you drop it. A session over its limit says so. React `ScheduledRuns`, Angular `<section dsScheduledRuns>`; `sessionUsage`, `scheduleRowHeight`, `scheduleShareHigh` and `autoPlace` in ds-core.

## 2.69.0

### Minor Changes

- 3b01982: Decision Tree (Patterns/Decision Tree): an agent asking a person to decide. Options branch out from the question, each with a follow-up question and its outcomes; the agent's pick is lit violet until the person chooses, then the chosen way is lit blue and the rest fades. A risky outcome asks someone to sign it off, and Other… sends the person's own answer back as a new branch. React `DecisionTree`, Angular `<section dsDecisionTree>`; `measureDecisionLinks` in ds-core.
- 3b01982: Judge Bracket (Patterns/Judge Bracket): a judge model picking the best of several answers in knock-out matches. The winner of each match runs on along a solid elbow and the loser greys out; a match being judged leaves its next slot empty, and a match the judge can't call turns amber and waits for a person to pick. Any match opens below the bracket with both answers, the scores and why; once the final is done, the winner's way turns green and a result offers to use it. React `JudgeBracket`, Angular `<section dsJudgeBracket>`; `bracketSlots`, `bracketLayout`, `bracketLinks` and friends in ds-core.
- 3b01982: Root Cause Tree (Patterns/Root Cause Tree): an agent working out why something failed. Hypotheses hang under the failure through AND / OR gates, each with the files it points at and where its check stands; the way to the ones still in play is lit (blue while checking, red once the cause is found) and ruled-out ones fade. A node opens its evidence and next steps below the tree; when every hypothesis is ruled out, the agent says what it needs. React `RootCauseTree`, Angular `<section dsRootCauseTree>`; `causeLayout`, `causeState` and `causeTotals` in ds-core.

## 2.68.0

### Minor Changes

- 55a9738: Context Map (Patterns/Context Map): what fills an agent's context window, as a map of tiles sized by tokens (instructions, tool definitions, files, chat, tool results) with the free space dashed. The header shows how full the window is; near the limit a note offers Compact now, after a compaction Show before; a tile's tooltip tells what it is and when it came in. React `ContextMap`, Angular `<section dsContextMap>`; `contextLayout`, `squarify` and `contextLevel` in ds-core.
- 55a9738: Cost Waterfall (Patterns/Cost Waterfall): where the money and tokens of an agent run go. Each step's bar starts where the one before it ended, so the run adds up to its total, with tokens in and out, cost and time in columns; agents add up their steps and fold. The heaviest step is marked Top and opens to its prompt and response; a switch shows the run in tokens. React `CostWaterfall`, Angular `<section dsCostWaterfall>`; `costRows`, `costTotals`, `costTop`, `amountAxis` and `formatCount` in ds-core.
- 55a9738: Fallback Chain (Patterns/Fallback Chain): one request finding a model that answers. The request branches out to each model in its fallback order; the branch being tried is lit, a failed branch breaks off red with its reason, the answering model runs on to the response and later ones are not needed. Each model shows its time against the time-out and its cost; the header sums up the outcome, and Retry runs a request no model answered. React `FallbackChain`, Angular `<section dsFallbackChain>`; `fallbackOutcome`, `fallbackMarks` and `curvePath` in ds-core.
- 55a9738: Trace Waterfall (Patterns/Trace Waterfall): where the time and money of an agent run go. Every LLM call, tool call and sub-agent is a bar on a timeline, nested under the agent that made it, with its time and cost; the header adds up duration, cost, tokens, calls and errors. A live run grows into now, the slowest call is marked once it is done, a failed call is red and opens to its error and input, and an agent folds into one row of segments. React `TraceWaterfall`, Angular `<section dsTraceWaterfall>`; `traceTotals`, `traceRows`, `traceSlowest`, `timeAxis` and `formatSeconds` in ds-core.

## 2.67.0

### Minor Changes

- 1784eb6: Agent Graph (Patterns/Agent Graph): agents and the tools they call as a living network, routed like a circuit with rounded corners. Calls run along their links as a short blue stroke and answers come back green; an agent at work has a soft pulse, one that needs you is ringed amber and its link turns amber, a failed call turns its link red. Clicking an agent shows its calls in the last minute and its cost; arrow keys move between agents. React `AgentGraph`, Angular `<section dsAgentGraph>`. ds-core gains the graph logic the multi-agent patterns share: `roundedPath`, `busPaths`, `graphRoutes`, `pulseDash`, `graphKeyTarget` and `measureAnchors`.
- 1784eb6: Agent Tree (Patterns/Agent Tree): who started whom. An orchestrator and its sub-agents as a live tree, each card with its status, model, task, the cost of its whole branch and its time; the header counts agents, who runs, needs you and failed, and the total cost. A branch folds to one line with how many agents it hides and what they cost. A failed sub-agent opens its branch and offers Retry. React `AgentTree`, Angular `<section dsAgentTree>`; `treeTotals`, `treeCost`, `treeBelow`, `treeAncestors` and `measureTreeLinks` in ds-core.
- 1784eb6: Conflict Radar (Patterns/Conflict Radar): agents working on their own branches, and where they get in each other's way. A row per file and a column per agent: a violet mark where the agent changed the file, amber marks joined by a line where agents changed the same lines, green for the way that was kept. The panel shows the first conflict to settle with each agent's way in one sentence; pick one and, once applied, the file is kept. Merge unlocks once every conflict is settled. React `ConflictRadar`, Angular `<section dsConflictRadar>`; `conflictRow`, `conflictTotals` and `openConflictFile` in ds-core.
- 1784eb6: Tool Access Map (Patterns/Tool Access Map): one agent in the middle with every tool it can reach around it. Tools it was given sit on the left with their call count and last call, the one it calls right now pulses and a failed one turns red; tools it may use and tools it has no access to (dashed) sit on the right. Opening a tool lists its calls and replays the last one. Switch agents at the top. React `ToolAccessMap`, Angular `<section dsToolAccessMap>`; `toolAccessSides`, `toolAccessTotals` and `measureToolAccessLinks` in ds-core.

## 2.66.0

### Minor Changes

- 88b7336: Agent Cursors (Patterns/Agent Cursors): agents working in a document like multiplayer teammates. Each has a live pointer with its name in its colour; edits arrive as suggestions in place (struck words in red, new words in green), typed letter by letter, that open a card with why, what it cost, Accept and Reject. An agent resizes an image in place or fixes code, and leaves comments beside the page with answers and Reply. The bar says who is in the document, what waits for you and what it cost, with Accept all, and says when the agents left. React `AgentCursors`, Angular `<section dsAgentCursors>`; `docSuggestions` and `docPending` in ds-core.
- 88b7336: Agent Findings (Patterns/Agent Findings): a swarm of agents checking something at once. One row per agent with what it checks now, its progress and how many critical issues and warnings it found, added up in the header. Below, the findings arrive in a short feed, newest on top, each with its severity, the agent, the place and when; once every agent is done the feed lists all of them, most severe first, or says all checks passed. A finding opens to its detail with Open in editor and Dismiss. React `AgentFindings`, Angular `<section dsAgentFindings>`; `findingTotals`, `findingsOrder`, `findingProgressStep` and `agentDone` in ds-core.
- 88b7336: Collaboration Stream (Patterns/Collaboration Stream): what agents actually say to each other. A quiet chat where every message shows who it is from and who it is for; handoffs and questions for you are tagged, files are chips that open a preview, and Details shows a message's model, tokens, cost, tools and time. A question offers its answers and Reply, which answers it in the composer. Filter by agent at the top; under the composer the stream says who it writes to. React `CollaborationStream`, Angular `<section dsCollaborationStream>`; `streamShows` and `streamTarget` in ds-core.
- 88b7336: Delegate Board (Patterns/Delegate Board): hand work to your agents by dragging it onto them. Unassigned tasks wait on the left; each agent shows its model, rate, queue (the running task first) and when it will be free. While a task is over an agent, the agent previews its new "busy until". With the keyboard, Enter picks a task up, the arrow keys choose an agent, Enter hands it over and Escape puts it back. Auto says new tasks go to whoever is free first; a task no agent can take says why. React `DelegateBoard`, Angular `<section dsDelegateBoard>`; `delegateBusyUntil` and `delegateKeyTarget` in ds-core.
- 88b7336: Fan-out Grid (Patterns/Fan-out Grid): one agent hands a big job to many workers, and every task is a cell on a live grid (waiting, running, retrying, done or failed). The header sums up progress, cost and the time left (or how long it took); the legend counts each status; Retry failed sends the failed ones again, and once all are done Open results. Hovering a cell, or moving to it with the arrow keys (one tab stop for the whole grid), opens its card; Escape closes it. React `FanoutGrid`, Angular `<section dsFanoutGrid>`; `fanoutCounts`, `fanoutKeyTarget` and `fanoutTipPlace` in ds-core.

## 2.65.0

### Minor Changes

- 6f11899: Agent Fleet (Patterns/Agent Fleet): several lead agents side by side, each with its model, status, tools, task, cost and time, and a footer that sums up its sub-agents (what needs you, failed, runs or is all done). Open an agent to see its sub-agents beside it, linked to it, while the others step back; a failed sub-agent offers Resolve, one that needs you Review; Escape closes it. React `AgentFleet`, Angular `<section dsAgentFleet>`; `fleetRollup`, `fleetPaths` and `measureFleetLinks` in ds-core.
- 6f11899: Agent Lanes (Patterns/Agent Lanes): several agents side by side on one time axis. Each lane is an agent with its blocks of work over the last minutes (done, running up to now, needing you, failed), linked by dashed hand-offs; the header counts what runs, needs you and failed. A block that needs you opens its question with Approve and Reject (Escape closes it); a failed block offers Retry. React `AgentLanes`, Angular `<section dsAgentLanes>`; `laneBlockPlace`, `laneHandoffs`, `laneStatus` and `lanesSummary` in ds-core.
- 6f11899: Agent Queue (Patterns/Agent Queue): a job queue that feeds a fixed number of agent workers. The header pauses or resumes it and adds or removes a worker; the stats show what waits, what runs, the throughput and the 95th percentile wait; below, the next jobs, what each worker runs and how far it got, what finished and failed, the latest failure with Retry, and the queue depth over the last 2 minutes, amber while paused. React `AgentQueue`, Angular `<section dsAgentQueue>`; `queueDepthChart` and `bumpPath` in ds-core.

## 2.64.0

### Minor Changes

- d69f5be: Agent Checkpoints (Patterns/Agent Checkpoints): an agent's run as a line of checkpoints, like git for agents. Each has the tool's logo, what it did, the files it changed and when; the way to the current checkpoint is blue. Pointed at or focused, Rewind takes the place of a checkpoint's files and time; after a rewind the new attempt branches out and the checkpoints it left stay, faded. React `AgentCheckpoints`, Angular `<section dsAgentCheckpoints>` (logos through `<ng-template dsAgentCheckpointsIcon>`); the line is `checkpointLines` in ds-core.
- 97ca8df: Agent Handoff (Patterns/Agent Handoff): agents that hand work on to each other, in relay order. Each agent shows its model, cost, whether it works and what it does next; between two agents a column lists what was handed on, latest on top. An opened handoff shows the items that went along; a lost one says why and can be added back. A handoff can be dragged (or moved with Alt+→) only further down the relay, onto the agent that takes it. A narrow layout stacks an agent, its handoffs and the next agent. React `AgentHandoff`, Angular `<section dsAgentHandoff>` with `dsAgentHandoffIcon` templates; ds-core `handoffColumns`, `handoffTargets` and `giveHandoff`.
- 97ca8df: Parallel Attempts (Patterns/Parallel Attempts): an agent tries the same task several ways at once and the best one wins. Every attempt is a row with its model, approach, the step it is on and a live bar; when it finishes it gets a score. Once all have finished they are ranked: the best is marked and picked, a failed one says why, Use this one picks another, with Undo back to the best and Open the change. React `ParallelAttempts`, Angular `<section dsParallelAttempts>`; ds-core `bestAttempt`, `rankAttempts`, `attemptsSettled` and `attemptsFinished`.
- d69f5be: Plan vs Actual (Patterns/Plan vs Actual): a run's steps on a timeline, each step's plan as a dashed bar, what it took in blue and the time over plan in amber, with lines for now, the planned finish and the ETA; the header compares time and cost with the plan and says how far behind or ahead the run is. React `PlanVsActual`, Angular `<section dsPlanVsActual>`; the layout is `planTimeline` in ds-core (with `planAxis`, `formatClock` and `formatGap`).
- 97ca8df: Smart Recommendation (Patterns/Smart Recommendation): a suggestion card with a confidence signal, alternatives to switch to and Accept with Undo. The reason names the option it recommends; the signal is written out in words next to its bars; Alternatives opens a menu of radio items, each with its own signal and the recommended one with a badge; Accept turns into a confirmation with Undo; the heading folds the card. React `SmartRecommendation`, Angular `<section dsSmartRecommendation>`; ds-core `markTerm` and `signalBars`.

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
