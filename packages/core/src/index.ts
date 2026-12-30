export { computePlacement, isVertical, OPPOSITE, POPUP_MARGIN, POPUP_MIN_BLOCK_SIZE } from './placement.ts';
export type { Box, PlacementInput, PlacementResult, PopupSide } from './placement.ts';
export { firstEnabled, lastEnabled, moveEnabled, pageEnabled, PAGE_SIZE, Typeahead } from './list.ts';
export { onLeave, revealInList } from './dom.ts';
export { contextCells, formatTokens } from './tokens.ts';
export { paginationRange } from './pagination.ts';
export { addDays, addMonths, calendarDay, calendarKeyTarget, calendarWeekdays, calendarWeeks, dayBefore, isoDay, monthsBetween, sameDay, sameMonth, startOfMonth } from './calendar.ts';
export { sliderFraction, sliderKeyTarget, sliderNearestThumb, sliderSnap } from './slider.ts';
export { fileIconFor } from './file-icon.ts';
export type { FileIconVariant } from './file-icon.ts';
export { diffLines, diffWords } from './diff.ts';
export type { DiffRow } from './diff.ts';
export { toneUnder } from './carousel-tone.ts';
export type { CarouselTone } from './carousel-tone.ts';
export { chartColor, chartIndexAt, chartKeyTarget, clampPct, linearPath, monotonePath, niceMax, stepPath } from './chart.ts';
export type { ChartPoint } from './chart.ts';
export { markTerm, signalBars } from './recommendation.ts';
export type { SignalLevel } from './recommendation.ts';
export { attemptsFinished, attemptsSettled, bestAttempt, rankAttempts } from './attempts.ts';
export type { AttemptLike, AttemptStatus } from './attempts.ts';
export { giveHandoff, handoffColumns, handoffTargets } from './handoff.ts';
export type { HandoffLike } from './handoff.ts';
export { formatClock, formatGap, planAxis, planTimeline } from './plan-vs-actual.ts';
export type { PlanRow, PlanStepStatus, PlanStepTimes, PlanTimeline } from './plan-vs-actual.ts';
export { checkpointLines, currentCheckpoint } from './checkpoints.ts';
export type { CheckpointLine, CheckpointNode, CheckpointStatus, CheckpointTone } from './checkpoints.ts';
export { fleetPaths, fleetRollup, measureFleetLinks, sameFleetLinks } from './fleet.ts';
export type { FleetLinks, FleetRollupLabels, FleetStatus } from './fleet.ts';
export { bumpPath, queueDepthChart } from './queue.ts';
export type { QueueDepthChart } from './queue.ts';
export { laneBlockPlace, laneHandoffs, lanesSummary, laneStatus } from './lanes.ts';
export type { LaneBlockPlace, LaneBlockStatus, LaneBlockTimes, LaneStatus } from './lanes.ts';
export { fanoutCounts, fanoutKeyTarget, fanoutTipPlace } from './fanout.ts';
export type { FanoutCounts, FanoutGridSize, FanoutStatus, FanoutTipOptions } from './fanout.ts';
export { delegateBusyUntil, delegateKeyTarget } from './delegate.ts';
export { docPending, docSuggestions } from './cursors.ts';
export type { DocBlockLike, DocSuggestionLike } from './cursors.ts';
export { agentDone, findingProgressStep, findingsOrder, findingTotals } from './findings.ts';
export type { FindingAgentLike, FindingLike } from './findings.ts';
export { streamShows, streamTarget } from './stream.ts';
export type { StreamAddressed } from './stream.ts';
export { busPaths, graphKeyTarget, graphRoutes, LINK_RADIUS, LINK_SPREAD, measureAnchors, pulseDash, roundedPath, routeLength, samePoints, simplifyRoute } from './graph.ts';
export type { AnchorSide, BusOptions, BusPaths, BusTap, GraphKey, GraphLinkLike, PlacedNode, Point, RouteKind } from './graph.ts';
export { measureTreeLinks, sameTreeLinks, TREE_BUS, TREE_RAIL, treeAgents, treeAncestors, treeBelow, treeCost, treeFailed, treeRootFailure, treeTotals } from './agent-tree.ts';
export type { TreeAgentLike, TreeLinks, TreeStatus } from './agent-tree.ts';
export { GRAPH_DETAIL_GAP, graphDetailPlace, graphLabelRoom, graphTileHalf, graphTotals } from './agent-graph.ts';
export type { GraphNodeKind, GraphNodeLike, GraphNodeStatus } from './agent-graph.ts';
export { conflictOpen, conflictRow, conflictTotals, openConflictFile } from './conflicts.ts';
export type { ConflictFileLike, ConflictMark } from './conflicts.ts';
export { measureToolAccessLinks, sameToolAccessLinks, TOOL_ACCESS_TRUNK, toolAccessSides, toolAccessTotals } from './tool-access.ts';
export type { ToolAccess, ToolAccessLike, ToolAccessLinks } from './tool-access.ts';
export { amountAxis, costRows, costSum, costTop, costTotals, costValue, formatCount, formatDuration, formatMoney, formatSeconds, timeAxis, traceCost, traceEnd, traceRows, traceSlowest, traceSpans, traceTotals } from './runs.ts';
export type { CostStepLike, CostView, TraceSpanKind, TraceSpanLike, TraceSpanStatus } from './runs.ts';
export {
  BRACKET_GEOMETRY,
  bracketCurrent,
  bracketJudged,
  bracketLayout,
  bracketLinks,
  bracketMatchIndex,
  bracketMatchPlace,
  bracketPair,
  bracketRoundNames,
  bracketRounds,
  bracketSlots,
  bracketWinner,
} from './bracket.ts';
export type { BracketGeometry, BracketLink, BracketMatchLike, BracketMatchStatus } from './bracket.ts';
export { DECISION_OTHER, measureDecisionLinks, sameDecisionLinks } from './decision-tree.ts';
export type { DecisionLinks } from './decision-tree.ts';
export { CAUSE_GEOMETRY, causeHypotheses, causeLayout, causeLit, causeState, causeTotals } from './root-cause.ts';
export type { CauseGeometry, CauseLayout, CauseNodeLike, CausePlace, CauseStatus } from './root-cause.ts';
export { ledgerApplyUndo, ledgerTotals, ledgerUndo, ledgerUndoable } from './ledger.ts';
export type { LedgerChangeLike } from './ledger.ts';
export { formatRecapSpan, RECAP_CHART, recapCounts, recapCurve } from './recap.ts';
export type { RecapEventLike, RecapStatus } from './recap.ts';
export { autoPlace, scheduleRowHeight, scheduleShareHigh, sessionUsage } from './schedule.ts';
export type { ScheduleSessionLike, ScheduleTaskLike } from './schedule.ts';
export { KPI_CHART, kpiArea, kpiDayAt, kpiDays, kpiLine, kpiPoints, kpiTicks } from './kpi.ts';
export { breakdownLargest, breakdownShares, breakdownStack, breakdownTicks } from './breakdown.ts';
export type { BreakdownPart } from './breakdown.ts';
export { usageAverage, usageDays, usageShare, usageTone } from './usage.ts';
export type { UsageDay, UsageTone } from './usage.ts';
export { experimentBars, experimentLift } from './experiment.ts';
export { contextLayout, contextLevel, squarify } from './context-map.ts';
export type { ContextPartLike, MapRect } from './context-map.ts';
export { curvePath, fallbackMarks, fallbackOutcome, formatFallbackCost, formatFallbackTime } from './fallback.ts';
export type { FallbackModelLike, FallbackStatus } from './fallback.ts';
export { cellCount, cellRange, historyPush, historyRedo, historyStart, historyUndo, inCellRange, moveCell, nextSort, parseDateCell, parseTsv, pasteCells, sortRows, toTsv } from './data-table.ts';
export type { CellPos, CellRange, History, SortDirection } from './data-table.ts';
export { billingDiscount, billingMissing, billingTotals, formatBillingAmount } from './billing.ts';
export type { BillingLineLike, BillingRepeat, BillingTiming, BillingTotals } from './billing.ts';
export { PROJECT_STATUSES, projectCounts, projectOpen, projectRing } from './project.ts';
export type { ProjectStatus, RingSegment } from './project.ts';
export { DATE_RANGE_PRESETS, dateRangeComparison, dateRangeDays, dateRangePick, dateRangePreset, dateRangePresetOf, formatDateRange } from './date-range.ts';
export type { DateRangeCompare, DateRangePreset, DayRangeLike } from './date-range.ts';
export { addTags, looksLikeEmail, splitTags, tagIndex } from './tags.ts';
export type { TagsAdded } from './tags.ts';
export { clearFilterField, filterChips, filterCount, filterFieldChips, filterFieldCount, filterRowKey, filterRows, matchesFilters, matchFilterLabels, sameFilters, toggleFilter } from './filters.ts';
export type { FilterFieldChip, FilterFieldLike, FilterGroupLike, FilterOperator, FilterOptionLike, FilterRow, FilterValue } from './filters.ts';
export { guideGroupDone, guideOpenGroup, guideProgress, guideTaskStates, nextStep, stepsDone, tipsShown, toggleId } from './onboarding.ts';
export type { GuideTaskState, OnboardingGroupLike, OnboardingStepLike } from './onboarding.ts';
export { addressProblem, integrationGroups, integrationInFocus, integrationMove, maskKey, settingsChanged, suggestAddress } from './integrations.ts';
export type { AddressProblem, IntegrationLike } from './integrations.ts';
export { filledInvites, freeSlug, inviteNames, nameFromEmail, seatPrice, slugify, slugProblem } from './stepper-form.ts';
export type { InviteLike, SlugProblem } from './stepper-form.ts';
export { acceptsFile, fileProblem, formatFileSize, megabytes, secondsLeft, uploadCounts, uploadPercent } from './uploads.ts';
export type { FileProblem, UploadCounts, UploadLike, UploadStatus } from './uploads.ts';
export { commentsInTab, editsWaiting, insertMention, mentionMatches, mentionMove, mentionOptions, mentionQuery, parseEditCommand } from './comments.ts';
export type { CommentsTab, MentionQuery, PanelCommentLike } from './comments.ts';
export { noticePosition, noticesBehind, setupProgress, toggleReaction } from './people.ts';
export type { ReactionLike } from './people.ts';
export { agentTerminalState, changePreviewCount, changesetCount, changesetFileCount, decideHunk, guardrailCounts, guardrailHitsShown, injectionWarningNext, leaveChangeRecord, markGuardrailHit, policyBlockNext, preflightSummary, rejectUndecidedHunks, TRUST_LEVELS, trustLevelChanges, trustLevelEnabled, trustLevelKeyTarget, trustLevelWarns } from './safety.ts';
export type { AgentTerminalState, ChangePreviewCount, ChangeRecordLike, ChangesetCount, ChangesetFileCount, ChangesetFileLike, ChangesetHunkLike, GuardrailAction, GuardrailFilter, GuardrailHitLike, HunkVerdict, InjectionWarningStatus, PolicyBlockStatus, PreflightCheckLike, PreflightStatus, PreflightSummary, TerminalCommandLike, TerminalCommandStatus, TrustActionLike, TrustLevel, TrustRisk } from './safety.ts';
export { filterLogs, LOG_LEVELS, logCounts, logKeyTarget, logLinesSince, logMatches, logText } from './logs.ts';
export type { LogFilter, LogLevel, LogLineLike } from './logs.ts';
export { replayClock, replayFraction, replayMinutes, replayStepAt, replayWait, replayWindow } from './replay.ts';
export type { ReplayStepKind, ReplayStepLike } from './replay.ts';
export { retryDelay, retryPositions, retryState } from './retries.ts';
export type { RetryAttemptLike, RetryAttemptStatus, RetryState } from './retries.ts';
export { countTo, estimateCredits, formatRoughTime, formatTokenAmount } from './estimate.ts';
export { formatTokenPace, tokenBudgetOrder, tokenBudgetPace, tokenBudgetPast, tokenBudgetPercent, tokenBudgetState, tokenBudgetTeams } from './token-budget.ts';
export type { TokenBudgetItemLike, TokenBudgetState } from './token-budget.ts';
export { evalChange, evalMetricPasses, evalPasses, formatEvalDelta } from './eval-scorecard.ts';
export type { EvalMetricLike, EvalStatus } from './eval-scorecard.ts';
export { evalCompareCounts, evalCompareShows, evalVerdict } from './eval-compare.ts';
export type { EvalCompareCaseLike, EvalCompareFilter, EvalVerdict } from './eval-compare.ts';
export { promptDiff, promptPicks, promptScoreBars, promptScoreChange } from './prompt-versions.ts';
export type { PromptDiff, PromptDiffPart } from './prompt-versions.ts';
export { formatRunCost, promptLines, promptMissing, tokensPerSecond } from './prompt-run.ts';
export type { PromptPiece, PromptRunStatus } from './prompt-run.ts';
export { agentTakesWork, automationLinkState, automationStepStates, galleryShows, runStepStates, sameToolSettings, textCount, toolChangesData, toolMatches } from './agent-setup.ts';
export type { AgentStatus, AutomationStepState, RunStepState, ToolGrant, ToolScope, ToolSettings } from './agent-setup.ts';
export { WORKFLOW_STEP, attachWorkflowDrag, sameLayout, workflowDrag, workflowLabelAt, workflowLayout, workflowLinkState, workflowPath, workflowRoute } from './workflow.ts';
export type { WorkflowDragHandlers, WorkflowLayoutOptions, WorkflowLinkLike, WorkflowLinkState, WorkflowPosition, WorkflowStepState } from './workflow.ts';
