# @helloantek/ds-react

## 2.82.0

### Minor Changes

- 055f6c0: Artifact Panel (Patterns/Artifact Panel): a document or a file of code the AI wrote, open beside the chat. v1 v2 v3 step through its versions, the lines that changed from the version before are marked and counted, and Copy and Download take the version in view. While a version is written the panel follows its text, until you scroll up. React `ArtifactPanel` and `ArtifactCard` (the file inside an answer, with Open), Angular `<section dsArtifactPanel>` and `<div dsArtifactCard>`; `artifactLines` and `artifactChanges` in ds-core.
- c1a8f21: Branch Switcher (Patterns/Branch Switcher), with Message Edit: every edit or retry of a message keeps its own answer. ‹ 2 / 3 › steps between the versions, the message and its answer change together, and a new version is shown as it arrives; the answer offers Copy, Retry and thumbs up and down, or a spinner while it is written. Edit turns the message into a field with Cancel (Esc) and Send (Enter), Send stays off until the text changes, and the answer dims meanwhile. React `BranchSwitcher`, Angular `<section dsBranchSwitcher>`; `editChanged` in ds-core.
- 95a87ce: AI Chat Composer: `variant="docked"` (Figma Style=Docked) drops the box and keeps only a line above, for the bottom of a small card. `tokens` also takes ranges with a tone, `suggestions` links a list you show for the field, and `readOnly` keeps the text from being edited. A disabled composer is faded once, its buttons included. The waveform while dictating is redrawn: denser, taller bars that glide to the left and fade out there, and faint dots for silence.
- c1a8f21: Conversation List (Patterns/Conversation List): the chat history beside a conversation. Pinned chats first, then chats by day; the open chat is raised. On hover or focus a row offers Pin, Rename (Enter saves, Esc cancels) and Delete, which offers Undo for 5 seconds before the chat goes; a new chat shows a spinner until it is named; the search filters as you type and marks the match. React `ConversationList`, Angular `<nav dsConversationList>`; `conversationGroups`, `conversationMatches`, `titlePieces` and `undoSecondsLeft` in ds-core. Angular's Remix icons add chat-new, pushpin and unpin.
- 95a87ce: Mention Menu (Patterns/Mention Menu): @ lists people, agents and files, / lists commands, filtered as you type. Arrow keys move, Enter, Tab or a click picks, Escape closes, and Backspace right after a mention removes it whole. Sending passes the text and the mentions in it. React `MentionMenu`, Angular `<section dsMentionMenu>`; `mentionTrigger`, `mentionGroups`, `mentionChips`, `insertMentionItem` and `removeMentionBefore` in ds-core.
- 055f6c0: Pinned Context (Patterns/Pinned Context): key facts kept above the conversation so that every reply takes them into account. A message offers its facts as chips; pressing one pins it, and it flies up. A pin shows how many replies used it and can be edited in place or unpinned, and the answer lists the pins it used. React `PinnedContext`, Angular `<section dsPinnedContext>`; `togglePin` and `editPin` in ds-core.
- c1a8f21: Response Variants (Patterns/Response Variants): two answers to the same message side by side under "Which response is better?". Each shows a spinner while it thinks or writes, and "I prefer this" waits until both are done; picking one keeps it in the chat and folds the other away, Undo brings both back. Narrower than 480 px the answers stack. React `ResponseVariants`, Angular `<section dsResponseVariants>`; `variantsReady` in ds-core.
- 055f6c0: Source Viewer (Patterns/Source Viewer): opens the document behind a citation on the cited passage, scrolls there and marks it. Numbered buttons and arrows jump between the citations, the header says which page is in view, pages without a citation fold into a gap, and a passage that has left the document says so and offers the file. React `SourceViewer`, Angular `<section dsSourceViewer>`; `sourceRows` in ds-core.
- 95a87ce: Voice Input (Patterns/Voice Input): speak a message instead of typing it. The composer shows a live waveform, a timer and the words as they are heard, the newest muted; mute, Cancel (Escape), Stop and Send, then the answer read aloud, and a way out when the microphone is blocked. The recording and recognition are yours. React `VoiceInput`, Angular `<section dsVoiceInput>`.
- 95a87ce: Welcome Screen (Patterns/Welcome Screen): the empty chat. A greeting by time of day and name, the composer, and starter cards; picking one types its prompt into the composer, typing yourself stops it, Enter completes it. `paused` says why nothing can be sent and turns everything off. React `WelcomeScreen`, Angular `<section dsWelcomeScreen>`; `dayPart` and `typeNext` in ds-core.

### Patch Changes

- c1a8f21: Browser Frame: the agent pointer is measured again once web fonts have loaded, so it no longer stays where the fallback font put its target.
- Updated dependencies [055f6c0]
- Updated dependencies [c1a8f21]
- Updated dependencies [95a87ce]
- Updated dependencies [c1a8f21]
- Updated dependencies [95a87ce]
- Updated dependencies [055f6c0]
- Updated dependencies [c1a8f21]
- Updated dependencies [055f6c0]
- Updated dependencies [95a87ce]
- Updated dependencies [95a87ce]
  - @helloantek/ds-core@2.82.0

## 2.81.0

### Minor Changes

