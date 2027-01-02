# @helloantek/ds-angular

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

- 7a08749: Date Picker (Angular, with `input`): a typed day outside `min` / `max` (or a disabled one) is dropped and the field shows the date again also when nothing rendered between the typing and leaving the field; before, the typed text could stay in the field.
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

- 4f83823: Agent Steering (Angular): a note typed and sent faster than the page renders now empties the field, as in React.
- ec1602b: Fixes from the review of stages 8 to 10:

  - Retry Timeline: the countdown stops at 0 and asks for the try once, instead of counting below zero and calling `onRetry` / `(retry)` every second until the try arrives.
  - Agent Terminal: with more than one command waiting, Enter and Esc answer the command whose well has focus (React answered the first one), and focus moves to the next waiting command after a decision.
  - Cost Estimate: figures no longer stop halfway through their count when the same numbers arrive again (Angular), or when an effect runs twice in Strict Mode (React).
  - Session Replay: a parent that passes new but equal `steps` no longer restarts the current step's wait, so playback keeps going.
  - Command (Angular): Enter right after typing runs the first match of the new search, not the item selected before.

- 053b0c5: Tag Input (Angular): a value typed and added faster than the page renders now empties the field, as in React.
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

- f47c5d7: Filter Bar (Angular): Escape and the × always empty the search field. When either came right after typing, before change detection had run, the phrase stayed in the field although the search was cleared.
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

### Minor Changes

- 2710703: Angular: Date Picker (`dsDatePicker`), Message Scroller (`dsMessageScroller` with `dsMessageScrollerItem`) and the charts (`dsBarChart`, `dsLineChart`, `dsAreaChart`, `dsPieChart`, `dsRadialChart`, with `dsChartLegend`, `dsChartTooltip`, `dsChartSwatch`, `dsChartGrid` and `dsChartAxis`), with the same markup as ds-react; ds-angular now has every ds-react component. The charts' scale, colours, line paths and keyboard targets move to ds-core (`niceMax`, `chartColor`, `linearPath`, `monotonePath`, `stepPath`, `chartIndexAt`, `chartKeyTarget`), so both adapters share them; ds-react still exports `niceMax` and `chartColor`. React's Date Picker with `input` inside a Field no longer lists the Field's description twice in `aria-describedby`.
- 2141b03: Angular: AI Trace (`dsTrace`, `dsTraceLine`, `dsTraceCollapsible`, `dsTraceContent`, `dsTraceCode`), Diff (`dsDiff`, `dsDiffLine`, `dsDiffFold`, `dsDiffActions`, `dsDiffSplit` with `dsDiffSide`, `dsDiffToken`, `dsDiffWord`) and Carousel (`dsCarousel` with `*dsCarouselSlide`), with the same markup as ds-react. `diffLines`, `diffWords` and the Carousel's `toneUnder` move to ds-core, so both adapters share them; ds-react still exports `diffLines` and `diffWords`.

### Patch Changes

- Updated dependencies [2710703]
- Updated dependencies [2141b03]
  - @helloantek/ds-core@2.63.0

## 2.62.0

### Minor Changes

- ca4157c: Angular: Hover Card (`<span dsHoverCard>` with `dsHoverCardTrigger`), Context Menu (`<div dsContextMenu>` with `dsContextMenuTrigger` and the Dropdown Menu items) and Menubar (`<div dsMenubar>` with `<div dsMenubarMenu>`), with ds-react's markup and behaviour.
- 6940104: Angular: Navigation Menu (`<nav dsNavigationMenu>` with `<li dsNavigationMenuItem>`, `<ul dsNavigationMenuList>` and `<a dsNavigationMenuLink>`) and Sonner (`<ds-toaster>`, `toast()` and `<div dsToast>`), with ds-react's markup and behaviour.

### Patch Changes

- @helloantek/ds-core@2.62.0

## 2.61.0

### Minor Changes

