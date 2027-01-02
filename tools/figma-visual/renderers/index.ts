import { renderAlert } from './alert';
import { renderAccordion } from './accordion';
import { renderAgentMonitor } from './agent-monitor';
import { renderAgentPlan } from './agent-plan';
import { renderAgentSteering } from './agent-steering';
import { renderPlanVsActual } from './plan-vs-actual';
import { renderAgentCheckpoints } from './agent-checkpoints';
import { renderAgentTrail } from './agent-trail';
import { renderAIAnswer } from './ai-answer';
import { renderAIChatComposer, renderAIChatComposerToken } from './ai-chat-composer';
import { renderAITrace, renderAITraceContent } from './ai-trace';
import { renderAlertDialog } from './alert-dialog';
import { renderAspectRatio } from './aspect-ratio';
import { renderApprovalCard } from './approval-card';
import { renderApprovalGates } from './approval-gates';
import { renderAutonomyDial } from './autonomy-dial';
import { renderDecisionInbox } from './decision-inbox';
import { renderReviewCenter } from './review-center';
import { renderAttachment } from './attachment';
import { renderAvatar, renderAvatarGroup, renderStatusBadge } from './avatar';
import { renderBadge } from './badge';
import { renderBadgeTint } from './badge-tint';
import { renderBreadcrumb } from './breadcrumb';
import { renderButton } from './button';
import { renderButtonGroup, renderButtonGroupItem } from './button-group';
import { renderCalendar, renderCalendarDay, renderCalendarNavigation } from './calendar';
import { renderCard } from './card';
import { renderCheckbox, renderCheckboxCard, renderCheckboxField } from './checkbox';
import { renderCitedAnswer } from './cited-answer';
import { renderCombobox } from './combobox';
import { renderContextMenu } from './context-menu';
import { renderContextWindow } from './context-window';
import { renderConversationList } from './conversation-list';
import { renderDatePicker } from './date-picker';
import { renderDecisionCard } from './decision-card';
import { renderCollapsible } from './collapsible';
import { renderDialog } from './dialog';
import { renderDiff, renderDiffLine } from './diff';
import { renderDrawer } from './drawer';
import { renderDropdownMenu } from './dropdown-menu';
import { renderEmpty } from './empty';
import { renderField, renderFieldGroup, renderFieldLabel, renderFieldSeparator, renderFieldSet } from './field';
import { renderFileIcon } from './file-icon';
import { renderHoverCard } from './hover-card';
import { renderInlineDiff } from './inline-diff';
import { renderEmailDraft } from './email-draft';
import { renderInput } from './input';
import { renderItem } from './item';
import { renderMemoryPanel } from './memory-panel';
import { renderMessage } from './message';
import { renderMessageActions } from './message-actions';
import { renderMessageScroller } from './message-scroller';
import { renderModelPicker } from './model-picker';
import { renderBubble } from './bubble';
import { renderCarousel } from './carousel';
import { renderChart } from './chart';
import { renderParallelAttempts } from './parallel-attempts';
import { renderAgentHandoff } from './agent-handoff';
import { renderAgentInbox } from './agent-inbox';
import { renderAgentFleet } from './agent-fleet';
import { renderAgentQueue } from './agent-queue';
import { renderAgentLanes } from './agent-lanes';
import { renderFanoutGrid } from './fanout-grid';
import { renderDelegateBoard } from './delegate-board';
import { renderCollaborationStream } from './collaboration-stream';
import { renderAgentCursors } from './agent-cursors';
import { renderAgentFindings } from './agent-findings';
import { renderAgentTree } from './agent-tree';
import { renderAgentGraph } from './agent-graph';
import { renderConflictRadar } from './conflict-radar';
import { renderToolAccessMap } from './tool-access-map';
import { renderTraceWaterfall } from './trace-waterfall';
import { renderCostWaterfall } from './cost-waterfall';
import { renderContextMap } from './context-map';
import { renderFallbackChain } from './fallback-chain';
import { renderRunningNow } from './running-now';
import { renderSmartRecommendation } from './smart-recommendation';
import { renderUsageBar } from './usage-bar';
import { renderWritingAssistant } from './writing-assistant';
import { renderSidebar } from './sidebar';
import { renderCommand } from './command';
import { renderMenubar } from './menubar';
import { renderNavigationMenu } from './navigation-menu';
import { renderTable } from './table';
import { renderInputGroupDropdown } from './input-group-dropdown';
import { renderInputOTP, renderOTPSlot } from './input-otp';
import { renderKbd, renderKbdGroup } from './kbd';
import { renderMarker } from './marker';
import { renderPagination } from './pagination';
import { renderPermissionRequest } from './permission-request';
import { renderPopover } from './popover';
import { renderPromptLibrary } from './prompt-library';
import { renderProgress, renderProgressCircle } from './progress';
import { renderRadio, renderRadioCard } from './radio';
import { renderSelect, renderSelectItem } from './select';
import { renderSeparator } from './separator';
import { renderSheet } from './sheet';
import { renderSlider, renderSliderThumb, renderSliderVariants } from './slider';
import { renderSonner } from './sonner';
import { renderSpinner } from './spinner';
import { renderStepper } from './stepper';
import { renderSwitch } from './switch';
import { renderTabsList, renderTabsTrigger } from './tabs';
import { renderTextarea } from './textarea';
import { renderThinkingLoader } from './thinking-loader';
import { renderThinkingState } from './thinking-state';
import { renderToggle } from './toggle';
import { renderToolCall } from './tool-call';
import { renderToggleGroup } from './toggle-group';
import { renderTooltip } from './tooltip';
import type { Renderer } from './types';
import { renderDecisionTree } from './decision-tree';
import { renderJudgeBracket } from './judge-bracket';
import { renderRootCauseTree } from './root-cause-tree';
import { renderAgentLedger } from './agent-ledger';
import { renderAgentRecap } from './agent-recap';
import { renderAwaySummary } from './away-summary';
import { renderKpiChart } from './kpi-chart';
import { renderBreakdownChart } from './breakdown-chart';
import { renderCommentThread } from './comment-thread';
import { renderCommentsPanel } from './comments-panel';
import { renderNotificationStack } from './notification-stack';
import { renderProfileMenu } from './profile-menu';
import { renderReactionBar } from './reaction-bar';
import { renderPreflightChecks } from './preflight-checks';
import { renderPolicyBlock } from './policy-block';
import { renderGuardrailHits } from './guardrail-hits';
import { renderInjectionWarning } from './injection-warning';
import { renderChangePreview } from './change-preview';
import { renderAgentTerminal } from './agent-terminal';
import { renderRunLogs } from './run-logs';
import { renderSessionReplay } from './session-replay';
import { renderRetryTimeline } from './retry-timeline';
import { renderPromptPlayground } from './prompt-playground';
import { renderPromptVersions } from './prompt-versions';
import { renderEvalCompare } from './eval-compare';
import { renderEvalScorecard } from './eval-scorecard';
import { renderTokenBudget } from './token-budget';
import { renderCostEstimate } from './cost-estimate';
import { renderAgentBuilder } from './agent-builder';
import { renderToolCatalog } from './tool-catalog';
import { renderMcpServers } from './mcp-servers';
import { renderAutomationCard } from './automation-card';
import { renderExtractedFields } from './extracted-fields';
import { renderAIColumn } from './ai-column';
import { renderBrowserFrame } from './browser-frame';
import { renderResearchProgress } from './research-progress';
import { renderResponseVariants } from './response-variants';
import { renderArtifactPanel } from './artifact-panel';
import { renderSourceViewer } from './source-viewer';
import { renderPinnedContext } from './pinned-context';
import { renderAgentDock } from './agent-dock';
import { renderBulkGeneration } from './bulk-generation';
import { renderNLFilter } from './nl-filter';
import { renderWorkflowCanvas } from './workflow-canvas';
import { renderAgentCard } from './agent-card';
import { renderAgentGallery } from './agent-gallery';
import { renderChangesetReview } from './changeset-review';
import { renderTrustLevels } from './trust-levels';
import { renderCompactBreakdown } from './compact-breakdown';
import { renderChangeSummary } from './change-summary';
import { renderUsageMeter } from './usage-meter';
import { renderProjectCard } from './project-card';
import { renderBillingSchedule } from './billing-schedule';
import { renderBranchSwitcher } from './branch-switcher';
import { renderMentionMenu } from './mention-menu';
import { renderVoiceInput } from './voice-input';
import { renderWelcomeScreen } from './welcome-screen';
import { renderDataTable } from './data-table';
import { renderDateRangePicker } from './date-range-picker';
import { renderFilterBar } from './filter-bar';
import { renderFilterChip } from './filter-chip';
import { renderTagInput } from './tag-input';
import { renderProgressTracker } from './progress-tracker';
import { renderSetupGuide } from './setup-guide';
import { renderTipsPanel } from './tips-panel';
import { renderStepperForm } from './stepper-form';
import { renderDropzone } from './dropzone';
import { renderIntegrationPicker } from './integration-picker';
import { renderIntegrationSettings } from './integration-settings';
import { renderExperimentCard } from './experiment-card';
import { renderScheduledRuns } from './scheduled-runs';