- 7a08749: Agent Dock (Patterns/Agent Dock): background agents in a corner. Folded, a pill with a ring of eighths per agent that needs you or runs and a count ("3 running · 1 needs you"); open, a card with a row per agent, what needs you first: its step, Approve and Deny for its question, Open once done, Retry once failed, Clear done and Collapse (Escape folds it, focus goes back to the pill). The Live Pill shows one agent's run in an app header: the pill opens a card with the steps, a progress bar, Stop, Hide and Open run, and once the run ends it shows the result with Undo. React `AgentDock` and `LivePill`, Angular `<div dsAgentDock>` and `<div dsLivePill>`; `agentDockOrder`, `agentDockSummary`, `agentDockRings`, `progressRing` and `livePillProgress` in ds-core.
- 658355c: AI Column (Patterns/AI Column): a table column the AI fills row by row from one prompt. Run fills the cells from the top (queued, placeholder bars, the answer with its source on hover), a failed cell says why with Retry, the head counts how far it got with a line under the AI column, Stop clears the queue, and the head shows the prompt on hover or focus. React `AIColumn`, Angular `<section dsAIColumn>`; `aiColumnProgress`, `aiColumnRunning`, `aiColumnStart`, `aiColumnAdvance`, `aiColumnStop` and `aiColumnRetry` in ds-core.
- 477ab52: Browser Frame (Patterns/Browser Frame): a page an agent drives. Live, a pulsing blue ring and a Live badge, the page takes no input and the Assist pointer sits on what the agent works on (a selector in the page, measured); loading shows a progress bar and skeleton; Take over pauses it and hands you the page (tabs, Back, Forward, Reload, a You badge, an amber You’re in control bar with Hand back); failed says the page didn’t load, with Retry. React `BrowserFrame`, Angular `<section dsBrowserFrame>`; `browserFrameBadge`, `browserFrameInert` and `pointerAt` in ds-core. Angular's Remix icons add the arrow-left family.
- 7a08749: Bulk Generation (Patterns/Bulk Generation): AI writes one field for many rows. Set up picks the rows, the field it writes into (a field AI can't write is disabled) and an instruction whose {Column} marks show in violet, with Insert a column at the caret and a preview on a few rows; while it runs, counts, cost and a map with a tile per row, Pause (the rows that write finish, no new ones start), Resume, Cancel and Retry; review keeps every done row until it is dropped (Keep all goes mixed) before Apply; applied counts what was saved, says what kept its old text and offers Undo. React `BulkGeneration`, Angular `<section dsBulkGeneration>`; `instructionSegments`, `insertColumn`, `bulkProgress`, `bulkReview` and `bulkAppliedNote` in ds-core. Select options take a `selectedLabel` for the trigger ("Description · replaces the current text"), in React and Angular; Angular's Remix icons add quill-pen-ai.
- 658355c: Extracted Fields (Patterns/Extracted Fields): a form filled from a document as it is read. Values stream in with how sure each reading is (amber under 90%), a value read two ways asks for a pick, P (or hover) shows the line of the document it came from, Enter edits a value, and the main button waits until everything is read and checked. React `ExtractedFields`, Angular `<section dsExtractedFields>`; `extractionProgress`, `extractedFieldState`, `formatConfidence`, `isUnsure` and `placeholderWidth` in ds-core.
- 658355c: NL Filter (Patterns/NL Filter): a sentence becomes filter chips. Enter reads it (a spinner, chip placeholders), the conditions drop in as Filter Chips, the words each came from are underlined, the count rolls from all rows to the matching ones, and what could not be read gets an amber note with a suggestion and Add. A chip opens to change its field, operator or value; Clear empties it. React `NLFilter` and `NLFilterList`, Angular `<section dsNLFilter>` and `<ds-nl-filter-list>`; `sentenceSegments` and `findPhrase` in ds-core. Angular's Input takes `aria-labelledby` and has `focus()`.
- 477ab52: Research Progress (Patterns/Research Progress): an assistant looking things up. Web search lists its queries as they are sent, reads the pages one at a time with a meter, and folds to one line above the answer; the header opens and folds it. Deep research shows its phases on a Stepper bar, its plan step by step, the sources it found and how long it has run, Stop and Resume (it keeps its place), and once done the report's sections with the sources each cites and Open report. React `WebSearch` and `DeepResearch`, Angular `<section dsWebSearch>` and `<section dsDeepResearch>`; `researchPagesProgress`, `researchStepStates`, `formatElapsed` and `sourceLetter` in ds-core. Angular's Remix icons add the article and external-link families.

### Patch Changes

- Updated dependencies [7a08749]
- Updated dependencies [658355c]
- Updated dependencies [477ab52]
- Updated dependencies [7a08749]
- Updated dependencies [658355c]
- Updated dependencies [658355c]
- Updated dependencies [477ab52]
  - @helloantek/ds-core@2.81.0

## 2.80.0

### Minor Changes

- 30185a6: Agent Builder (Patterns/Agent Builder): make an agent and try it in a chat beside the form. Name, avatar, instructions with a count that turns red past the limit, tools with switches and files that upload; the test chat shows each step spin and check off, then the answer. React `AgentBuilder`, Angular `<section dsAgentBuilder>`; `textCount` in ds-core.
- 30185a6: Agent Card (Patterns/Agent Card): who an agent is before you give it work. Its role, a live state (ready, working with its tasks, paused by someone, offline), the apps it can use, three numbers from the last 30 days and what it asks a person first; Assign task waits while it is paused or offline. `size="sm"` is the hover card of an @mention. React `AgentCard`, Angular `<section dsAgentCard>`; `agentTakesWork` in ds-core.
- 30185a6: Agent Gallery (Patterns/Agent Gallery): ready-made agents to add to a workspace. Categories filter the cards; a card opens a sheet with the agent's steps, the tools it uses and what each may do, and a sample run that plays step by step; Add to workspace, then Added. React `AgentGallery`, Angular `<section dsAgentGallery>`; `galleryShows` and `runStepStates` in ds-core.
- ab744d9: Automation Card (Patterns/Automation Card): one When / Then automation with a switch to pause it, how often it ran and its steps on a rail. While it runs, the steps check off, the current one pulses and the links to it turn blue; a broken step turns red, says why and offers Reconnect. React `AutomationCard`, Angular `<section dsAutomationCard>`; `automationStepStates` and `automationLinkState` in ds-core.
- ab744d9: MCP Servers (Patterns/MCP Servers): the servers an agent can reach and what it may do with them. Connected servers with a tool count and a switch open to their tools, each with a checkbox; Needs sign-in and Couldn’t connect offer Sign in and Retry; Add server connects and says why it could not under the field. React `McpServers`, Angular `<section dsMcpServers>`.
- ab744d9: Tool Catalog (Patterns/Tool Catalog): which tools an agent may use before it goes live. A search, tools in groups that fold, a switch per tool, Read only, Writes or a Read / Read and write choice, what a tool risks, and a footer that counts the tools that can change data, with Discard and Save. React `ToolCatalog`, Angular `<section dsToolCatalog>`; `toolChangesData`, `sameToolSettings` and `toolMatches` in ds-core.
- 43015e9: Workflow Canvas (Patterns/Workflow Canvas): an automation drawn as steps linked left to right, a condition branching into Yes and No. While it runs the current step pulses and the link to it turns blue; done steps turn green, a broken one red, a branch the run skipped fades with dashed links. Steps drag (by touch after a short hold, so a swipe scrolls), Tidy up puts them back in columns, a click selects a step and the footer tells what it did; Plan B switch, Run and Retry. React `WorkflowCanvas`, Angular `<section dsWorkflowCanvas>`; `workflowLayout`, `workflowRoute`, `workflowPath`, `workflowLabelAt`, `workflowLinkState`, `workflowDrag`, `attachWorkflowDrag` and `sameLayout` in ds-core.

### Patch Changes

- bbb5f0a: Billing Schedule totals: the first invoice and the phase total round a discount the same way, so a single payment shows one amount ($8.95, not $8.96 and $8.95), and a discount on a metered product no longer lowers the fixed fees.
- d602ac6: Data Table: a date cell opened and closed without a change keeps its day, and a typed or pasted date is read the way `formatDate` writes dates, so "12.03.2026" from a day-first format no longer turns into 3 December. ds-core adds `parseDateCell`.
- 1499401: DatePicker: a typed date on the first or last allowed day counts when `min` or `max` carries a time of day. Slider: steps count from `min` with its decimals (min 0.5, step 1 goes 0.5, 1.5, 2.5). InputOTP: a RegExp `pattern` with the g or y flag no longer skips every other character.
- ca003d7: React 18: refs reach the components' elements again (the adapter declares React 18 and 19, but passed `ref` only as a React 19 prop), and DropdownMenu, ContextMenu and Popover give the focus back to a Button trigger. Components are wrapped in `forwardRef` through an internal `withRef`; their props are unchanged.
- 6a79c87: Select and Combobox in a native form: an empty required Select now stops the submit (and the Select takes the focus), a required Combobox with typed text that matches no option stops it too ("Choose an option from the list."), and a Select without a `name` goes back to its first value when its form is reset.
- Updated dependencies [30185a6]
- Updated dependencies [30185a6]
- Updated dependencies [30185a6]
- Updated dependencies [ab744d9]
- Updated dependencies [bbb5f0a]
- Updated dependencies [d602ac6]
- Updated dependencies [1499401]
- Updated dependencies [ab744d9]
- Updated dependencies [43015e9]
  - @helloantek/ds-core@2.80.0

## 2.79.0

### Minor Changes

- 4f83823: Cost Estimate (Patterns/Cost Estimate): what a run will cost before it starts. Picking a model counts the tokens, the cost and the time to its figures, and Run names its price; a run above the credits left waits and offers Top up. React `CostEstimate`, Angular `<section dsCostEstimate>`; `estimateCredits`, `countTo`, `formatTokenAmount` and `formatRoughTime` in ds-core.
- ef07745: Eval Compare (Patterns/Eval Compare): two runs of the same eval side by side. Each case is fixed, regressed or unchanged; All, Changed and Failing filter them with their counts, and a row opens both outputs. React `EvalCompare`, Angular `<section dsEvalCompare>`; `evalVerdict`, `evalCompareShows` and `evalCompareCounts` in ds-core.
- 4f83823: Eval Scorecard (Patterns/Eval Scorecard): the result of one eval run, judged against a pass mark overall and per metric. It runs with progress and scores so far, passes or regresses, and a failing metric opens its cases. React `EvalScorecard`, Angular `<section dsEvalScorecard>`; `evalPasses`, `evalMetricPasses`, `evalChange` and `formatEvalDelta` in ds-core.
- ef07745: Prompt Playground (Patterns/Prompt Playground): one try of a prompt before it is saved. Every {variable} is a field and a chip in the template; Run waits while one is empty, then the answer streams in with its tokens, time and cost. React `PromptPlayground`, Angular `<section dsPromptPlayground>`; `promptLines`, `promptMissing`, `tokensPerSecond` and `formatRunCost` in ds-core.
- ef07745: Prompt Versions (Patterns/Prompt Versions): every saved version of one prompt with its eval score. Ticking two compares them word by word; Restore makes an older one live again, with Undo. React `PromptVersions`, Angular `<section dsPromptVersions>`; `promptDiff`, `promptPicks`, `promptScoreChange` and `promptScoreBars` in ds-core.
- 3948c68: Retry Timeline (Patterns/Retry Timeline): a failing step and its tries, each wait twice as long as the last. A countdown leads to the next try, Hold stops it, Retry now skips it, and each try shows its error. After the last one come Use fallback and Retry. React `RetryTimeline`, Angular `<section dsRetryTimeline>`; `retryDelay`, `retryState` and `retryPositions` in ds-core.
- 3948c68: Run Logs (Patterns/Run Logs): the console of a run. New lines follow the newest one until you scroll up or press Pause; Jump to latest follows again. Level filters show their counts, a search marks the phrase in each line (Esc clears), an error opens to its details, a line copies itself on click or Enter, and Copy takes every line shown. React `RunLogs`, Angular `<section dsRunLogs>`; `filterLogs`, `logCounts`, `logMatches` and more in ds-core.
- 3948c68: Session Replay (Patterns/Session Replay): a finished run played back step by step. The timeline is a slider with a block per step (LLM calls violet, tools cyan, failures red) to drag or move with the arrow keys; Play runs through the steps at 1× or 2×, and the list and the output follow. A failed step can open in the logs. React `SessionReplay`, Angular `<section dsSessionReplay>`; `replayWindow`, `replayStepAt`, `replayWait` and more in ds-core.
- 4f83823: Token Budget (Patterns/Token Budget): a month's tokens, shared out among agents. The month's bar shows where today's pace ends, a block per agent or team turns amber past the alert and red over its share, and the Alert at slider moves the mark on every bar. React `TokenBudget`, Angular `<section dsTokenBudget>`; `tokenBudgetState`, `tokenBudgetPace`, `tokenBudgetOrder`, `tokenBudgetTeams` and `tokenBudgetPast` in ds-core.

### Patch Changes

- ec1602b: Fixes from the review of stages 8 to 10:

  - Retry Timeline: the countdown stops at 0 and asks for the try once, instead of counting below zero and calling `onRetry` / `(retry)` every second until the try arrives.
  - Agent Terminal: with more than one command waiting, Enter and Esc answer the command whose well has focus (React answered the first one), and focus moves to the next waiting command after a decision.
  - Cost Estimate: figures no longer stop halfway through their count when the same numbers arrive again (Angular), or when an effect runs twice in Strict Mode (React).
  - Session Replay: a parent that passes new but equal `steps` no longer restarts the current step's wait, so playback keeps going.
  - Command (Angular): Enter right after typing runs the first match of the new search, not the item selected before.

- Updated dependencies [4f83823]
- Updated dependencies [ef07745]
- Updated dependencies [4f83823]
- Updated dependencies [ef07745]
- Updated dependencies [ef07745]
- Updated dependencies [3948c68]
- Updated dependencies [3948c68]
- Updated dependencies [3948c68]
- Updated dependencies [4f83823]
  - @helloantek/ds-core@2.79.0

## 2.78.0

### Minor Changes

- 0e0f870: Agent Terminal (Patterns/Agent Terminal): the shell an agent works in, where every command waits behind Run or Deny. Finished commands show their status, time and output; the waiting one stands in a well with the agent's reason, Run (Enter), Deny (Esc) and a box to stop asking for that exact command. A running command has Stop, a denied one is struck through, a failed one shows its exit code and the error, and the agent's reply follows. React `AgentTerminal`, Angular `<section dsAgentTerminal>`; `agentTerminalState` in ds-core.
- c56f740: Change Preview (Patterns/Change Preview): a dry run of what an agent's action would change, record by record, each field before and after. A checkbox leaves a record out and the count follows; Apply names how many changes it makes and folds the card to a line with Undo. React `ChangePreview`, Angular `<section dsChangePreview>`; `changePreviewCount` and `leaveChangeRecord` in ds-core.
- 0e0f870: Changeset Review (Patterns/Changeset Review): every file an agent changed, with a decision per hunk. Each file shows how many of its hunks are decided; an open file lists its hunks as a diff with Accept and Reject, a decided hunk keeps its verdict with Undo, and a rejected one takes a reason for the agent. Apply takes only the accepted hunks and folds the card to a line with the commit. React `ChangesetReview`, Angular `<section dsChangesetReview>`; `changesetCount`, `changesetFileCount`, `decideHunk` and `rejectUndecidedHunks` in ds-core.
- b4400cd: Guardrail Hits (Patterns/Guardrail Hits): the log of what an AI feature's safety filters caught, filtered by what was done (blocked or redacted). A hit opens to the words that set it off next to what the model was shown, and can be marked "Not a hit" with Undo; with no hits the card says how many messages were checked. React `GuardrailHits` and `GuardrailMatch`, Angular `<section dsGuardrailHits>`; `guardrailHitsShown`, `guardrailCounts` and `markGuardrailHit` in ds-core.
- c56f740: Injection Warning (Patterns/Injection Warning): something the agent read – a web page, an email, a file – holds instructions aimed at it. The card names the source, shows the excerpt with the instruction tinted, says whether it was hidden and what it asks for; Skip and Read it fold it to one line with Undo, and an admin rule's block shows Details. React `InjectionWarning`, Angular `<section dsInjectionWarning>`; `injectionWarningNext` in ds-core.
- b4400cd: Policy Block (Patterns/Policy Block): a rule stopped what the agent was about to do. The card quotes the rule and who set it, and offers a way on: ask for an exception (who has it, since when, Cancel request), go on once approved for this run, or take the agent's other way after a decline. React `PolicyBlock`, Angular `<section dsPolicyBlock>`; `policyBlockNext` in ds-core.
- b4400cd: Preflight Checks (Patterns/Preflight Checks): the checks before a run that is hard to undo, each with its status and what it found. Run waits for them, a warning lets it run anyway with the reason in view, a failure holds it back with the details open and Check again. React `PreflightChecks`, Angular `<section dsPreflightChecks>`; `preflightSummary` in ds-core.
- daa1c52: Tabs `variant="primary"` (Figma Variant=Primary): Default's track with the selected tab filled with `colors/primary`, its label and count in primary-foreground, for a choice that has to stand out (Trust Levels). React `<Tabs variant="primary">`, Angular `<div dsTabs variant="primary">`; class `ds-tabs-list--primary`.
- daa1c52: Trust Levels (Patterns/Trust Levels): how far one agent may go, set per action. Each action asks first, runs on its own unless risky, or just runs, on a Primary Tabs List working as a radio group; an action can show what makes it risky, a locked one always asks, a risky one newly set to Just do it warns, and changes wait for Save. React `TrustLevels`, Angular `<section dsTrustLevels>`; `trustLevelChanges`, `trustLevelWarns`, `trustLevelEnabled` and `trustLevelKeyTarget` in ds-core. Tabs styles also take `aria-checked` for a list used as a radio group.

### Patch Changes

- Updated dependencies [0e0f870]
- Updated dependencies [c56f740]
- Updated dependencies [0e0f870]
- Updated dependencies [b4400cd]
- Updated dependencies [c56f740]
- Updated dependencies [b4400cd]
- Updated dependencies [b4400cd]
- Updated dependencies [daa1c52]
  - @helloantek/ds-core@2.78.0

## 2.77.0

### Minor Changes

- 3d41d74: Comment Thread (Patterns/Comment Thread): one comment with its replies, pinned to a selection. An assistant answers in the thread and says what it did; its result folds open to the changes, with Undo edit; typing @ in the reply suggests who to ask (arrows, Enter or Tab, Escape); the thread can be resolved. React `CommentThread`, Angular `<section dsCommentThread>`; `mentionQuery`, `mentionOptions`, `mentionMatches`, `mentionMove` and `insertMention` in ds-core.
- 3d41d74: Comments Panel (Patterns/Comments Panel): a sidebar of comments next to a document, with tabs for all, questions and edits (the count says how many edits wait). An /edit comment can be run by the assistant, shows that it is running and then what it changed, with Undo; resolved comments fade back, and a composer sits at the bottom. React `CommentsPanel`, Angular `<section dsCommentsPanel>`; `commentsInTab`, `editsWaiting` and `parseEditCommand` in ds-core.
- 3d41d74: Notification Stack (Patterns/Notification Stack): notices for one person piled up in a corner, the newest in front with a counter ("1 of 3") and up to two cards peeking out below. Pointed at or focused, the stack fans out to show them all; each notice can be dismissed (focus moves to the next) or acted on. React `NotificationStack`, Angular `<section dsNotificationStack>`; `noticePosition` and `noticesBehind` in ds-core.
- 3d41d74: Profile Menu (Patterns/Profile Menu): the signed-in person's menu in the top bar, on Dropdown Menu. The trigger shows their Avatar and name; the menu has the account, the app's own items, Log out and, until it is done or dismissed, how far the profile setup got. React `ProfileMenu`, Angular `<ds-profile-menu>`; `setupProgress` in ds-core.
- 3d41d74: Reaction Bar (Patterns/Reaction Bar): the reactions under a post or message, each a small Toggle with its icon and a shortened count (1200 → 1.2k), pressed when you gave it, with Share at the end and a borderless compact variant. React `ReactionBar`, Angular `<div dsReactionBar>` with `dsReactionIcon` templates; `toggleReaction` in ds-core.

### Patch Changes

- Updated dependencies [3d41d74]
- Updated dependencies [3d41d74]
- Updated dependencies [3d41d74]
- Updated dependencies [3d41d74]
- Updated dependencies [3d41d74]
  - @helloantek/ds-core@2.77.0

## 2.76.0

### Patch Changes

- @helloantek/ds-core@2.76.0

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

### Patch Changes

- Updated dependencies [db0f26f]
- Updated dependencies [c024101]
- Updated dependencies [c024101]
  - @helloantek/ds-core@2.75.0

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

### Patch Changes

- Updated dependencies [96f1b9d]
- Updated dependencies [c50628b]
- Updated dependencies [96f1b9d]
- Updated dependencies [c27e1d9]
- Updated dependencies [c27e1d9]
- Updated dependencies [c50628b]
- Updated dependencies [96f1b9d]
- Updated dependencies [c27e1d9]
  - @helloantek/ds-core@2.74.0

## 2.73.0

### Minor Changes

- 7ed211f: Billing Schedule (Patterns/Billing Schedule): one billing phase in a card. Its start date and length; the products with how often they repeat, their price and when they are billed; an optional discount and a minimum; the first invoice and the phase total update live ("≥" while metered use can add to it). A missing price is flagged on its row with a field to type it in and keeps the totals empty. React `BillingSchedule`, Angular `<section dsBillingSchedule>`; `billingTotals`, `billingDiscount`, `billingMissing` and `formatBillingAmount` in ds-core.
- 7ed211f: Data Table (Patterns/Data Table): a small table that works like a spreadsheet, on the library Table. Click a cell to select it, drag or Shift-click (or Shift+arrows) for a range; double-click, Enter or typing edits in place (Enter saves, Esc cancels); copy and paste between cells as tab-separated text; undo and redo in the header; a column header sorts; tick rows for bulk Copy and Delete; Add row at the bottom. Tag columns wear the palette colours. React `DataTable`, Angular `<section dsDataTable>`; `cellRange`, `moveCell`, `sortRows`, `toTsv`, `parseTsv`, `pasteCells` and the `history*` helpers in ds-core.
- 7ed211f: Project Card (Patterns/Project Card): a project in two lines that quietly unfolds. A ring with one segment per subtask in its status colour and the number still open; the name, a status that opens a picker and the due date (red when late); the people on it. Hovering, or pressing the name, unfolds the subtasks with their owner and filters them by status; pointing at a person lights their subtasks; a done project closes its ring in green with a check. React `ProjectCard`, Angular `<section dsProjectCard>`; `projectRing`, `projectOpen` and `projectCounts` in ds-core.

### Patch Changes

- 2233297: Select (and Combobox) menu: at least as wide as the field and wider when an option label needs it, up to `--select-menu-max-width` (320 px), so a short field no longer cuts names and emails or scrolls sideways (Email Draft's recipients). Option descriptions wrap at the width the labels give and never widen the menu. The menu starts at the field's start edge, so it lines up in right-to-left text too. Popups are placed again when their width changes while open, so a Combobox list that narrows or widens as it filters stays under its field and inside the window.
- Updated dependencies [7ed211f]
- Updated dependencies [7ed211f]
- Updated dependencies [7ed211f]
  - @helloantek/ds-core@2.73.0

## 2.72.0

### Minor Changes

- d011c04: Change Summary (Patterns/Change Summary): what moved this week, in plain words. A row per metric with an arrow in a small tile and one sentence: green when the change is good (even when the number goes down, like churn), red when it is bad, grey when it barely moved. A row with reasons opens to why it changed, with one action; too little data says so. React `ChangeSummary`, Angular `<section dsChangeSummary>`.
- d011c04: Experiment Card (Patterns/Experiment Card): an A/B test at a glance. Its name, status and day, the leading variant and its lift; a switch between the metrics; a row per variant with its letter, rate, lift against the base (green up, red down) and a bar in its own colour. When the result is clear the winner is marked and can be shipped; early on it says it is too soon. React `ExperimentCard`, Angular `<section dsExperimentCard>`; `experimentBars` and `experimentLift` in ds-core.
- d011c04: Usage Meter (Patterns/Usage Meter): what a plan has used this period and what is left. The credits used of the limit with a share, a bar split by feature in shades of one colour and a row per feature; a small bar per day with the average (days still to come are stubs); then the other limits (seats, storage, projects), each with its own bar. Near a limit it turns amber, over it red with a mark where the limit ends and a solid Upgrade; an unlimited limit is hatched. React `UsageMeter`, Angular `<section dsUsageMeter>`; `usageShare`, `usageTone`, `usageDays` and `usageAverage` in ds-core.

### Patch Changes

- Updated dependencies [d011c04]
- Updated dependencies [d011c04]
- Updated dependencies [d011c04]
  - @helloantek/ds-core@2.72.0

## 2.71.0

### Minor Changes

- 599ae63: Breakdown Chart (Patterns/Breakdown Chart): a count split two ways at once. Selects choose what to measure, what each bar is and how it is split; the bars stack the segments in category colours and the table under them holds the same numbers. Pointing at or focusing a bar lights its row and shows its parts; with no segment the bars are one colour; with nothing to count the plot says so. React `BreakdownChart`, Angular `<section dsBreakdownChart>`; `breakdownStack` and `breakdownTicks` in ds-core.
- 599ae63: Compact Breakdown (Patterns/Compact Breakdown): one total split into its parts in a small card: the total and its change, a Usage Bar cut into the parts and a row per part with its value and share, the largest named in the footer, and a period switch in the header. Pointing at a part lights it and dims the rest; a fall turns the change red; with nothing to show it says so. React `CompactBreakdown`, Angular `<section dsCompactBreakdown>`; `breakdownShares` and `breakdownLargest` in ds-core.
- 599ae63: KPI Chart (Patterns/KPI Chart): one number that matters, its change against the previous period and how it got there. A line per series in category colours over a light grid with three values, the first, middle and last day under it, and a footer that names what is shown. Pointing at a day, or the arrow keys on the plot, shows every series' value that day; a fall turns the change red; a single series is filled under its line; a period without data says so. React `KpiChart`, Angular `<section dsKpiChart>`; `kpiLine`, `kpiArea`, `kpiTicks`, `kpiDays` and `kpiDayAt` in ds-core.

### Patch Changes

- Updated dependencies [599ae63]
- Updated dependencies [599ae63]
- Updated dependencies [599ae63]
  - @helloantek/ds-core@2.71.0

## 2.70.1

### Patch Changes

- @helloantek/ds-core@2.70.1

## 2.70.0

### Minor Changes

- 3c85198: Agent Ledger (Patterns/Agent Ledger): everything an agent changed in your systems, newest on top, each change with its before and after, when and where. Undo sits on every row it can take back (not an email sent); undoing a change with knock-on effects first says what else goes back and what can't, and an undone change offers Redo. React `AgentLedger`, Angular `<section dsAgentLedger>`; `ledgerTotals`, `ledgerUndoable`, `ledgerUndo` and `ledgerApplyUndo` in ds-core.
- 3c85198: Agent Recap (Patterns/Agent Recap): what the agents did while you were away. The night is a small activity chart with a peak per event, its dot coloured by how it ended; under it a board of what needs you, what failed and what's done, each acted on right on the card. Pointing at a peak shows that moment; a quiet night says so instead of a board. React `AgentRecap`, Angular `<section dsAgentRecap>`; `recapCurve`, `recapCounts` and `formatRecapSpan` in ds-core.
- 3c85198: Away Summary (Patterns/Away Summary): the "While you were away" card in a chat thread. It says how long you were gone and lists what needs you, what failed and what's done, one short row each with one action; done items fold behind a count. Got it folds the card into a one-line divider in the thread, which opens it again. React `AwaySummary`, Angular `<section dsAwaySummary>`.
- 3c85198: Scheduled Runs (Patterns/Scheduled Runs): agent tasks sorted into a week of usage-limited sessions. Each task shows its agent, what it touches and how much of a session it needs; each session fills up to its limit, and a big task is split across two. Auto places everything; in Manual you pick up a task (or drag it) and see the session fill before you drop it. A session over its limit says so. React `ScheduledRuns`, Angular `<section dsScheduledRuns>`; `sessionUsage`, `scheduleRowHeight`, `scheduleShareHigh` and `autoPlace` in ds-core.

### Patch Changes

- Updated dependencies [3c85198]
- Updated dependencies [3c85198]
- Updated dependencies [3c85198]
- Updated dependencies [3c85198]
  - @helloantek/ds-core@2.70.0

## 2.69.0

### Minor Changes

- 3b01982: Decision Tree (Patterns/Decision Tree): an agent asking a person to decide. Options branch out from the question, each with a follow-up question and its outcomes; the agent's pick is lit violet until the person chooses, then the chosen way is lit blue and the rest fades. A risky outcome asks someone to sign it off, and Other… sends the person's own answer back as a new branch. React `DecisionTree`, Angular `<section dsDecisionTree>`; `measureDecisionLinks` in ds-core.
- 3b01982: Judge Bracket (Patterns/Judge Bracket): a judge model picking the best of several answers in knock-out matches. The winner of each match runs on along a solid elbow and the loser greys out; a match being judged leaves its next slot empty, and a match the judge can't call turns amber and waits for a person to pick. Any match opens below the bracket with both answers, the scores and why; once the final is done, the winner's way turns green and a result offers to use it. React `JudgeBracket`, Angular `<section dsJudgeBracket>`; `bracketSlots`, `bracketLayout`, `bracketLinks` and friends in ds-core.
- 3b01982: Root Cause Tree (Patterns/Root Cause Tree): an agent working out why something failed. Hypotheses hang under the failure through AND / OR gates, each with the files it points at and where its check stands; the way to the ones still in play is lit (blue while checking, red once the cause is found) and ruled-out ones fade. A node opens its evidence and next steps below the tree; when every hypothesis is ruled out, the agent says what it needs. React `RootCauseTree`, Angular `<section dsRootCauseTree>`; `causeLayout`, `causeState` and `causeTotals` in ds-core.

### Patch Changes

- Updated dependencies [3b01982]
- Updated dependencies [3b01982]
- Updated dependencies [3b01982]
  - @helloantek/ds-core@2.69.0

## 2.68.0

### Minor Changes

- 55a9738: Context Map (Patterns/Context Map): what fills an agent's context window, as a map of tiles sized by tokens (instructions, tool definitions, files, chat, tool results) with the free space dashed. The header shows how full the window is; near the limit a note offers Compact now, after a compaction Show before; a tile's tooltip tells what it is and when it came in. React `ContextMap`, Angular `<section dsContextMap>`; `contextLayout`, `squarify` and `contextLevel` in ds-core.
- 55a9738: Cost Waterfall (Patterns/Cost Waterfall): where the money and tokens of an agent run go. Each step's bar starts where the one before it ended, so the run adds up to its total, with tokens in and out, cost and time in columns; agents add up their steps and fold. The heaviest step is marked Top and opens to its prompt and response; a switch shows the run in tokens. React `CostWaterfall`, Angular `<section dsCostWaterfall>`; `costRows`, `costTotals`, `costTop`, `amountAxis` and `formatCount` in ds-core.
- 55a9738: Fallback Chain (Patterns/Fallback Chain): one request finding a model that answers. The request branches out to each model in its fallback order; the branch being tried is lit, a failed branch breaks off red with its reason, the answering model runs on to the response and later ones are not needed. Each model shows its time against the time-out and its cost; the header sums up the outcome, and Retry runs a request no model answered. React `FallbackChain`, Angular `<section dsFallbackChain>`; `fallbackOutcome`, `fallbackMarks` and `curvePath` in ds-core.
- 55a9738: Trace Waterfall (Patterns/Trace Waterfall): where the time and money of an agent run go. Every LLM call, tool call and sub-agent is a bar on a timeline, nested under the agent that made it, with its time and cost; the header adds up duration, cost, tokens, calls and errors. A live run grows into now, the slowest call is marked once it is done, a failed call is red and opens to its error and input, and an agent folds into one row of segments. React `TraceWaterfall`, Angular `<section dsTraceWaterfall>`; `traceTotals`, `traceRows`, `traceSlowest`, `timeAxis` and `formatSeconds` in ds-core.

### Patch Changes

- Updated dependencies [55a9738]
- Updated dependencies [55a9738]
- Updated dependencies [55a9738]
- Updated dependencies [55a9738]
  - @helloantek/ds-core@2.68.0

## 2.67.0

### Minor Changes

- 1784eb6: Agent Graph (Patterns/Agent Graph): agents and the tools they call as a living network, routed like a circuit with rounded corners. Calls run along their links as a short blue stroke and answers come back green; an agent at work has a soft pulse, one that needs you is ringed amber and its link turns amber, a failed call turns its link red. Clicking an agent shows its calls in the last minute and its cost; arrow keys move between agents. React `AgentGraph`, Angular `<section dsAgentGraph>`. ds-core gains the graph logic the multi-agent patterns share: `roundedPath`, `busPaths`, `graphRoutes`, `pulseDash`, `graphKeyTarget` and `measureAnchors`.
- 1784eb6: Agent Tree (Patterns/Agent Tree): who started whom. An orchestrator and its sub-agents as a live tree, each card with its status, model, task, the cost of its whole branch and its time; the header counts agents, who runs, needs you and failed, and the total cost. A branch folds to one line with how many agents it hides and what they cost. A failed sub-agent opens its branch and offers Retry. React `AgentTree`, Angular `<section dsAgentTree>`; `treeTotals`, `treeCost`, `treeBelow`, `treeAncestors` and `measureTreeLinks` in ds-core.
- 1784eb6: Conflict Radar (Patterns/Conflict Radar): agents working on their own branches, and where they get in each other's way. A row per file and a column per agent: a violet mark where the agent changed the file, amber marks joined by a line where agents changed the same lines, green for the way that was kept. The panel shows the first conflict to settle with each agent's way in one sentence; pick one and, once applied, the file is kept. Merge unlocks once every conflict is settled. React `ConflictRadar`, Angular `<section dsConflictRadar>`; `conflictRow`, `conflictTotals` and `openConflictFile` in ds-core.
- 1784eb6: Tool Access Map (Patterns/Tool Access Map): one agent in the middle with every tool it can reach around it. Tools it was given sit on the left with their call count and last call, the one it calls right now pulses and a failed one turns red; tools it may use and tools it has no access to (dashed) sit on the right. Opening a tool lists its calls and replays the last one. Switch agents at the top. React `ToolAccessMap`, Angular `<section dsToolAccessMap>`; `toolAccessSides`, `toolAccessTotals` and `measureToolAccessLinks` in ds-core.

### Patch Changes

- Updated dependencies [1784eb6]
- Updated dependencies [1784eb6]
- Updated dependencies [1784eb6]
- Updated dependencies [1784eb6]
  - @helloantek/ds-core@2.67.0

## 2.66.0

### Minor Changes

- 88b7336: Agent Cursors (Patterns/Agent Cursors): agents working in a document like multiplayer teammates. Each has a live pointer with its name in its colour; edits arrive as suggestions in place (struck words in red, new words in green), typed letter by letter, that open a card with why, what it cost, Accept and Reject. An agent resizes an image in place or fixes code, and leaves comments beside the page with answers and Reply. The bar says who is in the document, what waits for you and what it cost, with Accept all, and says when the agents left. React `AgentCursors`, Angular `<section dsAgentCursors>`; `docSuggestions` and `docPending` in ds-core.
- 88b7336: Agent Findings (Patterns/Agent Findings): a swarm of agents checking something at once. One row per agent with what it checks now, its progress and how many critical issues and warnings it found, added up in the header. Below, the findings arrive in a short feed, newest on top, each with its severity, the agent, the place and when; once every agent is done the feed lists all of them, most severe first, or says all checks passed. A finding opens to its detail with Open in editor and Dismiss. React `AgentFindings`, Angular `<section dsAgentFindings>`; `findingTotals`, `findingsOrder`, `findingProgressStep` and `agentDone` in ds-core.
- 88b7336: Collaboration Stream (Patterns/Collaboration Stream): what agents actually say to each other. A quiet chat where every message shows who it is from and who it is for; handoffs and questions for you are tagged, files are chips that open a preview, and Details shows a message's model, tokens, cost, tools and time. A question offers its answers and Reply, which answers it in the composer. Filter by agent at the top; under the composer the stream says who it writes to. React `CollaborationStream`, Angular `<section dsCollaborationStream>`; `streamShows` and `streamTarget` in ds-core.
- 88b7336: Delegate Board (Patterns/Delegate Board): hand work to your agents by dragging it onto them. Unassigned tasks wait on the left; each agent shows its model, rate, queue (the running task first) and when it will be free. While a task is over an agent, the agent previews its new "busy until". With the keyboard, Enter picks a task up, the arrow keys choose an agent, Enter hands it over and Escape puts it back. Auto says new tasks go to whoever is free first; a task no agent can take says why. React `DelegateBoard`, Angular `<section dsDelegateBoard>`; `delegateBusyUntil` and `delegateKeyTarget` in ds-core.
- 88b7336: Fan-out Grid (Patterns/Fan-out Grid): one agent hands a big job to many workers, and every task is a cell on a live grid (waiting, running, retrying, done or failed). The header sums up progress, cost and the time left (or how long it took); the legend counts each status; Retry failed sends the failed ones again, and once all are done Open results. Hovering a cell, or moving to it with the arrow keys (one tab stop for the whole grid), opens its card; Escape closes it. React `FanoutGrid`, Angular `<section dsFanoutGrid>`; `fanoutCounts`, `fanoutKeyTarget` and `fanoutTipPlace` in ds-core.

### Patch Changes

- Updated dependencies [88b7336]
- Updated dependencies [88b7336]
- Updated dependencies [88b7336]
- Updated dependencies [88b7336]
- Updated dependencies [88b7336]
  - @helloantek/ds-core@2.66.0

## 2.65.0

### Minor Changes

- 6f11899: Agent Fleet (Patterns/Agent Fleet): several lead agents side by side, each with its model, status, tools, task, cost and time, and a footer that sums up its sub-agents (what needs you, failed, runs or is all done). Open an agent to see its sub-agents beside it, linked to it, while the others step back; a failed sub-agent offers Resolve, one that needs you Review; Escape closes it. React `AgentFleet`, Angular `<section dsAgentFleet>`; `fleetRollup`, `fleetPaths` and `measureFleetLinks` in ds-core.
- 6f11899: Agent Inbox (Patterns/Agent Inbox): all your background agent tasks in one calm board. Columns for Needs you (waiting or failed), Running and Done with their counts; each task shows a two-line summary, how long it waited or ran, and how many sources and tool calls it used. A task opens in place to its last steps with one next step: Approve or Reject, Retry, or Open; once answered it moves and focus follows. Board or List. React `AgentInbox`, Angular `<section dsAgentInbox>`.
- 6f11899: Agent Lanes (Patterns/Agent Lanes): several agents side by side on one time axis. Each lane is an agent with its blocks of work over the last minutes (done, running up to now, needing you, failed), linked by dashed hand-offs; the header counts what runs, needs you and failed. A block that needs you opens its question with Approve and Reject (Escape closes it); a failed block offers Retry. React `AgentLanes`, Angular `<section dsAgentLanes>`; `laneBlockPlace`, `laneHandoffs`, `laneStatus` and `lanesSummary` in ds-core.
- 6f11899: Agent Queue (Patterns/Agent Queue): a job queue that feeds a fixed number of agent workers. The header pauses or resumes it and adds or removes a worker; the stats show what waits, what runs, the throughput and the 95th percentile wait; below, the next jobs, what each worker runs and how far it got, what finished and failed, the latest failure with Retry, and the queue depth over the last 2 minutes, amber while paused. React `AgentQueue`, Angular `<section dsAgentQueue>`; `queueDepthChart` and `bumpPath` in ds-core.

### Patch Changes

- Updated dependencies [6f11899]
- Updated dependencies [6f11899]
- Updated dependencies [6f11899]
  - @helloantek/ds-core@2.65.0

## 2.64.0

### Minor Changes

- d69f5be: Agent Checkpoints (Patterns/Agent Checkpoints): an agent's run as a line of checkpoints, like git for agents. Each has the tool's logo, what it did, the files it changed and when; the way to the current checkpoint is blue. Pointed at or focused, Rewind takes the place of a checkpoint's files and time; after a rewind the new attempt branches out and the checkpoints it left stay, faded. React `AgentCheckpoints`, Angular `<section dsAgentCheckpoints>` (logos through `<ng-template dsAgentCheckpointsIcon>`); the line is `checkpointLines` in ds-core.
- 97ca8df: Agent Handoff (Patterns/Agent Handoff): agents that hand work on to each other, in relay order. Each agent shows its model, cost, whether it works and what it does next; between two agents a column lists what was handed on, latest on top. An opened handoff shows the items that went along; a lost one says why and can be added back. A handoff can be dragged (or moved with Alt+→) only further down the relay, onto the agent that takes it. A narrow layout stacks an agent, its handoffs and the next agent. React `AgentHandoff`, Angular `<section dsAgentHandoff>` with `dsAgentHandoffIcon` templates; ds-core `handoffColumns`, `handoffTargets` and `giveHandoff`.
- bb1d0a1: Agent Monitor (Patterns/Agent Monitor): one agent at work, as a compact card. Who it is, the bill so far and a status badge; a well with the step it is on and its clock (or the outcome, or why it failed); a time strip; the last finished steps with the logo of each tool, each opening its details in a popover; Pause, Resume, Cancel, Retry or Run again and the log in the footer. When it needs your OK it shows the exact command with Decline (Esc) and Allow (Enter); it folds into a one-line bar. React `AgentMonitor`, Angular `<section dsAgentMonitor>`.
- bb1d0a1: Agent Plan (Patterns/Agent Plan): the steps an agent means to take, to review before it starts and to follow while it runs. In review a step is renamed (double-click or Enter), moved (drag its grip, or ArrowUp / ArrowDown on it), removed or added, and Run plan (⌘↵) starts it; running, each step is done, running or still to do with its time; failed, the step that stopped it says why with Retry from here; done, one line per step. React `AgentPlan`, Angular `<section dsAgentPlan>`.
- d69f5be: Agent Steering (Patterns/Agent Steering): steer an agent while it works. Write a note and queue it for the next step (Enter) or interrupt now (Ctrl+Enter); a queued note waits under the step it will join, with Now and Remove, and once picked up becomes part of that step. Pause and Resume sit in the header; done, the notes it used stay with their steps. React `AgentSteering`, Angular `<section dsAgentSteering>`.
- bb1d0a1: Agent Trail (Patterns/Agent Trail): the steps of one agent run as a quiet trail. Done steps green with their time, the step at work with its sub-steps and a live timer, a step that needs you in amber with Decline (Esc) and its default button (Enter), a failure in red with Retry step and Skip; long runs fold their earlier done steps and the steps far ahead, and a finished run folds into one line that opens back. React `AgentTrail`, Angular `<section dsAgentTrail>`.
- 97ca8df: Parallel Attempts (Patterns/Parallel Attempts): an agent tries the same task several ways at once and the best one wins. Every attempt is a row with its model, approach, the step it is on and a live bar; when it finishes it gets a score. Once all have finished they are ranked: the best is marked and picked, a failed one says why, Use this one picks another, with Undo back to the best and Open the change. React `ParallelAttempts`, Angular `<section dsParallelAttempts>`; ds-core `bestAttempt`, `rankAttempts`, `attemptsSettled` and `attemptsFinished`.
- d69f5be: Plan vs Actual (Patterns/Plan vs Actual): a run's steps on a timeline, each step's plan as a dashed bar, what it took in blue and the time over plan in amber, with lines for now, the planned finish and the ETA; the header compares time and cost with the plan and says how far behind or ahead the run is. React `PlanVsActual`, Angular `<section dsPlanVsActual>`; the layout is `planTimeline` in ds-core (with `planAxis`, `formatClock` and `formatGap`).
- bb1d0a1: Running Now (Patterns/Running Now): the work agents do in the background, from the app header. A pill says what runs and what waits for you ("3 running · 2 need you", "5 paused", "No tasks running") and opens the Background tasks panel: each task with its progress in eighths, its step and its count, and Pause, Resume, Retry or Open; Open Tasks leads to all of them. React `RunningNow`, Angular `<div dsRunningNow>`.
- 97ca8df: Smart Recommendation (Patterns/Smart Recommendation): a suggestion card with a confidence signal, alternatives to switch to and Accept with Undo. The reason names the option it recommends; the signal is written out in words next to its bars; Alternatives opens a menu of radio items, each with its own signal and the recommended one with a badge; Accept turns into a confirmation with Undo; the heading folds the card. React `SmartRecommendation`, Angular `<section dsSmartRecommendation>`; ds-core `markTerm` and `signalBars`.

### Patch Changes

- Updated dependencies [d69f5be]
- Updated dependencies [97ca8df]
- Updated dependencies [97ca8df]
- Updated dependencies [d69f5be]
- Updated dependencies [97ca8df]
  - @helloantek/ds-core@2.64.0

## 2.63.0

### Patch Changes

- 2710703: Angular: Date Picker (`dsDatePicker`), Message Scroller (`dsMessageScroller` with `dsMessageScrollerItem`) and the charts (`dsBarChart`, `dsLineChart`, `dsAreaChart`, `dsPieChart`, `dsRadialChart`, with `dsChartLegend`, `dsChartTooltip`, `dsChartSwatch`, `dsChartGrid` and `dsChartAxis`), with the same markup as ds-react; ds-angular now has every ds-react component. The charts' scale, colours, line paths and keyboard targets move to ds-core (`niceMax`, `chartColor`, `linearPath`, `monotonePath`, `stepPath`, `chartIndexAt`, `chartKeyTarget`), so both adapters share them; ds-react still exports `niceMax` and `chartColor`. React's Date Picker with `input` inside a Field no longer lists the Field's description twice in `aria-describedby`.
- Updated dependencies [2710703]
- Updated dependencies [2141b03]
  - @helloantek/ds-core@2.63.0

## 2.62.0

### Patch Changes

- @helloantek/ds-core@2.62.0

## 2.61.0

### Patch Changes

- @helloantek/ds-core@2.61.0

## 2.60.0

### Patch Changes

- 6de40eb: Attachment and File Icon for Angular, with the same markup as ds-react. `<div dsAttachment>` (`type`: file, file-sm, card, image; `state`: done, uploading, error; `title`, `description`, `error`, `uploadingLabel`, `typeLabel`, `src`, `href`, `target`) takes an icon marked `dsAttachmentIcon` (by default the File Icon for the title's extension) and buttons marked `dsAttachmentAction`; `<div dsAttachmentGroup>` lines several up (`direction`). `<svg dsFileIcon>` (`variant`, `size`, `title`) draws Figma's File Icons. `fileIconFor(name)` now lives in ds-core and is shared by both adapters (ds-react still exports it).
- Updated dependencies [6de40eb]
- Updated dependencies [105e8ec]
  - @helloantek/ds-core@2.60.0

## 2.59.0

### Patch Changes

- Updated dependencies [05e0e03]
  - @helloantek/ds-core@2.59.0

## 2.58.1

### Patch Changes

- @helloantek/ds-core@2.58.1

## 2.58.0

### Minor Changes

- 6713699: Add AI Answer (Patterns/AI Answer): an answer with its sources as numbered cards, its key words in bold with a citation after each claim, related questions, and the Message Actions with how long it took. It streams in with a caret and Stop; stopped early, it says so and offers Continue.
- c6a2cfb: New ApprovalCard, the first of the Sort UI 2.0 patterns (Patterns/Approval Card): an agent asks before it acts. A header with the action and a risk badge, details (`ApprovalCardDetails`, `ApprovalCardSummary`, `ApprovalCardPreview`), "Always allow this action" or a countdown, and Deny (Esc) / Approve (Enter). While approving it is busy; once approved, denied or expired it folds to one status line with an optional Undo.
- 4c61a7a: New ApprovalGates (Patterns/Approval Gates): the approvals of one agent run as a stack. A summary of what waits, what is decided and where the run is; `ApprovalGate`, the gate to decide now with the next ones peeking out under it – Approve (A), Reject (R) or Change it first, which turns the arguments into a field; a list of decided gates that open to their reason; and the stopped and all-decided states.
- 1ad27ba: New AutonomyDial (Patterns/Autonomy Dial): how much one agent may do on its own. A three-stop dial (Always ask, If risky, Full auto) and every action split between "Runs on its own" and "Asks you first", with the tool it uses and how risky it is; locked actions always ask, and their lock says why in a tooltip. `runsOnItsOwn(action, level)` gives the same split for your own logic.
- 6dc4bd3: Badge has a Tint style, Sort UI 2.0's Badge Type=Tint: `variant="tint"` draws the palette tint with its text colour in every colour, plus `amber` and `teal` (Tint only); neutral is 2.0's Secondary. Sizes keep their heights (sm 20 px, lg 24 px) with 2.0's spacing to the text. The patterns drawn on Sort UI 2.0 use it for risk, status and count labels.
- cfe01ba: Add Cited Answer (Patterns/Cited Answer): an answer wired to its sources. Each claim ends in a numbered citation; pointing at one lights its sentences and source while the rest fades; a click opens the passage it quotes; Follow up.
- 2b4c1e4: Add Context Window (Patterns/Context Window): what fills the model's context. How much is used of how much, a grid where every cell is a slice of the window coloured by what fills it, and each part with its size. Files open into a list to remove from, Compact squeezes the conversation, and close to full it turns amber and offers a new chat.
- b3fbfc5: New DecisionCard (Patterns/Decision Card): an agent's question, asked right above the chat composer. Numbered answers with one Recommended (Approve / Decline with the details of what goes out), preview tiles for a pick, and a last row for your own words; a click or the answer's number answers. Several questions share one card with a pager; Later folds it to one line. Also fixes Kbd: a labelled symbol (↵ "Enter") drew its icon at 24 px instead of 12 px.
- a4fa00e: New DecisionInbox (Patterns/Decision Inbox): the open decisions that wait on you, each with two quick answers – what to decide, why now and the agent that asks. An answered one confirms in place with Undo (focus moves to it) and folds away after `dismissAfter`; with nothing open it says so; `folded` makes it one line for a sidebar.
- 55e544e: Add Email Draft (Patterns/Email Draft): an email an agent wrote, for you to check before it goes. Who it goes to, the attachment, the text to edit in place and its tone to switch (the agent rewrites it); Send (⌘↵) or Discard, then one line with Undo for a few seconds or Restore.
- f2d15a1: Add Inline Diff (Patterns/Inline Diff): AI edits to prose, shown in place. Struck words in red, new words in green; the focused edit carries Accept (Y) and Reject (N); Tab and ‹ › move between edits; Reject all and Accept all close it out, and decided edits leave plain text with Undo.
- 92d94d2: Add Memory Panel (Patterns/Memory Panel): what the assistant remembers about you. A switch to use memory at all, categories with counts, every memory with where it came from and when; point at one (or Tab to it) to edit it in place, pause it or forget it, forgetting with Undo; add one yourself. Off, it keeps what it knows but learns nothing new.
- 86fc084: Add Message Actions (Patterns/Message Actions): the quiet bar under an AI message with Copy, Regenerate and versions, thumbs up and down (down asks what was wrong in a Popover), and Read aloud.
- 3d6739b: Add Model Picker (Patterns/Model Picker): the model menu of an AI chat, opened from the composer. Each model with its logo and what it is for; pointing at one shows its speed, quality and cost; extended thinking with its effort; and the time to the first word and the price at the bottom.
- 7a60bca: New PermissionRequest (Patterns/Permission Request): an agent asks for one specific right – who wants to do what, on which tool, and why; what it can and cannot do (`PermissionRequestScope`) or which files it touches (`PermissionRequestFiles`); and for how long (Just once, 1 hour, Always). A destructive right is allowed once at most. Esc denies, Enter allows; once answered it folds to one status line with Revoke, Change or Ask again.
- be07425: Add Prompt Library (Patterns/Prompt Library): saved prompt templates with variables. Pick one from a searchable list by category, type straight into the gaps in its sentence and watch the prompt assemble below with its token count; Use prompt (⌘↵) turns on once every gap is filled.
- 7d81dad: New ReviewCenter (Patterns/Review Center): one place to review what the agents want to do. Progress and the last decision with Undo (Z) on top; the queue with filters on the left (`ReviewCenterQueueItem`); the item to decide on the right (`ReviewCenterItem`) with why, the fields that matter (an unusual value marked), attachments and single-key actions – Skip (S), Reject (R), Edit (E), Approve (A). Reject asks why with a number per reason; `ReviewCenterDone` when all are reviewed.
- 01bc28b: New Stepper (Sort UI 2.0 Stepper, Stepper Item and Stepper Indicator, ported from Sort UI 1.3): the steps of a flow in order, horizontal or vertical, with a round marker and a line (`variant="indicator"`) or a thin bar on top (`variant="bar"`). Pass `steps` with `current`, or `StepperItem` children with `state` (upcoming, current, complete, error), `label`, `caption`, `number` and `showLine`. It is an ordered list; the current step has `aria-current="step"`, and done or failed steps say so to screen readers.
- c865009: New ThinkingLoader (Patterns/Thinking Loader): the small pill an AI reply shows before its first word. A spinner and what it is doing (read out as it changes), then a check with how long it thought; taking long, the time and Stop; stopped, a clock.
- 470d5be: New ThinkingState (Patterns/Thinking State): the AI at work, step by step, where the answer will appear. `ThinkingStep`s with their icon and time (a spinner while running), `ThinkingSources` as chips with logos (links when given an `href`), `ThinkingNote` for a source it could not reach; done, it folds into "Thought for 14 s · 6 sources", a button that opens the steps again.
- 174ecd9: New ToolCall and ToolCallGroup (Patterns/Tool Call Card): an agent's tool call in one line – the tool, what it does, its status and time – that opens to the arguments and the result, each with Copy; a failed call opens with the error, Retry and Copy error. A group holds one turn's calls: "Using tools…" while running, then a card that sums them up and folds to one line.
- 86b7338: Add Writing Assistant (Patterns/Writing Assistant): an AI panel for writing next to your text. The text you selected, suggestions to start from and a composer you can dictate into; the reply streams in with Stop, then lands with Replace (also Enter), Insert below and Copy.

### Patch Changes

- 003c212: CommandDialog: closing with Escape updates the open state at once, so a key that reopens it right after (/ or ⌘K) is no longer lost to the dialog's late close event.
- 03feb04: Dialog, Sheet, Drawer and Alert Dialog report Escape at once (on `cancel`), and a late `close` event no longer closes a dialog that was opened again right after Escape.
- Updated dependencies [badf009]
  - @helloantek/ds-core@2.58.0

## 2.57.0

### Patch Changes

- @helloantek/ds-core@2.57.0

## 2.56.0

### Patch Changes

- c354e7d: New package `@helloantek/ds-core`: the behaviour the adapters share, without a framework (ADR 0002). It starts with popup placement (`computePlacement`), list navigation (`moveEnabled`, `firstEnabled`, `lastEnabled`, `pageEnabled`), type-ahead (`Typeahead`) and `revealInList`. `@helloantek/ds-react` now uses it for every popup's placement, Select's keyboard navigation and type-ahead, and list scrolling in Select, Combobox and Command; its API and behaviour do not change. `ds-core` is installed with `ds-react` as a dependency.
- Updated dependencies [c354e7d]
  - @helloantek/ds-core@2.56.0

## 2.55.1

### Patch Changes

- f4315ec: Lists scroll their active item into view without scrolling the page: Command, Select and Combobox no longer jump the window to a list further down (a Command below the fold used to scroll the page to its first item). An open Select or Combobox list also keeps its scroll position when the page scrolls or the window resizes, instead of jumping back to the top.

## 2.55.0

### Minor Changes

- dd78ddd: Select's `indicator="checkbox"` and `"radio"` draw the Checkbox and Radio components (`ds-checkbox`, `ds-radio`) instead of their own boxes, so they look and change with them. Their inputs only show the option's state: inert, out of the tab order, unnamed and hidden from assistive technology; the option still takes focus and clicks. Removed: `ds-select__box`, `ds-select__box--checkbox`, `ds-select__box--radio` and `ds-select__dot`; markup that used them should use the Checkbox and Radio markup shown in select.css.
- be92793: Textarea's character-count ring is now the Progress circle (`ProgressCircle`, 16 px, thickness 15) instead of its own SVG, so it looks and animates like it; over a soft limit it is still red. Removed: `ds-textarea__progress-track`, `ds-textarea__progress-indicator` and `--textarea-progress`; markup that used them should use the Progress circle markup (with the `ds-textarea__progress` class) shown in textarea.css.

## 2.54.0

### Minor Changes

- c84bc8e: Keep popups inside the window. Select, Combobox, Dropdown Menu and its submenus, Menubar, Date Picker, Popover, Hover Card and Tooltip flip to the opposite side when theirs has no room (a menu at the bottom opens upwards, a submenu at the right edge opens on the left), and these and Navigation Menu shift along their side to stay 8 px from the window's edges; Select and Combobox lists get shorter and scroll when neither side has room. They measure again on scroll and resize. New CSS modifiers for the flipped sides: `ds-select__menu--top`, `ds-dropdown__content--top`, `ds-dropdown__content--left`, `ds-date-picker__panel--top`, and the `--popup-shift-x`, `--popup-shift-y` and `--popup-max-block-size` properties.

## 2.53.0

### Minor Changes

- a25b9c2: Add File Icon (Sort UI 2.0): a file's type as a small illustration (`archive`, `file`, `document`, `spreadsheet`, `presentation`, `pdf`, `video`, `music`, `image`) at any `size`, decorative unless it has a `title`, with an outline that follows the control-border token. `fileIconFor(name)` picks the variant for a file name. Attachment now shows the File Icon for its title's extension when it has no `icon` (it showed a plain grey document).

## 2.52.0

### Minor Changes

- c9c8d69: Add Diff (Sort UI 2.0): a file's changes in a card with its path and counts. `DiffLine` draws a context, added, removed, empty or hunk line with one or two line numbers, a sign, a solid or hatched bar, indent guides, syntax colours (`DiffToken`) and changed words (`DiffWord`); `DiffFold` is a button for folded unchanged lines, `DiffActions` holds buttons under a change and `DiffSplit` shows old and new side by side. `diffLines(before, after)` and `diffWords(line, other)` compute the lines and changed words from two versions.

## 2.51.0

### Minor Changes

- 0d04c52: Add AI Trace (Sort UI 2.0): the steps an AI agent took, one line each. `TraceLine` shows a step with a status (`done`, `running` with a sweeping light, `error`, `pending`), an icon, a description and a trailing icon, and becomes a link with `href` or a button with `onClick`; `TraceCollapsible` opens to show what the step returned in a `TraceContent`; `Trace` stacks them and `TraceCode` shows command output. Running, failed and pending steps say so to assistive technology.

## 2.50.0

### Minor Changes

- ece5e9d: Add AI Chat Composer (Sort UI 2.0): the prompt box of an AI chat, one line (`row`) or a text area above the actions (`column`; `auto` switches when the text wraps, has a line break, a header or badges, without losing focus), with dictation (`recording` with a waveform, `transcribing`), a header for attachments, tool badges, a model picker slot, a prompt that grows to 8 lines (24 when maximized), Enter to send and tinted /commands. `AIChatComposerToken` draws a /command elsewhere.

## 2.49.0

### Minor Changes

- d32524b: Add Attachment (Sort UI 2.0): a file added to a message or a composer, as a row (`file`, `file-sm`), a square card (`card`) or a picture (`image`), while it uploads, once it is done and when it fails, with a title, a size or address, an error, a type label, a file icon, a picture and ghost icon-button actions (shown on hover or focus on cards and pictures). `href` makes it a link; `AttachmentGroup` lines several up in a row or a column. Bubble's Destructive border is now destructive at 70 % (was 30 %), like Attachment's Error state, so it stays visible in Light and Dark.

## 2.48.0

### Minor Changes

- db5db9b: Add Message Scroller (Sort UI 2.0): a chat transcript in a fixed height with a fade over the bottom edge and buttons to the end and the start. It follows the live edge while messages stream, settles a new `scrollAnchor` turn near the top edge with `anchorOffset` px of the previous reply in view, keeps the reader's place when earlier messages load, opens at `defaultScrollPosition` (`start`, `end`, `last-anchor`) and animates new turns; `controlRef` jumps to the start, the end or a message, and `onScrollStateChange` / `onAnchorChange` report where the reader is.

## 2.47.0

### Minor Changes

- 5eeb3b0: Add Message (Sort UI 2.0): one sender's bubbles with their avatar beside the last bubble, a header (sender, badge) and a footer (time, receipts, actions), aligned to the start or the end; `MessageGroup` stacks a sender's messages with the avatar on the last one and `MessageTyping` is the "is typing…" line. Avatar's fallback takes `--avatar-fill` and `--avatar-ink` for coloured initials.

## 2.46.0

### Minor Changes

- 735a875: Add Bubble (Sort UI 2.0): `Bubble` (Default, Muted, Ghost and Destructive; reactions in a pill on a corner; a collapsible long message with Show more) and `BubbleGroup` (one sender's bubbles at the start or the end, with a meta line).

## 2.45.0

### Minor Changes

- 88cd998: Add Carousel (Sort UI 2.0): `Carousel` and `CarouselSlide`, horizontal or vertical, one or several slides in view, Previous / Next outside or over the slides (or driven from elsewhere with `index`), optional indicators, arrow keys and swipe; a WAI-ARIA carousel region whose off-screen slides are hidden and inert.

### Patch Changes

- 88cd998: Navigation Menu: a click, Arrow Down, Escape or focus leaving now cancels a pending hover, so a panel no longer reopens right after Escape when the hover timer runs late.

## 2.44.0

### Minor Changes

- 7874b0c: Add Chart (Sort UI 2.0): `BarChart` (vertical or horizontal, default or capped, grouped or stacked, value labels), `LineChart` (monotone, linear or step, dots, reference lines), `AreaChart`, `PieChart` (pie or donut with a centre label) and `RadialChart` (rings, half ring, progress), with hover and keyboard tooltips and a data table for screen readers, plus the parts `ChartTooltip`, `ChartLegend` (inline or totals), `ChartSwatch`, `ChartGrid` and `ChartAxis`.

## 2.43.0

### Minor Changes

- 6316bd4: Add Usage Bar (Sort UI 2.0): `UsageBar` with `UsageBarSegment` (Default, Muted, Primary, Dashed and Striped, an Active state, chart colours, labels and tooltips), an evenly spread axis of `UsageBarTick`s, and `UsageBarLegend` with `UsageBarLegendItem`s in a row or in columns.

## 2.42.0

### Minor Changes

- ccd7bc9: Sidebar (Sort UI 2.0): `SidebarLayout` (`collapsed` / `defaultCollapsed` / `onCollapsedChange`), `Sidebar` (`variant` default / floating), `SidebarHeader`, `SidebarContent`, `SidebarFooter`, `SidebarGroup` (`label`, `labelSize`, `action`, `collapsible`), `SidebarMenuItem` (`icon`, `href`, `active`, `size` default / sm / lg, `description`, `badge`, `action`, `endIcon`, sub items as children), `SidebarTrigger`, `SidebarInset` and `useSidebar`. The trigger collapses the sidebar to a 48 px icon rail; sub menus and collapsible groups animate open; narrow screens start collapsed and lay the open sidebar over dimmed content.

## 2.41.0

### Minor Changes

- 1ccd5f7: Command (Sort UI 2.0): `Command` (`label`, `search` / `defaultSearch` / `onSearchChange`, `shouldFilter`, `loop`, `width`, `plain`), `CommandInput`, `CommandList`, `CommandGroup` (`heading`), `CommandItem` (`icon`, `description`, `shortcut`, `checked`, `disabled`, `value`, `keywords`, `onSelect`), `CommandSeparator`, `CommandEmpty` and `CommandDialog`. The search field is a combobox: arrows move the selection, Enter runs it, typing filters items and hides empty groups, and the empty state shows when nothing matches.

### Patch Changes

- 1ccd5f7: Menubar and Navigation Menu: a cursor that merely rests where the menu renders no longer switches or opens a menu by itself; moving the pointer onto a trigger still does. A Navigation Menu panel opened with the keyboard or a click stays open when the pointer leaves it (only a panel the mouse opened closes on leave).

## 2.40.0

### Minor Changes

- a929e16: Menubar (Sort UI 2.0): `Menubar` (a `role="menubar"` bar, `defaultValue`) and `MenubarMenu` (`label`, `value`, `align`, `disabled`), each opening a Dropdown Menu 8 px below its 26 px trigger. One Tab stop; Arrow Left / Right move between triggers and, with a menu open, switch menus, as does the pointer; Enter, Space and Arrow Down open a menu on its first item; Escape and a click outside close it.

## 2.39.0

### Minor Changes

- def682f: Navigation Menu (Sort UI 2.0): `NavigationMenu` (a nav landmark, `defaultValue`), `NavigationMenuItem` (a trigger with a panel, or a link with `href` and `active`; `disabled`, `width`, `align`, `flush`), `NavigationMenuList` (a column or `columns` grid) and `NavigationMenuLink` (`title`, `description`, `icon`, `iconPlacement`, `active`). Triggers open their panel on click, Arrow Down or resting the mouse; Escape, Tab out and a click outside close it; Arrow Left / Right move between items.

## 2.38.0

### Minor Changes

- 77300ba: Table (Sort UI 2.0): `Table` (`variant` default / card, `caption`) with `TableHeader`, `TableBody`, `TableFooter`, `TableRow` (`selected`), `TableHead` (`align`, `fit`, `sort` + `onSort` for a sort button with `aria-sort`) and `TableCell` (`align`, `fit`, `wrap`): a native table with 40 px header and 36 px rows, lines between rows, Hover and Selected fills, a fill-1 footer and a muted caption.

## 2.37.0

### Minor Changes

- 5aee20f: Item (Sort UI 2.0): `Item` (`variant` default / outline / muted, `size` default / sm / xs, `header`, `media`, `title`, `description`, `actions`, `footer`, `flush`; a link with `href`, or `as="button"` / `as="label"` for whole-row actions with Hover and Focus states), `ItemMedia` (icon or 40 px image), `ItemGroup` (a list, or `joined` into one block) and `ItemSeparator`.

## 2.36.0

### Minor Changes

- fcd867e: Pagination (Sort UI 2.0): `Pagination` with `page` / `pageCount` / `onPageChange`, `getHref` (links), `siblingCount` / `boundaryCount`, `iconsOnly` and `showFirstLast`, `labels`; Previous and Next, 32 px page links (the current one Outline, `aria-current="page"`) and ellipses, built from Button. `paginationRange` is exported for custom layouts.

## 2.35.0

### Minor Changes

- 82d8321: Breadcrumb (Sort UI 2.0): `Breadcrumb` (`separator` chevron / slash / dot) with `BreadcrumbItem` (`href` or `asChild` link, `current` page, `menu` dropdown, `icon`) and `BreadcrumbEllipsis` (a menu of the steps left out). A named `nav` with an ordered list; separators are hidden from assistive technology and the current page has `aria-current="page"`.

## 2.34.0

### Minor Changes

- d8dc9e1: Accordion (Sort UI 2.0): `Accordion` (`type` single or multiple, `value` / `defaultValue` / `onValueChange`, `collapsible`, `variant` card / flush / separated, `headingLevel`), `AccordionItem` (`disabled`, `divider`), `AccordionTrigger` (`icon`) and `AccordionContent`. Triggers are buttons in headings with `aria-expanded`; panels are labelled regions; Up / Down, Home and End move between triggers.

### Patch Changes

- 15aa12a: Mobile: components no longer show the browser's grey tap highlight (it flashed over buttons, tabs and triggers as their own states changed). Collapsible content now animates its height open and closed, like Accordion, instead of appearing at once; closed content is hidden once collapsed and `--collapsible-gap` sets the space above it.

## 2.33.0

### Minor Changes

- e0c6ab6: Collapsible (Sort UI 2.0): `Collapsible` with `open` / `defaultOpen` / `onOpenChange` and `disabled`, `CollapsibleTrigger` (Figma's text trigger with a chevron, or any button with `asChild`) and `CollapsibleContent`, 16 px below. The trigger has `aria-expanded` and `aria-controls`; closed content is `hidden`.

## 2.32.0

### Minor Changes

- 992ecb2: Date Picker (Sort UI 2.0): `DatePicker` is a button (or, with `input`, a text input with a calendar button) that opens a Calendar 4 px below for one date or a `mode="range"`, with `value`, `defaultValue`, `onValueChange`, `placeholder`, `format`, `showIcon`, `name` (YYYY-MM-DD) and the Calendar's limits and navigation. Focus moves into the calendar and back; Escape and outside clicks close it; inside a Field it takes the label, description and error.

## 2.31.0

### Minor Changes

- 6eebe4b: Calendar (Sort UI 2.0): `Calendar` picks a day (`mode="single"`) or a range (`mode="range"`, `{ from, to }`) with `selected`, `defaultSelected` and `onSelect`, as a popover `panel` or `flat`, with a `label` or dropdown navigation (`captionLayout`), several months (`numberOfMonths`, `orientation`), `min`, `max` and `disabled` days, `weekStartsOn`, `locale`, and `footer` / `aside` slots for presets. The grid is one Tab stop: the arrow keys, Home / End and Page Up / Page Down move across days, weeks, months and years.

## 2.30.0

### Minor Changes

- 95c791b: Input OTP (Sort UI 2.0): `InputOTP` takes a one-time code of `length` characters (`value`, `defaultValue`, `onValueChange`, `onComplete`) in slots joined in 1–3 `groups` with a `separator`, or as `cells`; `pattern` keeps digits, letters and digits or a RegExp, and `invalid`, `disabled` and `fullWidth` follow Figma and its demos. One invisible `<input autocomplete="one-time-code">` takes typing, paste and code autofill, and it works inside a Field.

## 2.29.0

### Minor Changes

- 4610286: Slider (Sort UI 2.0): `Slider` picks a number, or a range with `[from, to]`, between `min` and `max` in `step`s (`value`, `defaultValue`, `onValueChange`, `onValueCommit`), horizontal or vertical, optionally `disabled`, with an optional `label` and `valueText` row and a `name` for forms. `variant="block"` (a 24 px track with 20 × 24 thumbs, optional step `marks` and a colour `thumbDot`) and `variant="scrubber"` (a 32 px bar with the label and value inside) give the demos' looks. Each thumb is a `role="slider"`: the arrow keys, Page Up / Page Down, Home and End move it, and a click or drag on the track moves the nearest thumb.

## 2.28.0

### Minor Changes

- 4668390: Tabs (Sort UI 2.0): `Tabs` holds the selected `value` (`defaultValue`, `onValueChange`), `variant` `default`, `secondary` or `line`, `size` `default` or `lg` and `orientation`; `TabsList` is the tablist (`fullWidth` stretches it), `TabsTrigger` a tab with a label and optional `icon`, `count`, `eyebrow` or `description`, `TabsContent` its panel. One Tab stop: the arrow keys, Home and End move between the tabs and select them, skipping disabled ones.

## 2.27.0

### Minor Changes

- b5fae69: Toggle Group (Sort UI 2.0): `ToggleGroup` holds `ToggleGroupItem`s, `type` `single` (at most one on) or `multiple`, with `value`, `defaultValue` and `onValueChange`, in `variant` `default` or `outline`, `spacing` 2 (8 px), 1 (4 px) or 0 (joined in a pill, or a rounded box when vertical, with dividers when outlined), `orientation` and `size`. It is a named group with one Tab stop; the arrow keys, Home and End move between the items.

## 2.26.0

### Minor Changes

- 9eae6a1: Toggle (Sort UI 2.0): `Toggle` is a button that is on or off (`pressed`, `defaultPressed`, `onPressedChange`), in `variant` `default` or `outline` and `size` `sm`, `default` or `lg`, with `leadingIcon` and `trailingIcon`, or `icon` (and an `aria-label`) for a square icon-only toggle. It renders a `<button aria-pressed>`.

## 2.25.0

### Minor Changes

- 6ec7cde: Drawer (Sort UI 2.0): `Drawer` opens a rounded modal panel that floats 8 px from the bottom (`direction="down"`, the default), the top (`up`) or the end edge (`side`), with a swipe handle (`swipeHandle`) that closes it when dragged towards the edge, a `title`, a `description`, any content and a `footer` whose buttons stack full-width; `DrawerClose` makes a button close it. Down and up are 664 px wide with a centred heading, side is full-height and 384 px wide (`width`). Focus stays inside; Escape or a click on the backdrop closes it and returns focus. `closeButton` adds a Close button, which Figma's Drawer does not have.
- 4b12b04: Hover Card (Sort UI 2.0): `HoverCard` previews what is behind a link in a 288 px card (`width`) while the pointer rests on it (`openDelay`, 700 ms) or the link has keyboard focus. It stays while the pointer or focus is on the link or the card, closes `closeDelay` (300 ms) after the pointer leaves, and Escape closes it; `side` and `align` place it 4 px from the trigger.

## 2.24.0

### Minor Changes

- d7aba34: Sheet (Sort UI 2.0): `Sheet` opens a modal panel along an edge of the screen (`side`: `right`, `left`, `top`, `bottom`) with a `title`, a `description`, the Close button, any content and a `footer` whose buttons stack full-width; `SheetClose` makes a button close it. Left and right sheets are full-height and 384 px wide (`width`), top and bottom full-width. It slides in from its edge, keeps focus inside, and Escape, Close or a click on the backdrop closes it and returns focus. Dialog and Sheet now share their modal code; Dialog's behaviour is unchanged.

## 2.23.0

### Minor Changes

- c6ccc64: Dialog (Sort UI 2.0): `Dialog` opens a modal window from its `trigger` with a `title`, a `description`, the Close button (`closeButton`), any content and a `footer`; `DialogClose` makes a button close it. Focus moves inside and stays there; Escape, Close or a click on the backdrop closes it and returns focus. It is 448 px wide (`width`), the content scrolls past the viewport while the header and footer stay, `footerVariant="muted"` fills the footer and `bodyPadding="flush"` drops the content's padding.
- d668059: Popover (Sort UI 2.0): `Popover` opens a 288 px non-modal panel from its `trigger`, with a `title`, a `description` and any content; `PopoverActions` lines up its buttons and `PopoverClose` makes one close it. `side` (`bottom`, `top`, `left`, `right`) and `align` (`center`, `start`, `end`) place it 4 px from the trigger; `width` changes its width. Focus moves into it, Escape closes it and returns focus to the trigger, a click outside closes it.

## 2.22.0

### Minor Changes

- a64f306: Aspect Ratio (Sort UI 2.0): `AspectRatio` keeps a `ratio` (`1:1`, `4:3`, `3:2`, `16:9`, `21:9`, `2:3`, `3:4`, `9:16` or a number) at its container's width; the picture, video or iframe inside fills it, cropped from the middle. `rounded` gives the demos' 12 px corners.

## 2.21.0

### Minor Changes

- 53a8eb8: Progress and Progress circle (Sort UI 2.0): `Progress` with `value` of `max`, `variant` `default` or `dashed` (steps), `label`, `valueLabel` and `description`, indeterminate without a value; `ProgressCircle` with `value`, `size`, `thickness`, `variant="destructive"` and a label in the middle. Both are labelled `role="progressbar"`s.

## 2.20.0

### Minor Changes

- 42c10bc: Empty (Sort UI 2.0): `icon` (a 32 px tile) or `media`, `title` (`titleAs` for the heading level), `description`, `actions` side by side and anything under them (a search field spans the width).

## 2.19.0

### Minor Changes

- 48ba1e6: Field (Sort UI 2.0): `Field` puts any control in a Field (label with Required, Helper and an add-on, description, error, `orientation` vertical, horizontal or responsive, disabled) and wires it; `FieldLabel`, `FieldGroup`, `FieldSet` and `FieldSeparator`, and `useField()` for custom controls. Input, Select, Combobox and Textarea take the id, description, invalid, disabled and required state from a surrounding Field.

## 2.18.0

### Minor Changes

- 18c89e2: Kbd and Kbd Group (Sort UI 2.0): `Kbd` with `variant` `default` or `inverted` (for dark surfaces), `size` `default` or `sm`, `icon` and a spoken `label` for symbols; `KbdGroup` puts the keys of one shortcut 2 px apart.

## 2.17.0

### Minor Changes

- bd7548b: Spinner (Sort UI 2.0): `variant` `default` (the loader arc in the text colour) or `gradient` (a fading ring), `size` `sm` · `default` · `lg` · `xl`; a `role="status"` named by `label`, or `decorative` inside a control that says what is happening. Slower, not stopped, with reduced motion.

## 2.16.0

### Minor Changes

- d8fc138: Separator (Sort UI 2.0): a 1 px `border` line, `orientation` `horizontal` (fills the width) or `vertical` (the row's height), decorative by default; `decorative={false}` gives it `role="separator"`.

## 2.15.1

### Patch Changes

- ef7389f: Combobox goes back to its `defaultValue` (and drops typed text) when its form is reset, as Select does.

## 2.15.0

### Minor Changes

- 2cb7fe5: Combobox and Textarea get `variant` (`default` · `shadow` · `soft`), the same field styles as Input and Select.
- a4f9e98: Input Group (Sort UI 2.0): `InputDropdown` (Input Group Dropdown) for a `DropdownMenu` in the T slot; `blockStart` / `blockEnd` / `blockDivider` rows in the same box; `loading` (a spinner and `aria-busy`); `InputAction` `variant="ghost"`, icon-only buttons, and buttons as `prefix` / `suffix`.

## 2.14.0

### Minor Changes

- dfea8ac: Marker (Sort UI 2.0): `Marker` (`variant` default · separator · border, `icon`, `trailingIcon`, `loading`), a quiet line for events, dates and steps in a feed or a chat.

## 2.13.0

### Minor Changes

- 2616096: Combobox (Sort UI 2.0): `Combobox` (`size` default · lg · xl, `multiple` chips, `leadIcon`, `leadMedia`, `error`, `disabled`, `emptyMessage`, `filter`) with the Select's options, groups and separators; the WAI-ARIA combobox with list autocomplete.

## 2.12.0

### Minor Changes

- dc91546: Alert Dialog (Sort UI 2.0): `AlertDialog` (`size` default · sm, `variant`, `media`, `title`, `description`, `trigger` or `open`) with `AlertDialogCancel` and `AlertDialogAction`; a native modal `<dialog>` with `role="alertdialog"`.

## 2.11.0

### Minor Changes

- 46a915f: Sonner (Sort UI 2.0): `toast()` (`.success`, `.info`, `.warning`, `.error`, `.loading`, `.promise`, `.dismiss`) with `<Toaster>` (`position`, `duration`, `closeButton`, `visibleToasts`, and `stacked`, a pile not in Figma) and `<Toast>` for a single toast.

## 2.10.0

### Minor Changes

- d00236e: Alert (Sort UI 2.0): `Alert` (`variant` default · destructive) with `title`, `description`, `icon` and `action`; a `status` / `alert` live region.

## 2.9.0

### Minor Changes

- 19c291b: Card (Sort UI 2.0): `Card` (`size`, `as`) with `CardMedia` (16:9), `CardHeader` (`title`, `titleAs`, `description`, `icon`, `action`), `CardContent` and `CardFooter` (`justify`, `muted`).

## 2.8.0

### Minor Changes

- 11eb9db: Tooltip (Sort UI 2.0): `Tooltip` describes its trigger and shows on hover (after `delay`) or keyboard focus, stays while the pointer is over it and hides on Escape; `side` (top, bottom, left, right), a leading `icon` and a `shortcut` drawn as inverted Kbd keys.

## 2.7.0

### Minor Changes

- efeccc3: Switch (Sort UI 2.0): `Switch` on a native checkbox with `role="switch"`, in two sizes, with `label`, `caption`, `error` / `invalid`, `disabled`, `control` (end by default) and `card`; `SwitchGroup` puts switches under a legend. Field gains a muted Helper after the label (`ds-field__helper`). A disabled Checkbox, Radio or Switch field now fades its description with its label.

## 2.6.0

### Minor Changes

- aedcdb4: Context Menu (Sort UI 2.0): `ContextMenu` opens the Dropdown Menu parts at the pointer on a right-click, or with Shift+F10 / the Menu key, kept inside the viewport, with the menu keyboard of Dropdown Menu. `DropdownMenuRow` and `DropdownMenuIconItem` add a row of 32 px icon or emoji items (the "Chat message" demo's reactions).

## 2.5.0

### Minor Changes

- 92fbbbc: Textarea (Sort UI 2.0): `Textarea` on a native `<textarea>` with `label`, `caption`, `error` / `invalid` and `disabled`; at least 64 px tall and growing with its text. `showCount` with `maxLength` or a soft `limit` adds the character count and a progress circle to the label; `resizable` adds a drag handle. Field gains a label row with a trail add-on (`ds-field__label-row`, `ds-field__addon`).

## 2.4.0

### Minor Changes

- 2738a9b: Button Group (Sort UI 2.0): `ButtonGroup` (`orientation`) joins Buttons, a Dropdown Menu's button, an Input or a Select into one control with only the outer corners rounded and shared strokes dropped; a group of groups spaces them 8 px apart. `ButtonGroupText` adds a label segment (e.g. a URL prefix). Button's stroke can now be reshaped with `--btn-stroke-shape`.

## 2.3.0

### Minor Changes

- d010c7c: New Radio and RadioGroup (Sort UI 2.0) on native radios: Checked, Focus, Disabled and Invalid; `label`, `caption` and `control` render the horizontal Field and `card` the Choice Card; RadioGroup shares the name, value and Invalid, takes `error`, `required`, `disabled` and `columns`. Choice cards (Checkbox too) now take Figma's Choice Card focus: the ring goes on the card. Styles: `ds-radio*` in `radio.css`; `ds-fieldset__fields--grid` in `input.css`.

## 2.2.1

## 2.2.0

### Minor Changes

- 6a5b08a: New Checkbox (Sort UI 2.0) on a native checkbox: Checked, Focus, Disabled, Invalid and indeterminate; with `label`, `caption`, `error` and `control` (start, end) it renders the horizontal Field, `card` makes it a choice card, and `CheckboxGroup` puts checkboxes under a legend. Styles: `ds-checkbox*` in `checkbox.css`; `ds-field--horizontal`, `ds-field__control`, `ds-field__content`, `ds-field--card` and `ds-fieldset*` in `input.css`.

## 2.1.0

### Minor Changes

- 2d34c87: New Dropdown Menu (Sort UI 2.0): `DropdownMenu` (a trigger and its menu, WAI-ARIA menu button) or `DropdownMenuContent` on its own, with `DropdownMenuItem` (Item, Destructive), `DropdownMenuCheckboxItem` (Checkbox, Menubar checkbox), `DropdownMenuRadioGroup` and `DropdownMenuRadioItem`, `DropdownMenuSub` (Sub trigger and submenu), `DropdownMenuGroup`, `DropdownMenuLabel` (xs, sm), `DropdownMenuSeparator` and `DropdownMenuUserProfile` (lg, default). Styles: `ds-dropdown*` in `dropdown-menu.css`.

## 2.0.0

### Major Changes

- 6104007: BREAKING: Sort UI 2.0 only. The Sort UI 1.3 tokens and the `theme-2` brand are removed; `theme-1` is built from Sort UI 2.0 plus the 40 Sort UI 1.3 colours Badge and Status Badge still use (same `--ds-*` names). App code that used other 1.3 tokens moves to their 2.0 equivalents; see "Upgrading an app to 2.0.0" in `docs/migration-sort-ui-2.md` for the mapping (e.g. `--ds-bg-default` → `--ds-background`, `--ds-text-default` → `--ds-foreground`, `--ds-space-8` → `--ds-spacing-2`). Swift and Kotlin token files follow: `Theme2Tokens` is gone and `Theme1Tokens` holds the 2.0 names.

### Minor Changes

- 6d87dbf: Add Avatar (picture, initials or placeholder; 2xs–3xl; circular or rounded; ring; top and bottom badges) and StatusBadge (checkmark, online, offline, notification, icon, logo). New tokens: `icon/black-disabled`, `radius/sm`, font sizes `md`/`lg`/`xl` with line heights `leading-6`/`leading-7`, and the Icon Size collection (`--ds-icon-size-xs` … `xl`).
- 78f5557: BREAKING: Avatar follows Sort UI 2.0 (Avatar, Avatar Badge, Avatar Group). `size`: `xs` · `sm` · `default` (was `md`, now the default) · `lg` · `xl`; `2xs`, `2xl` and `3xl` are removed (not in Sort UI 2.0); `shape`: `round` · `square` (was `circular` · `rounded`). Initials sit on a muted fill in muted text; with neither picture nor initials the avatar shows an icon (a person, or the new `icon` prop) instead of the silhouette; the inner stroke is gone. New: `AvatarBadge` (Figma "badge": a primary dot, optionally with an icon, inside the bottom right corner) and `AvatarGroup` (overlapping avatars with a ring, `max`/`total` for the "+N" count). `StatusBadge` and both badge slots are unchanged (Sort UI 1.3).
- 7e4b3a3: Add Badge: Soft and Strong styles in ten colours, sm/lg, rounded/pill, border, icon, dot or image, and a remove button (`onRemove`) whose icon follows the label colour. Select menu items now render their badge with it. New tokens: `bg/badge/<color>`, `bg/basic/<color>-accent` and `-strong`, `bg/state/ghost-hover`.
- fa5b332: BREAKING: Button follows Sort UI 2.0 and its tokens. `variant`: `default` · `outline` · `secondary` · `ghost` · `destructive` (was `primary` · `secondary` · `dashed` · `soft` · `ghost` · `ghost-muted` · `destructive`); `size`: `xl` · `lg` · `default` · `sm` · `xs` (was `lg` · `md` · `sm` · `xs` · `2xs`; classes are now `ds-button--size-<size>`); `leadIcon`/`tailIcon` → `leadingIcon`/`trailingIcon`; `shape`, `loading` and the Press state are removed (not in Sort UI 2.0).
- b8a223d: Add Input (label, input, caption) with Default, Shortcut, Add-on, Inline add-on and Tail button variants, Default/Shadow/Soft styles, lg/sm sizes and all Figma states. New tokens: input backgrounds, destructive and highlight borders, accent caret, destructive text and icon, normal font weight, failed-input shadow.
- 847d61b: BREAKING: Input follows Sort UI 2.0 (Input, Input Group, Field, Kbd), and its sizes take the Figma names Button already uses. `size`: `xl` (40 px, new) · `lg` (36 px) · `default` (32 px, was `sm`); the default is now `default` (was `lg`), and classes are `ds-field--xl|lg|default` / `ds-input--xl|lg|default` (`ds-field--sm` / `ds-input--sm` no longer style an Input). Looks: an 8 px radius like Button (Figma draws 10 px), 13 px text, a 2 px focus ring, a red stroke and ring when invalid, 50 % opacity when disabled, 14 px label and description, a Kbd-style shortcut and an Outline xs button for `action` (4 px radius, 4 px inside the field). Every other prop is unchanged: `shadow` adds Shadow/xs and `soft` is a borderless tinted field. Select keeps its Sort UI 1.3 label, caption and sizes until it moves to 2.0.
- aea0911: Select: options take an `Avatar` as `media` (Figma Menu Items Type=Avatar), and a single select shows the selected option's `media` in place of the lead icon (Figma Select Input Variant=Avatar).
- 9c3c9a3: Add Select: a select-only combobox with label, caption, error, Default/Shadow/Soft styles, lg/sm sizes and all Figma states, plus a menu with options (icon, caption, badge, disabled), group labels and dividers. Full keyboard support (arrows, Home/End, PageUp/PageDown, Enter/Space, Escape, Tab, type-ahead) and form support through `name` (submits the value, restores `defaultValue` on form reset). New tokens: card background, default badge background, `shadow/modal-sm`.
- 292eca9: Select menu items: `indicator` (check, checkbox, radio), Default Large options (`description`, 36 px icon circle), Country Flag options (`media`), and caption notes (`{ type: 'caption' }`). Disabled options now fade the badge to 50% as in Figma. New tokens: `bg/checkbox/*`, `border/strong`, `bg/basic/gray-subtle`, `bg/state/soft`, `shadow/checkbox`, `shadow/checkbox-highlight`.
- d4cd490: Select: add `multiple` (Figma Variant=Multi-select). Values are arrays, options toggle and the menu stays open, the trigger lists the selected labels, and forms receive one entry per value.
- dbcc75d: BREAKING: Select follows Sort UI 2.0 (Select, Select Item, Select Label, Select Separator, Select Content, Checkbox, Radio), and its sizes take the Figma names Button and Input use. `size`: `xl` (40 px, new) · `lg` (36 px) · `default` (32 px, was `sm`) · `sm` (28 px, new); the default is now `default` (was `lg`), and classes are `ds-field--xl|lg|default|sm`. Looks: the Input's field (8 px radius, 13 px text, focus ring, red stroke and ring when invalid, 50 % when disabled) with a chevron; a popover menu with an 8 px radius; 32 px items with a 4 px radius with the check mark on the right, the accent highlight and 50 % disabled items; 12 px group labels and notes; 2.0 Checkbox and Radio. Every other prop and the behaviour (multi-select, tags, avatars, captions, badges, descriptions, keyboard) are unchanged; `shadow` adds Shadow/xs and `soft` is a borderless tinted field.
- 2763374: Select: `multiple tags` shows the values as removable badges (Figma Variant=Tags): × with the mouse, Backspace/Delete removes the last one, removals are announced. Tags that do not fit wrap, or with `tagsOverflow="count"` stay on one row with a "+N" badge. Badge: `removeButton={false}` draws the Close Icon as a pointer target for badges inside another control.

### Patch Changes

- Updated dependencies [6d87dbf]
- Updated dependencies [78f5557]
- Updated dependencies [7e4b3a3]
- Updated dependencies [fa5b332]
- Updated dependencies [f2a9b6d]
- Updated dependencies [b8a223d]
- Updated dependencies [847d61b]
- Updated dependencies [58d1806]
- Updated dependencies [aea0911]
- Updated dependencies [9c3c9a3]
- Updated dependencies [292eca9]
- Updated dependencies [dbcc75d]
- Updated dependencies [2763374]
- Updated dependencies [6104007]
  - @helloantek/ds-css@2.0.0