- 3ef2830: Aspect Ratio, Item, Marker, Message, Usage Bar and Input OTP for Angular, with the same markup as ds-react: `<div dsAspectRatio>`; `<div dsItem>` (or `<a>`, `<button>`, `<label>`) with its slots marked `dsItemHeader`, `dsItemMedia` / `dsItemStart`, `dsItemTitle`, `dsItemActions` and `dsItemFooter`, in `<ul dsItemGroup>` with `<li dsItemEntry>` and `<li dsItemSeparator>`; `<div dsMarker>` with `dsMarkerIcon` and `dsMarkerTrailingIcon`; `<div dsMessage>`, `<div dsMessageGroup>` (its avatar an `ng-template[dsMessageGroupAvatar]`) and `<p dsMessageTyping>`; `<div dsUsageBar>` with `<span dsUsageBarSegment>`, `<span dsUsageBarCell>` for a segment with a tooltip, `<span dsUsageBarTick>`, `<ul dsUsageBarLegend>` and `<li dsUsageBarLegendItem>`; `<ds-input-otp [(value)]>` with `(complete)`, Signal Forms, Reactive Forms and `ngModel`. Avatar Group takes `max`, as in React: the avatars past it become the "+N" count.

### Patch Changes

- @helloantek/ds-core@2.61.0

## 2.60.0

### Minor Changes