// One renderer per component folder in ../references.
export const renderers: Record<string, Renderer> = {
  accordion: renderAccordion,
  'ai-answer': renderAIAnswer,
  'ai-chat-composer': renderAIChatComposer,
  'ai-chat-composer-column': renderAIChatComposer,
  'ai-chat-composer-token': renderAIChatComposerToken,
  'ai-trace': renderAITrace,
  'ai-trace-content': renderAITraceContent,
  alert: renderAlert,
  'alert-dialog': renderAlertDialog,
  'aspect-ratio': renderAspectRatio,
  'approval-card': renderApprovalCard,
  'approval-gates': renderApprovalGates,
  'autonomy-dial': renderAutonomyDial,
  'decision-inbox': renderDecisionInbox,
  'review-center': renderReviewCenter,
  attachment: renderAttachment,
  'attachment-card': renderAttachment,
  avatar: renderAvatar,
  'avatar-group': renderAvatarGroup,
  badge: renderBadge,
  'badge-tint': renderBadgeTint,
  breadcrumb: renderBreadcrumb,
  button: renderButton,
  'button-group': renderButtonGroup,
  'button-group-item': renderButtonGroupItem,
  calendar: renderCalendar,
  'calendar-day': renderCalendarDay,
  'calendar-navigation': renderCalendarNavigation,
  card: renderCard,
  checkbox: renderCheckbox,
  'cited-answer': renderCitedAnswer,
  'checkbox-card': renderCheckboxCard,
  'checkbox-field': renderCheckboxField,
  combobox: renderCombobox,
  command: renderCommand,
  'context-menu': renderContextMenu,
  'context-window': renderContextWindow,
  'conversation-list': renderConversationList,
  'date-picker': renderDatePicker,
  'decision-card': renderDecisionCard,
  collapsible: renderCollapsible,
  dialog: renderDialog,
  diff: renderDiff,
  'diff-line': renderDiffLine,
  drawer: renderDrawer,
  'dropdown-menu': renderDropdownMenu,
  empty: renderEmpty,
  field: renderField,
  'field-group': renderFieldGroup,
  'field-label': renderFieldLabel,
  'field-separator': renderFieldSeparator,
  'field-set': renderFieldSet,
  'file-icon': renderFileIcon,
  'hover-card': renderHoverCard,
  'email-draft': renderEmailDraft,
  'inline-diff': renderInlineDiff,
  input: renderInput,
  'input-group-dropdown': renderInputGroupDropdown,
  'input-otp': renderInputOTP,
  item: renderItem,
  'memory-panel': renderMemoryPanel,
  'agent-monitor': renderAgentMonitor,
  'agent-plan': renderAgentPlan,
  'agent-steering': renderAgentSteering,
  'plan-vs-actual': renderPlanVsActual,
  'agent-checkpoints': renderAgentCheckpoints,
  'agent-trail': renderAgentTrail,
  message: renderMessage,
  'message-actions': renderMessageActions,
  'message-scroller': renderMessageScroller,
  'model-picker': renderModelPicker,
  bubble: renderBubble,
  carousel: renderCarousel,
  chart: renderChart,
  menubar: renderMenubar,
  'navigation-menu': renderNavigationMenu,
  'otp-slot': renderOTPSlot,
  kbd: renderKbd,
  'kbd-group': renderKbdGroup,
  marker: renderMarker,
  pagination: renderPagination,
  'permission-request': renderPermissionRequest,
  popover: renderPopover,
  'prompt-library': renderPromptLibrary,
  progress: renderProgress,
  'progress-circle': renderProgressCircle,
  radio: renderRadio,
  'radio-card': renderRadioCard,
  select: renderSelect,
  'parallel-attempts': renderParallelAttempts,
  'agent-handoff': renderAgentHandoff,
  'agent-inbox': renderAgentInbox,
  'agent-fleet': renderAgentFleet,
  'agent-queue': renderAgentQueue,
  'agent-lanes': renderAgentLanes,
  'fanout-grid': renderFanoutGrid,
  'delegate-board': renderDelegateBoard,
  'collaboration-stream': renderCollaborationStream,
  'agent-cursors': renderAgentCursors,
  'agent-findings': renderAgentFindings,
  'agent-tree': renderAgentTree,
  'agent-graph': renderAgentGraph,
  'conflict-radar': renderConflictRadar,
  'tool-access-map': renderToolAccessMap,
  'trace-waterfall': renderTraceWaterfall,
  'cost-waterfall': renderCostWaterfall,
  'context-map': renderContextMap,
  'fallback-chain': renderFallbackChain,
  'agent-ledger': renderAgentLedger,
  'agent-recap': renderAgentRecap,
  'away-summary': renderAwaySummary,
  'kpi-chart': renderKpiChart,
  'breakdown-chart': renderBreakdownChart,
  'comment-thread': renderCommentThread,
  'comments-panel': renderCommentsPanel,
  'notification-stack': renderNotificationStack,
  'profile-menu': renderProfileMenu,
  'reaction-bar': renderReactionBar,
  'preflight-checks': renderPreflightChecks,
  'policy-block': renderPolicyBlock,
  'guardrail-hits': renderGuardrailHits,
  'injection-warning': renderInjectionWarning,
  'change-preview': renderChangePreview,
  'agent-terminal': renderAgentTerminal,
  'run-logs': renderRunLogs,
  'session-replay': renderSessionReplay,
  'retry-timeline': renderRetryTimeline,
  'prompt-playground': renderPromptPlayground,
  'prompt-versions': renderPromptVersions,
  'eval-compare': renderEvalCompare,
  'eval-scorecard': renderEvalScorecard,
  'token-budget': renderTokenBudget,
  'cost-estimate': renderCostEstimate,
  'agent-builder': renderAgentBuilder,
  'tool-catalog': renderToolCatalog,
  'mcp-servers': renderMcpServers,
  'automation-card': renderAutomationCard,
  'extracted-fields': renderExtractedFields,
  'ai-column': renderAIColumn,
  'browser-frame': renderBrowserFrame,
  'research-progress': renderResearchProgress,
  'response-variants': renderResponseVariants,
  'artifact-panel': renderArtifactPanel,
  'source-viewer': renderSourceViewer,
  'pinned-context': renderPinnedContext,
  'agent-dock': renderAgentDock,
  'bulk-generation': renderBulkGeneration,
  'nl-filter': renderNLFilter,
  'workflow-canvas': renderWorkflowCanvas,
  'agent-card': renderAgentCard,
  'agent-gallery': renderAgentGallery,
  'changeset-review': renderChangesetReview,
  'trust-levels': renderTrustLevels,
  'compact-breakdown': renderCompactBreakdown,
  'change-summary': renderChangeSummary,
  'usage-meter': renderUsageMeter,
  'project-card': renderProjectCard,
  'billing-schedule': renderBillingSchedule,
  'branch-switcher': renderBranchSwitcher,
  'mention-menu': renderMentionMenu,
  'voice-input': renderVoiceInput,
  'welcome-screen': renderWelcomeScreen,
  'data-table': renderDataTable,
  'date-range-picker': renderDateRangePicker,
  'filter-bar': renderFilterBar,
  'filter-chip': renderFilterChip,
  'tag-input': renderTagInput,
  'progress-tracker': renderProgressTracker,
  'setup-guide': renderSetupGuide,
  'tips-panel': renderTipsPanel,
  'stepper-form': renderStepperForm,
  dropzone: renderDropzone,
  'integration-picker': renderIntegrationPicker,
  'integration-settings': renderIntegrationSettings,
  'experiment-card': renderExperimentCard,
  'scheduled-runs': renderScheduledRuns,
  'decision-tree': renderDecisionTree,
  'judge-bracket': renderJudgeBracket,
  'root-cause-tree': renderRootCauseTree,
  'running-now': renderRunningNow,
  'smart-recommendation': renderSmartRecommendation,
  'select-item': renderSelectItem,
  separator: renderSeparator,
  sheet: renderSheet,
  sidebar: renderSidebar,
  slider: renderSlider,
  'slider-thumb': renderSliderThumb,
  'slider-variants': renderSliderVariants,
  sonner: renderSonner,
  spinner: renderSpinner,
  stepper: renderStepper,
  'status-badge': renderStatusBadge,
  switch: renderSwitch,
  table: renderTable,
  'tabs-list': renderTabsList,
  'tabs-trigger': renderTabsTrigger,
  textarea: renderTextarea,
  'thinking-loader': renderThinkingLoader,
  'thinking-state': renderThinkingState,
  toggle: renderToggle,
  'toggle-group': renderToggleGroup,
  'tool-call': renderToolCall,
  tooltip: renderTooltip,
  'usage-bar': renderUsageBar,
  'writing-assistant': renderWritingAssistant,
};