- 6c2e354: Alert Dialog and Collapsible for Angular, with the same markup and behaviour as ds-react. `<ds-alert-dialog>` (`[(open)]`, `size`, `variant`, `title`, `titleAs`, `description`) is a native modal `<dialog role="alertdialog">`: `dsAlertDialogTrigger` opens it, focus starts on the button marked `dsAlertDialogCancel`, `dsAlertDialogAction` closes it after its own `(click)` unless that calls `event.preventDefault()`, an icon marked `dsAlertDialogMedia` goes on the tile, Escape closes it and focus goes back; the backdrop does not close it. `<div dsCollapsible>` (`[(open)]`, `disabled`) with `<button dsCollapsibleTrigger>` (label and chevron, `showChevron`) or `dsCollapsibleToggle` on any button, and `<div dsCollapsibleContent>` (`contentStyle`, `contentClass`, `keepMounted`) is a disclosure whose content animates open and closed.
- b9499c9: Alert and Progress for Angular, with the same markup as ds-react. `<div dsAlert>` (variant, title, description; `dsAlertIcon`, `dsAlertAction` and `dsAlertDescription` mark projected content) is a live region: `status`, or `alert` when destructive, and `[role]="null"` for none. `<div dsProgress>` (value of max, `variant="dashed"` in steps, label, valueLabel, description; indeterminate without a value) and `<div dsProgressCircle>` (value, max, variant, size, thickness, label) are `role="progressbar"` with their value read as text.
- 6de40eb: Attachment and File Icon for Angular, with the same markup as ds-react. `<div dsAttachment>` (`type`: file, file-sm, card, image; `state`: done, uploading, error; `title`, `description`, `error`, `uploadingLabel`, `typeLabel`, `src`, `href`, `target`) takes an icon marked `dsAttachmentIcon` (by default the File Icon for the title's extension) and buttons marked `dsAttachmentAction`; `<div dsAttachmentGroup>` lines several up (`direction`). `<svg dsFileIcon>` (`variant`, `size`, `title`) draws Figma's File Icons. `fileIconFor(name)` now lives in ds-core and is shared by both adapters (ds-react still exports it).
- bf5cd71: Command and Combobox for Angular, with the same markup and behaviour as ds-react. `<ds-combobox>` (the Select's options, groups and separators; `[(value)]`, `multiple` with chips, `size`, `variant`, a leading icon and picture, `error`, `disabled`, `emptyMessage`, `filter`) is the WAI-ARIA combobox with list autocomplete and works with Signal Forms, Reactive Forms and `ngModel`. `<div dsCommand>` with `dsCommandInput`, `dsCommandList`, `dsCommandGroup`, `dsCommandItem` (`(select)`), `dsCommandSeparator` and `dsCommandEmpty` is a command palette whose search filters the items by text and keywords; `<ds-command-dialog>` opens it in a modal window.
- 9d07ad7: Sheet and Drawer for Angular, with the same markup and behaviour as ds-react: `<ds-sheet side>` and `<ds-drawer direction swipeHandle closeButton>` (drag the handle towards the edge to close), sharing Dialog's modal panel, with `dsSheetTrigger` / `dsDrawerTrigger`, `dsSheetFooter` / `dsDrawerFooter` and `dsSheetClose` / `dsDrawerClose`. Also `<div dsSeparator>` and `<div dsButtonGroup>` (with `<span dsButtonGroupText>`). A Dialog without content no longer keeps an empty, hidden body, as in React.
- 105e8ec: Slider and Calendar for Angular, with the same markup and behaviour as ds-react. `<ds-slider>` (a value or a `[from, to]` range, `min` / `max` / `step`, vertical, `block` and `scrubber` looks with marks and a thumb dot, a label row, form submission; Reactive Forms and `ngModel`) and `<div dsCalendar>` (single or range, several months, label or dropdown navigation, disabled days, locale and week start, footer and aside presets). The date and slider maths moves to ds-core (`calendarWeeks`, `calendarWeekdays`, `calendarKeyTarget`, `addMonths`… and `sliderSnap`, `sliderFraction`, `sliderKeyTarget`, `sliderNearestThumb`), which ds-react now uses too.
- b8e6e11: Avatar Badge (`<span dsAvatarBadge>`) and the Sort UI 1.3 Status Badge (`<span dsStatusBadge>`) for Angular, in an avatar's corners through `dsAvatarBottomBadge` and `dsAvatarTopBadge`. Switch takes `helper` (Figma Field Label "Helper") and `fieldClass` (React's `className`). The Avatar, Kbd, Spinner, Switch, Toggle and Toggle Group stories now match ds-react's (33 more).
- 54a07d7: Input Group Dropdown for Angular (`<button dsInputDropdown>`, a Dropdown Menu's trigger in an Input's T slot); `<ds-input>` takes `inputStyle` for the native input, and a `<button dsInputAction>` marked `dsPrefix` or `dsSuffix` now sits beside the text (it went to the T slot). Dialog, Sheet and Drawer take `panelStyle` (React's `style` on the panel). A Popover with only a title and a description no longer keeps an empty body. The Popover, Dialog, Field and Input stories now match ds-react's.

### Patch Changes

- 105e8ec: Command dialog: opened again right after Escape (a key pressed before the dialog's close event), it now stays open, with `[(open)]` too.
- 7cdcafe: Dialog, Sheet and Drawer opened through `[(open)]` from outside: reopened right after Escape, they now stay open (the binding no longer misses the close and the reopen).
- Updated dependencies [6de40eb]
- Updated dependencies [105e8ec]
  - @helloantek/ds-core@2.60.0

## 2.59.0

### Minor Changes

- bd9fbd8: Angular Empty (`<div dsEmpty>` with `dsEmptyIcon`, `dsEmptyMedia`, `dsEmptyAction` and `dsEmptySlot`) and Breadcrumb (`<nav dsBreadcrumb>`, `<li dsBreadcrumbItem>` for link, current and dropdown items, `<li dsBreadcrumbEllipsis>`, `<li dsBreadcrumbSeparator>`), with the same markup as ds-react. Table gains the Empty state story and Sidebar's stories use the Breadcrumb.
- 13b02d5: Field, Textarea and Radio for Angular, with the React components' markup and behaviour. `<div dsField>` (label, description, error, Required, Helper, a `dsFieldAddon`, orientation, control, disabled) wires its control: `<ds-input>`, `<ds-select>` and `<ds-textarea>` take its id, description and state through the `DS_FIELD` token (React's `useField()`), and a native `<input>`, `<select>` or `<textarea>` marked `dsFieldControl` gets them as attributes; with it come `<ds-field-label>`, `<div dsFieldGroup>`, `<fieldset dsFieldSet>` and `<div dsFieldSeparator>`. `<ds-textarea>` grows with its text and has the character count with its Progress circle (`showCount` with `maxlength` or a soft `limit`). `<ds-radio>` draws the horizontal Field or a Choice Card (`card`); `<fieldset dsRadioGroup>` shares a name, its value and Invalid with its radios (`columns` for a grid). Textarea and the radio group take Signal Forms, Reactive Forms and `ngModel`.
- 05e0e03: Angular Pagination (`<nav dsPagination [(page)]>` with `getHref`, `siblingCount`, `boundaryCount`, `iconsOnly`, `showFirstLast`, `align` and `labels`), with the same markup as ds-react. `paginationRange` moves to ds-core (ds-react still exports it). `<ds-select>` takes `triggerStyle`, the field box's inline style (React's `style`). Table gains the "Toolbar and pagination" story in Angular.
- e05945f: Dropdown Menu, Table and Sidebar for Angular, with the React components' markup and behaviour. `<div dsDropdownMenu [(open)]>` with a `dsDropdownMenuTrigger` and items (`dsDropdownMenuItem` item or destructive, `dsDropdownMenuCheckboxItem`, `dsDropdownMenuRadioGroup` / `dsDropdownMenuRadioItem`, `dsDropdownMenuSub`, `dsDropdownMenuUserProfile`, `dsDropdownMenuIconItem` in a `dsDropdownMenuRow`), `dsDropdownMenuLabel`, `dsDropdownMenuGroup` and `dsDropdownMenuSeparator`, or `<div dsDropdownMenuContent>` on its own: the WAI-ARIA menu button keys, type-ahead, hover highlight and submenus. `<ds-table>` (variant, caption) with `tr[dsTableRow]` (selected), `th[dsTableHead]` (align, fit, `sort` with `(sortClick)`) and `td[dsTableCell]` (align, fit, wrap). `<div dsSidebarLayout [(collapsed)]>` with `<aside dsSidebar>` (default or floating), header, content and footer, `<div dsSidebarGroup>` (label, collapsible, an action), `<li dsSidebarMenuItem>` (link or button, active, sizes, badge, icons, an action, sub items), `<button dsSidebarTrigger>` and `dsSidebarInset`; narrow screens start with the rail.
- bde6afd: Tabs, Accordion and Card for Angular, with the React components' markup and behaviour. `<div dsTabs [(value)]>` (variant, size, orientation) with `<div dsTabsList>` (one Tab stop; arrows, Home and End move and select, skipping disabled tabs; `fullWidth`), `<button dsTabsTrigger>` (an icon marked `dsTabsIcon`, `count`, `eyebrow`, `description`) and `<div dsTabsContent>` panels. `<div dsAccordion [(value)]>` (`type` single or multiple, `collapsible`, variant card, flush or separated, `headingLevel`) with `<div dsAccordionItem>` (`disabled`, `divider`), `<ds-accordion-trigger>` and `<ds-accordion-content>`; Up, Down, Home and End move between the triggers. `dsCard` (size) with `<div dsCardMedia>` (ratio), `<div dsCardHeader>` (title, titleAs, description; `dsCardIcon`, `dsCardAction`, `dsCardTitle`), `<div dsCardContent>` and `<div dsCardFooter>` (justify, muted).

### Patch Changes

- Updated dependencies [05e0e03]
  - @helloantek/ds-core@2.59.0

## 2.58.1

### Patch Changes

- @helloantek/ds-core@2.58.1

## 2.58.0

### Minor Changes

- badf009: The patterns Context Window, AI Answer, Cited Answer and Inline Diff for Angular, with the React components' markup and behaviour: `<section dsContextWindow>`, `<article dsAIAnswer>` (with `dsAIAnswerPoints`, `dsAIAnswerPoint`, `dsAIAnswerCitation`, `dsAIAnswerCaret`), `<article dsCitedAnswer>` and `<section dsInlineDiff>` (Y and N on the focused edit, Accept all, Reject all, Undo). The Context Window maths, `formatTokens` and `contextCells`, moved to ds-core (ds-react re-exports them as before).
- eff8c25: Bubble and AI Chat Composer for Angular, with the React components' markup and behaviour: `<div dsBubble>` and `<div dsBubbleGroup>` (variants, alignment, reactions on a corner, a long message with Show more) and `<div dsAIChatComposer>` (the prompt grows with its text and turns into a column when it wraps, Enter sends, /commands are tinted, Expand, dictating and transcribing; content marked `dsComposerLeading`, `dsComposerBadges`, `dsComposerModel`, `dsComposerHeader`), with `<mark dsAIChatComposerToken>`. Model Picker and Thinking Loader get their stories in the composer and in a chat.
- 15343dd: Popover, Switch and the pattern Message Actions for Angular, with the React components' markup and behaviour: `<div dsPopover>` (its trigger marked `dsPopoverTrigger`; a named non-modal dialog that takes focus, closes on Escape, a click outside or focus leaving, and on a `dsPopoverClose` button; `side`, `align`, `width`, `[(open)]`; `dsPopoverActions`), `<ds-switch>` (a native checkbox with `role="switch"`, with a label, caption or error; `[(checked)]`, Reactive Forms, ngModel and Signal Forms) and `<div dsMessageActions>` (Copy, Regenerate with versions, thumbs up and down with what was wrong in a Popover, Read aloud).
- 5b4194f: The pattern Model Picker for Angular, with the React component's markup and behaviour: `<ds-model-picker>` with each model's logo as an `<ng-template dsModelPickerIcon="value">`; pointing at a model (mouse or arrow keys) shows its speed, quality and cost, Enter or a click chooses it; extended thinking (`thinkable`, `[(thinking)]`) with its effort (`[(effort)]`); `[(value)]`, `[(open)]`, `align`.
- f35642f: Tooltip and Dialog for Angular, with the React components' markup and behaviour. `<ds-tooltip>` goes around its trigger (`content`, `side`, `shortcut`, `delay`, `[(open)]`, an icon marked `dsIcon`): it describes the trigger, shows on hover after the delay or at once on keyboard focus, and flips and shifts inside the window with ds-core's placement maths. `<ds-dialog>` is a native modal `<dialog>` (`title`, `titleAs`, `description`, `closeButton`, `closeLabel`, `bodyPadding`, `footerVariant`, `width`, `[(open)]`): `dsDialogTrigger` marks the element that opens it, `<ng-container dsDialogFooter>` holds the actions and `dsDialogClose` closes it from a button; Escape, the Close button or the backdrop close it and focus returns to the trigger.
- ab05473: Kbd, Spinner, Toggle, Toggle Group and Avatar for Angular, with the React components' markup and behaviour: `<kbd dsKbd>` and `<kbd dsKbdGroup>` (`variant`, `size`, a spoken `label` for symbols), `<span dsSpinner>` (`variant`, `size`, `label` or `decorative`), `<button dsToggle>` (`variant`, `size`, `[(pressed)]`, icon slots), `<div dsToggleGroup>` with `<button dsToggle value="…">` items (`type` single or multiple, `[(value)]`, `variant`, `size`, `spacing`, `orientation`, `disabled`; one Tab stop and the arrow keys), and `<span dsAvatar>` (`src`, `initials`, `name`, `size`, `shape`, `ring`, a fallback when the picture fails) in `<span dsAvatarGroup>` (`size`, `total` for "+N").
- e8e2938: The patterns Approval Card, Tool Call Card and Permission Request for Angular, with the React components' markup and behaviour: `<article dsApprovalCard>` (with `dsApprovalCardDetails`, `dsApprovalCardSummary`, `dsApprovalCardPreview`, `dsApprovalCardRecipients`; Esc denies, Enter approves), `<div dsToolCall>` and `<div dsToolCallGroup>` (opens to the arguments and result with Copy; a failed call opens with Retry), and `<article dsPermissionRequest>` (with `dsPermissionScope` and `dsPermissionFiles`; a duration toggle group; Esc denies, Enter allows). Toggle Group gets `allowEmpty` (set `false` for a single choice that always has a value) and Checkbox `fieldClass` (classes on its field).
- fcf2b2e: The patterns Decision Card and Approval Gates for Angular, with the React components' markup and behaviour: `<section dsDecisionCard>` (numbered options and tiles, a number key answers, your own words in the last row, a pager, Later and the folded line) and `<section dsApprovalGates>` with `<div dsApprovalGate>` (A approves, R rejects, Change it edits the arguments first; Esc cancels, Enter approves with changes), `dsApprovalGatesStopped`, `dsApprovalGatesDone`, `dsApprovalGatesDecided` and `<li dsApprovalGatesDecidedItem>`. Input passes `aria-keyshortcuts` to its native input.
- 9fe8cb7: The patterns Decision Inbox, Review Center and Autonomy Dial for Angular, with the React components' markup and behaviour: `<section dsDecisionInbox>` with `<li dsDecisionInboxItem>` and `<li dsDecisionInboxAnswered>` (Undo takes the focus, the row folds away after `dismissAfter`), `<section dsReviewCenter>` with `<li dsReviewCenterQueueItem>`, `<article dsReviewCenterItem>` and `<section dsReviewCenterDone>` (single-key actions, Reject asks why with 1–4, Z undoes), and `<section dsAutonomyDial>` (a three-stop dial; locked actions always ask, with a Tooltip on the lock; `runsOnItsOwn`). With them, all eight stage 1 patterns are in ds-angular. Fix: a closed Tooltip (and other placed popups) now carries its `side` class rather than `top`.
- 8b718d5: The patterns Prompt Library and Memory Panel for Angular, with the React components' markup and behaviour: `<section dsPromptLibrary>` (a searchable list of templates, fields for the gaps, the prompt assembling with its token count, Copy and Use prompt with ⌘↵) and `<section dsMemoryPanel>` (Use memory, categories, every memory with Edit in place, Pause and Forget with Undo, New memory; the list scrolls past `listMaxHeight`).
- 8156965: Select for Angular, with the React Select's markup and behaviour: `<ds-select>` with `options` as data (options, groups, separators, captions; an option's `caption`, `description`, `badge`, `disabled`, and `icon` / `media` as templates that get the option as context), `label`, `caption`, `error`, `placeholder`, `variant`, `size`, `indicator` (check, Checkbox or Radio), `multiple`, `tags` with `tagsOverflow`, `disabled`, `required`, `name` (hidden inputs) and `[(open)]`; `dsLeadingIcon` / `dsTrailingIcon` mark the field's icons. Keyboard (arrows, Home/End, PageUp/PageDown, Enter/Space, Escape, Tab, type-ahead) uses ds-core's list navigation and type-ahead, as React does. The value (`[(value)]`: a string or `null`, a list with `multiple`) works with Signal Forms, Reactive Forms and `ngModel`.
- e199055: Stepper for Angular, with the React component's markup: `<ol dsStepper>` (`orientation`, `variant` indicator or bar, and `steps` with `current`) or `<li dsStepperItem>` children (`state`, `label`, `caption`, `number`, `showLine`, `statusLabel`), numbered by their place. The current step is `aria-current="step"`; done and failed steps say so to screen readers.
- f6f7ecb: The patterns Thinking Loader and Thinking State for Angular, with the React components' markup and behaviour: `<div dsThinkingLoader>` (what it is doing as its content, read out as it changes; `status` thinking, slow with `elapsed` and Stop, done or stopped) and `<div dsThinkingState>` with `<li dsThinkingStep>` steps (`dsThinkingStepIcon`, a spinner while running), `<ul dsThinkingSources>` of `<a dsThinkingSource>` chips with `[more]`, and `<p dsThinkingNote>`; done, it folds to one line that opens back (`[(open)]`).
- c9f17a6: The patterns Writing Assistant and Email Draft for Angular, with the React components' markup and behaviour: `<section dsWritingAssistant>` (the selection, suggestions, the reply streaming in with Stop, then Replace with Enter, Insert below and Copy; a composer marked `dsWritingAssistantComposer`) and `<section dsEmailDraft>` (the recipient Select, the attachment, the text to edit in place, the tone, rewriting, Send with ⌘↵ or Discard, then Undo for a few seconds or Restore). Select takes `aria-labelledby`.
- 6dc4bd3: Badge has a Tint style, Sort UI 2.0's Badge Type=Tint: `variant="tint"` draws the palette tint with its text colour in every colour, plus `amber` and `teal` (Tint only); neutral is 2.0's Secondary. Sizes keep their heights (sm 20 px, lg 24 px) with 2.0's spacing to the text. The patterns drawn on Sort UI 2.0 use it for risk, status and count labels.

### Patch Changes

- 9fe8cb7: Input: the native input now always follows `value`, also when a value is typed and set back before a render. Decision Card clears its last row after Send even when the text was typed and sent at once (it stayed in the field).
- 03feb04: Dialog, Sheet, Drawer and Alert Dialog report Escape at once (on `cancel`), and a late `close` event no longer closes a dialog that was opened again right after Escape.
- Updated dependencies [badf009]
  - @helloantek/ds-core@2.58.0

## 2.57.0

### Minor Changes

- 018a13c: Input and Checkbox for Angular, with the React components' markup: `<ds-input>` (label, caption, error, `variant`, `size`, icons with `dsLeadingIcon` / `dsTrailingIcon`, `prefix` / `suffix` or `[dsPrefix]` / `[dsSuffix]`, `addonBefore` / `addonAfter`, `shortcut`, `blockStart` / `blockEnd` / `blockDivider`, `loading`), `<button dsInputAction>` for the T-slot button, `<ds-checkbox>` (label, caption, error, `control`, `card`, `indeterminate`) and `<fieldset dsCheckboxGroup>`. Both fields work with Signal Forms (`[formField]`: they implement `FormValueControl` / `FormCheckboxControl`), Reactive Forms and `ngModel` (`ControlValueAccessor`), or `[(value)]` / `[(checked)]`. With Signal Forms an invalid value is flagged once the field is touched (left); an `error` message or a hand-set `invalid` shows at once. Adds `@angular/forms` ^22 as a peer dependency.

### Patch Changes

- @helloantek/ds-core@2.57.0

## 2.56.0

### Minor Changes

- b7e917d: New package `@helloantek/ds-angular`: the Angular 22 adapter (ADR 0002), with the same markup and `ds-*` classes as `@helloantek/ds-react`. The pilot starts with `DsButton` (`<button dsButton>` / `<a dsButton>`: `variant`, `size`, `badge`, `type`) and `DsBadge` (`<span dsBadge>`: `variant`, `size`, `color`, `shape`, `border`, `dot`, `removable` and `(remove)`), and the slot markers `dsLeadingIcon`, `dsTrailingIcon`, `dsIcon` and `dsImage`. Standalone components with signal inputs and `OnPush`, written for zoneless change detection. Storybook shows them under **Angular**.

### Patch Changes

- Updated dependencies [c354e7d]
  - @helloantek/ds-core@2.56.0
