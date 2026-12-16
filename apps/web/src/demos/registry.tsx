// No 'use client' — this module only aggregates references to client demo
// components (each demo file carries its own 'use client') plus code strings.
// Keeping it server-importable lets the server-rendered docs page read demo
// metadata and render demos inline within the MDX body.
//
// The code strings live in `*.code.ts` files without 'use client'. An export
// of a 'use client' file reaches the server as a client reference, not as a
// string, so the server could not highlight it.

import type { ComponentType } from 'react';

// ── Charts ──────────────────────────────────────────────────────────────────
import { LineChartDefault, LineChartMultiple, LineChartTime } from './line-chart';
import { LineChartDefaultCode, LineChartMultipleCode, LineChartTimeCode } from './line-chart.code';
import {
  AreaChartCategories,
  AreaChartDefault,
  AreaChartFillOpacity,
  AreaChartFills,
  AreaChartStacked,
} from './area-chart';
import {
  AreaChartCategoriesCode,
  AreaChartDefaultCode,
  AreaChartFillOpacityCode,
  AreaChartFillsCode,
  AreaChartStackedCode,
} from './area-chart.code';
import {
  BarChartDefault,
  BarChartFills,
  BarChartGrouped,
  BarChartHorizontal,
  BarChartStacked,
  BarChartValueLabels,
} from './bar-chart';
import {
  BarChartDefaultCode,
  BarChartFillsCode,
  BarChartGroupedCode,
  BarChartHorizontalCode,
  BarChartStackedCode,
  BarChartValueLabelsCode,
} from './bar-chart.code';
import { SparklineDefault, SparklineArea } from './sparkline';
import { SparklineDefaultCode, SparklineAreaCode } from './sparkline.code';
import { PieChartDefault, PieChartDonut, PieChartHalf } from './pie-chart';
import { PieChartDefaultCode, PieChartDonutCode, PieChartHalfCode } from './pie-chart.code';
import { RadialBarChartDefault, RadialBarChartGauge } from './radial-bar-chart';
import { RadialBarChartDefaultCode, RadialBarChartGaugeCode } from './radial-bar-chart.code';
import { TreemapDefault, TreemapBare } from './treemap';
import { TreemapDefaultCode, TreemapBareCode } from './treemap.code';
import { FunnelChartDefault, FunnelChartBare } from './funnel-chart';
import { FunnelChartDefaultCode, FunnelChartBareCode } from './funnel-chart.code';
import { RadarChartDefault, RadarChartSingle } from './radar-chart';
import { RadarChartDefaultCode, RadarChartSingleCode } from './radar-chart.code';
import { SankeyDefault, SankeyStages } from './sankey';
import { SankeyDefaultCode, SankeyStagesCode } from './sankey.code';

export interface Demo {
  name: string;
  title: string;
  description?: string;
  component: ComponentType;
  code: string;
}

// ── Button ──────────────────────────────────────────────────────────────────
import {
  ButtonDefault,
  ButtonVariants,
  ButtonSizes,
  ButtonDisabled,
  ButtonWithIcon,
  ButtonAsLink,
} from './button';
import {
  ButtonDefaultCode,
  ButtonVariantsCode,
  ButtonSizesCode,
  ButtonDisabledCode,
  ButtonWithIconCode,
  ButtonAsLinkCode,
} from './button.code';

// ── Icon Button ─────────────────────────────────────────────────────────────
import {
  IconButtonUsage,
  IconButtonVariants,
  IconButtonSizes,
  IconButtonDisabled,
  IconButtonCount,
} from './icon-button';
import {
  IconButtonUsageCode,
  IconButtonVariantsCode,
  IconButtonSizesCode,
  IconButtonDisabledCode,
  IconButtonCountCode,
} from './icon-button.code';

// ── Input ───────────────────────────────────────────────────────────────────
import { InputDefault, InputSizes, InputAdornments, InputDisabled } from './input';
import {
  InputDefaultCode,
  InputSizesCode,
  InputAdornmentsCode,
  InputDisabledCode,
} from './input.code';

// ── Badge ───────────────────────────────────────────────────────────────────
import { BadgeDefault, BadgeVariants, BadgeSizes, BadgeWithIcon, BadgeStatus } from './badge';
import {
  BadgeDefaultCode,
  BadgeVariantsCode,
  BadgeSizesCode,
  BadgeWithIconCode,
  BadgeStatusCode,
} from './badge.code';

// ── Card ────────────────────────────────────────────────────────────────────
import { CardDefault, CardVariants, CardStructured, CardWithAction, CardNoDividers } from './card';
import {
  CardDefaultCode,
  CardVariantsCode,
  CardStructuredCode,
  CardWithActionCode,
  CardNoDividersCode,
} from './card.code';

// ── Dialog ──────────────────────────────────────────────────────────────────
import { DialogDefault, DialogWithForm } from './dialog';
import { DialogDefaultCode, DialogWithFormCode } from './dialog.code';

// ── Tabs ────────────────────────────────────────────────────────────────────
import { TabsDefault, TabsPill, TabsVertical, TabsDisabled } from './tabs';
import { TabsDefaultCode, TabsPillCode, TabsVerticalCode, TabsDisabledCode } from './tabs.code';

// ── Select ──────────────────────────────────────────────────────────────────
import { SelectDefault, SelectGrouped, SelectPosition, SelectSizes, SelectWidth } from './select';
import {
  SelectDefaultCode,
  SelectGroupedCode,
  SelectPositionCode,
  SelectSizesCode,
  SelectWidthCode,
} from './select.code';

// ── Checkbox ────────────────────────────────────────────────────────────────
import { CheckboxDefault, CheckboxIndeterminate } from './checkbox';
import { CheckboxDefaultCode, CheckboxIndeterminateCode } from './checkbox.code';

// ── Switch ──────────────────────────────────────────────────────────────────
import { SwitchDefault, SwitchDescription } from './switch';
import { SwitchDefaultCode, SwitchDescriptionCode } from './switch.code';

// ── Accordion ───────────────────────────────────────────────────────────────
import { AccordionDefault } from './accordion';
import { AccordionDefaultCode } from './accordion.code';

// ── Tooltip ─────────────────────────────────────────────────────────────────
import { TooltipDefault, TooltipPositions, TooltipNoArrow } from './tooltip';
import { TooltipDefaultCode, TooltipPositionsCode, TooltipNoArrowCode } from './tooltip.code';

// ── Slider ──────────────────────────────────────────────────────────────────
import { SliderDefault, SliderRange } from './slider';
import { SliderDefaultCode, SliderRangeCode } from './slider.code';

// ── Progress ────────────────────────────────────────────────────────────────
import { ProgressDefault, ProgressSizes } from './progress';
import { ProgressDefaultCode, ProgressSizesCode } from './progress.code';

// ── Separator ───────────────────────────────────────────────────────────────
import { SeparatorDefault } from './separator';
import { SeparatorDefaultCode } from './separator.code';

// ── Avatar ──────────────────────────────────────────────────────────────────
import { AvatarDefault, AvatarSizes, AvatarCustomFallback } from './avatar';
import { AvatarDefaultCode, AvatarSizesCode, AvatarCustomFallbackCode } from './avatar.code';

// ── Breadcrumb ──────────────────────────────────────────────────────────────
import { BreadcrumbDefault, BreadcrumbCustomSeparator, BreadcrumbCollapsed } from './breadcrumb';
import {
  BreadcrumbDefaultCode,
  BreadcrumbCustomSeparatorCode,
  BreadcrumbCollapsedCode,
} from './breadcrumb.code';

// ── Calendar ────────────────────────────────────────────────────────────────
import { CalendarDefault, CalendarBounded, CalendarMondayStart } from './calendar';
import { CalendarDefaultCode, CalendarBoundedCode, CalendarMondayStartCode } from './calendar.code';

// ── DatePicker ──────────────────────────────────────────────────────────────
import { DatePickerDefault, DatePickerBounded, DatePickerDisabled } from './date-picker';
import {
  DatePickerDefaultCode,
  DatePickerBoundedCode,
  DatePickerDisabledCode,
} from './date-picker.code';

// ── DateRangePicker ─────────────────────────────────────────────────────────
import { DateRangePickerDefault, DateRangePickerBounded } from './date-range-picker';
import { DateRangePickerDefaultCode, DateRangePickerBoundedCode } from './date-range-picker.code';

// ── Drawer ──────────────────────────────────────────────────────────────────
import { DrawerDefault, DrawerSides } from './drawer';
import { DrawerDefaultCode, DrawerSidesCode } from './drawer.code';

// ── Navigation Menu ─────────────────────────────────────────────────────────
import { NavigationMenuDefault } from './navigation-menu';
import { NavigationMenuDefaultCode } from './navigation-menu.code';

// ── Pagination ──────────────────────────────────────────────────────────────
import { PaginationDefault, PaginationDisabled } from './pagination';
import { PaginationDefaultCode, PaginationDisabledCode } from './pagination.code';

// ── Spinner ─────────────────────────────────────────────────────────────────
import { SpinnerDefault } from './spinner';
import { SpinnerDefaultCode } from './spinner.code';

// ── Skeleton ────────────────────────────────────────────────────────────────
import { SkeletonDefault } from './skeleton';
import { SkeletonDefaultCode } from './skeleton.code';

// ── Textarea ────────────────────────────────────────────────────────────────
import { TextareaDefault } from './textarea';
import { TextareaDefaultCode } from './textarea.code';

// ── Toggle ──────────────────────────────────────────────────────────────────
import { ToggleDefault } from './toggle';
import { ToggleDefaultCode } from './toggle.code';

// ── Popover ─────────────────────────────────────────────────────────────────
import { PopoverDefault, PopoverWithArrow, PopoverPositions, PopoverWithForm } from './popover';
import {
  PopoverDefaultCode,
  PopoverWithArrowCode,
  PopoverPositionsCode,
  PopoverWithFormCode,
} from './popover.code';

// ── Preview Card ────────────────────────────────────────────────────────────
import { PreviewCardDefault, PreviewCardDelay, PreviewCardPlacement } from './preview-card';
import {
  PreviewCardDefaultCode,
  PreviewCardDelayCode,
  PreviewCardPlacementCode,
} from './preview-card.code';

// ── Menu ────────────────────────────────────────────────────────────────────
import { MenuDefault, MenuGrouped, MenuCheckboxes, MenuRadios, MenuSubmenu } from './menu';
import {
  MenuDefaultCode,
  MenuGroupedCode,
  MenuCheckboxesCode,
  MenuRadiosCode,
  MenuSubmenuCode,
} from './menu.code';

// ── Radio Group ─────────────────────────────────────────────────────────────
import { RadioGroupDefault } from './radio-group';
import { RadioGroupDefaultCode } from './radio-group.code';

// ── Alert Dialog ────────────────────────────────────────────────────────────
import { AlertDialogDefault } from './alert-dialog';
import { AlertDialogDefaultCode } from './alert-dialog.code';

// ── Collapsible ─────────────────────────────────────────────────────────────
import { CollapsibleDefault, CollapsibleIndicator } from './collapsible';
import { CollapsibleDefaultCode, CollapsibleIndicatorCode } from './collapsible.code';

// ── Shimmer ─────────────────────────────────────────────────────────────────
import { ShimmerDefault, ShimmerDuration, ShimmerOnce } from './shimmer';
import { ShimmerDefaultCode, ShimmerDurationCode, ShimmerOnceCode } from './shimmer.code';

// ── Prompt Input ────────────────────────────────────────────────────────────
import { PromptInputControlled, PromptInputDefault, PromptInputStatuses } from './prompt-input';
import {
  PromptInputControlledCode,
  PromptInputDefaultCode,
  PromptInputStatusesCode,
} from './prompt-input.code';

// ── Suggestion ──────────────────────────────────────────────────────────────
import { SuggestionDefault, SuggestionWithPromptInput, SuggestionWrap } from './suggestion';
import {
  SuggestionDefaultCode,
  SuggestionWithPromptInputCode,
  SuggestionWrapCode,
} from './suggestion.code';

// ── Trace ───────────────────────────────────────────────────────────────────
import {
  TraceBody,
  TraceCustomIcon,
  TraceDefault,
  TraceError,
  TraceLive,
  TraceNested,
  TraceSteps,
  TraceSummary,
} from './trace';
import {
  TraceBodyCode,
  TraceCustomIconCode,
  TraceDefaultCode,
  TraceErrorCode,
  TraceLiveCode,
  TraceNestedCode,
  TraceStepsCode,
  TraceSummaryCode,
} from './trace.code';

// ── Chat ────────────────────────────────────────────────────────────────────
import { ChatDefault, ChatEmpty, ChatLayout, ChatNoAutoScroll } from './chat';
import { ChatDefaultCode, ChatEmptyCode, ChatLayoutCode, ChatNoAutoScrollCode } from './chat.code';
// ── Message ─────────────────────────────────────────────────────────────────
import {
  MessageActionsDemo,
  MessageAnimate,
  MessageAvatarDemo,
  MessageConversation,
  MessageDefault,
  MessageProse,
  MessageReveal,
  MessageRtl,
} from './message';
import {
  MessageActionsCode,
  MessageAnimateCode,
  MessageAvatarCode,
  MessageConversationCode,
  MessageDefaultCode,
  MessageProseCode,
  MessageRevealCode,
  MessageRtlCode,
} from './message.code';
// ── Tool ────────────────────────────────────────────────────────────────────
import {
  ToolApproval,
  ToolCustomOutput,
  ToolDefault,
  ToolError,
  ToolLive,
  ToolStates,
  ToolTitle,
} from './tool';
import {
  ToolApprovalCode,
  ToolCustomOutputCode,
  ToolDefaultCode,
  ToolErrorCode,
  ToolLiveCode,
  ToolStatesCode,
  ToolTitleCode,
} from './tool.code';

// ── Terminal ────────────────────────────────────────────────────────────────
import { TerminalDefault, TerminalError, TerminalLong } from './terminal';
import { TerminalDefaultCode, TerminalErrorCode, TerminalLongCode } from './terminal.code';
// ── Stack Trace ─────────────────────────────────────────────────────────────
import { StackTraceBrowser, StackTraceDefault } from './stack-trace';
import { StackTraceBrowserCode, StackTraceDefaultCode } from './stack-trace.code';
// ── Test Results ────────────────────────────────────────────────────────────
import { TestResultsDefault, TestResultsFailing, TestResultsRunning } from './test-results';
import {
  TestResultsDefaultCode,
  TestResultsFailingCode,
  TestResultsRunningCode,
} from './test-results.code';

// ── Confirmation ────────────────────────────────────────────────────────────
import { ConfirmationDefault } from './confirmation';
import { ConfirmationDefaultCode } from './confirmation.code';
// ── Reasoning ───────────────────────────────────────────────────────────────
import {
  ReasoningDefault,
  ReasoningDuration,
  ReasoningLabels,
  ReasoningMaxHeight,
} from './reasoning';
import {
  ReasoningDefaultCode,
  ReasoningDurationCode,
  ReasoningLabelsCode,
  ReasoningMaxHeightCode,
} from './reasoning.code';

// ── Sources ─────────────────────────────────────────────────────────────────
import { SourcesDefault, SourcesHost, SourcesIcons } from './sources';
import { SourcesDefaultCode, SourcesHostCode, SourcesIconsCode } from './sources.code';

// ── Chain of Thought ────────────────────────────────────────────────────────
import {
  ChainOfThoughtCustomIcon,
  ChainOfThoughtDefault,
  ChainOfThoughtSummary,
} from './chain-of-thought';
import {
  ChainOfThoughtCustomIconCode,
  ChainOfThoughtDefaultCode,
  ChainOfThoughtSummaryCode,
} from './chain-of-thought.code';

// ── Inline Citation ─────────────────────────────────────────────────────────
import { InlineCitationDefault, InlineCitationNumbers } from './inline-citation';
import { InlineCitationDefaultCode, InlineCitationNumbersCode } from './inline-citation.code';

// ── Context ─────────────────────────────────────────────────────────────────
import { ContextDefault, ContextLevels, ContextToolbar } from './context';
import { ContextDefaultCode, ContextLevelsCode, ContextToolbarCode } from './context.code';
// ── File Tree ───────────────────────────────────────────────────────────────
import { FileTreeControlled, FileTreeDefault, FileTreeRtl, FileTreeWithCode } from './file-tree';
import {
  FileTreeControlledCode,
  FileTreeDefaultCode,
  FileTreeRtlCode,
  FileTreeWithCodeCode,
} from './file-tree.code';

// ── Checkpoint ──────────────────────────────────────────────────────────────
import { CheckpointDefault, CheckpointThread } from './checkpoint';
import { CheckpointDefaultCode, CheckpointThreadCode } from './checkpoint.code';

// ── Subagent ────────────────────────────────────────────────────────────────
import { SubagentDefault, SubagentError, SubagentLive, SubagentWithTools } from './subagent';
import {
  SubagentDefaultCode,
  SubagentErrorCode,
  SubagentLiveCode,
  SubagentWithToolsCode,
} from './subagent.code';
// ── Sidebar ─────────────────────────────────────────────────────────────────
import { SidebarControlled, SidebarDefault, SidebarWidths } from './sidebar';
import { SidebarControlledCode, SidebarDefaultCode, SidebarWidthsCode } from './sidebar.code';

// ── Task ────────────────────────────────────────────────────────────────────
import { TaskDefault, TaskError, TaskStates } from './task';
import { TaskDefaultCode, TaskErrorCode, TaskStatesCode } from './task.code';

// ── Plan ────────────────────────────────────────────────────────────────────
import { PlanDefault, PlanLabels, PlanStates, PlanStreaming } from './plan';
import { PlanDefaultCode, PlanLabelsCode, PlanStatesCode, PlanStreamingCode } from './plan.code';

// ── Queue ───────────────────────────────────────────────────────────────────
import { QueueDefault, QueueStatusChange } from './queue';
import { QueueDefaultCode, QueueStatusChangeCode } from './queue.code';

// ── Alert Banner ────────────────────────────────────────────────────────────
import { AlertBannerDefault } from './alert-banner';
import { AlertBannerDefaultCode } from './alert-banner.code';

// ── Kbd ─────────────────────────────────────────────────────────────────────
import { KbdDefault } from './kbd';
import { KbdDefaultCode } from './kbd.code';

// ── Code ────────────────────────────────────────────────────────────────────
import { CodeDefault } from './code';
import { CodeDefaultCode } from './code.code';

// ── Code Block ──────────────────────────────────────────────────────────────
import {
  CodeBlockDefault,
  CodeBlockDiff,
  CodeBlockHeader,
  CodeBlockHighlight,
  CodeBlockLineNumbers,
  CodeBlockMaxHeight,
  CodeBlockSmall,
  CodeBlockWrap,
} from './code-block';
import {
  CodeBlockDefaultCode,
  CodeBlockDiffCode,
  CodeBlockHeaderCode,
  CodeBlockHighlightCode,
  CodeBlockLineNumbersCode,
  CodeBlockMaxHeightCode,
  CodeBlockSmallCode,
  CodeBlockWrapCode,
} from './code-block.code';

// ── Table ───────────────────────────────────────────────────────────────────
import { TableDefault, TableDense, TableSortableHeaders, TableWithFooter } from './table';
import {
  TableDefaultCode,
  TableDenseCode,
  TableSortableHeadersCode,
  TableWithFooterCode,
} from './table.code';

// ── Data Table ──────────────────────────────────────────────────────────────
import { RowSelectionDefault, RowSelectionSingle } from './row-selection';
import { RowSelectionDefaultCode, RowSelectionSingleCode } from './row-selection.code';
import { DataTableSelection } from './data-table-selection';
import { DataTableSelectionCode } from './data-table-selection.code';
import { DataTableEmptyState, DataTablePagination } from './data-table-extras';
import { DataTableEmptyStateCode, DataTablePaginationCode } from './data-table-extras.code';
import { DataTableDefault, DataTableWithToolbar, DataTableAlignment } from './data-table';
import {
  DataTableDefaultCode,
  DataTableWithToolbarCode,
  DataTableAlignmentCode,
} from './data-table.code';

// ── Toast ───────────────────────────────────────────────────────────────────
import { ToastDefault, ToastVariants, ToastAction, ToastPromise, ToastPositions } from './toast';
import {
  ToastDefaultCode,
  ToastVariantsCode,
  ToastActionCode,
  ToastPromiseCode,
  ToastPositionsCode,
} from './toast.code';

// ── Field ───────────────────────────────────────────────────────────────────
import { FieldDefault, FieldWithError } from './field';
import { FieldDefaultCode, FieldWithErrorCode } from './field.code';

// ── Fieldset ────────────────────────────────────────────────────────────────
import { FieldsetDefault, FieldsetCheckboxes } from './fieldset';
import { FieldsetDefaultCode, FieldsetCheckboxesCode } from './fieldset.code';

// ── Form ────────────────────────────────────────────────────────────────────
import { FormDefault } from './form';
import { FormDefaultCode } from './form.code';

// ── Command ─────────────────────────────────────────────────────────────────
import { CommandDefault, CommandDialogDemo, CommandPicker } from './command';
import { CommandDefaultCode, CommandDialogCode, CommandPickerCode } from './command.code';

// ── Combobox ────────────────────────────────────────────────────────────────
import { ComboboxDefault, ComboboxDisabled } from './combobox';
import { ComboboxDefaultCode, ComboboxDisabledCode } from './combobox.code';

// ── Number Field ────────────────────────────────────────────────────────────
import { NumberFieldDefault } from './number-field';
import { NumberFieldDefaultCode } from './number-field.code';

// ── Scroll Area ─────────────────────────────────────────────────────────────
import { ScrollAreaDefault } from './scroll-area';
import { ScrollAreaDefaultCode } from './scroll-area.code';

// ── Registry ────────────────────────────────────────────────────────────────

export const demoRegistry: Record<string, Demo[]> = {
  button: [
    { name: 'default', title: 'Usage', component: ButtonDefault, code: ButtonDefaultCode },
    {
      name: 'variants',
      title: 'Variants',
      description: 'Buttons come in five visual variants.',
      component: ButtonVariants,
      code: ButtonVariantsCode,
    },
    { name: 'sizes', title: 'Sizes', component: ButtonSizes, code: ButtonSizesCode },
    { name: 'disabled', title: 'Disabled', component: ButtonDisabled, code: ButtonDisabledCode },
    {
      name: 'with-icon',
      title: 'With icon',
      description: 'Pair text with a leading or trailing icon.',
      component: ButtonWithIcon,
      code: ButtonWithIconCode,
    },
    { name: 'as-link', title: 'As a Link', component: ButtonAsLink, code: ButtonAsLinkCode },
  ],
  'icon-button': [
    { name: 'usage', title: 'Usage', component: IconButtonUsage, code: IconButtonUsageCode },
    {
      name: 'variants',
      title: 'Variants',
      description: 'Icon buttons come in four visual variants.',
      component: IconButtonVariants,
      code: IconButtonVariantsCode,
    },
    { name: 'sizes', title: 'Sizes', component: IconButtonSizes, code: IconButtonSizesCode },
    {
      name: 'disabled',
      title: 'Disabled',
      component: IconButtonDisabled,
      code: IconButtonDisabledCode,
    },
    {
      name: 'count',
      title: 'Notification Count',
      component: IconButtonCount,
      code: IconButtonCountCode,
    },
  ],
  input: [
    { name: 'default', title: 'Usage', component: InputDefault, code: InputDefaultCode },
    { name: 'sizes', title: 'Sizes', component: InputSizes, code: InputSizesCode },
    {
      name: 'adornments',
      title: 'Prefix & Suffix',
      description: 'Render elements before or after the input.',
      component: InputAdornments,
      code: InputAdornmentsCode,
    },
    { name: 'disabled', title: 'Disabled', component: InputDisabled, code: InputDisabledCode },
  ],
  badge: [
    { name: 'default', title: 'Usage', component: BadgeDefault, code: BadgeDefaultCode },
    { name: 'variants', title: 'Variants', component: BadgeVariants, code: BadgeVariantsCode },
    { name: 'sizes', title: 'Sizes', component: BadgeSizes, code: BadgeSizesCode },
    { name: 'icon', title: 'With Icon', component: BadgeWithIcon, code: BadgeWithIconCode },
    { name: 'status', title: 'Status', component: BadgeStatus, code: BadgeStatusCode },
  ],
  card: [
    { name: 'default', title: 'Usage', component: CardDefault, code: CardDefaultCode },
    { name: 'variants', title: 'Variants', component: CardVariants, code: CardVariantsCode },
    {
      name: 'structured',
      title: 'Structured Card',
      description: 'Use all sub-components together for a complete card layout.',
      component: CardStructured,
      code: CardStructuredCode,
    },
    {
      name: 'action',
      title: 'Header Action',
      component: CardWithAction,
      code: CardWithActionCode,
    },
    {
      name: 'no-dividers',
      title: 'Without Dividers',
      component: CardNoDividers,
      code: CardNoDividersCode,
    },
  ],
  dialog: [
    { name: 'default', title: 'Usage', component: DialogDefault, code: DialogDefaultCode },
    {
      name: 'form',
      title: 'With Form Content',
      description: 'Dialogs work well for collecting user input.',
      component: DialogWithForm,
      code: DialogWithFormCode,
    },
  ],
  tabs: [
    { name: 'default', title: 'Usage', component: TabsDefault, code: TabsDefaultCode },
    {
      name: 'pill',
      title: 'Pill Variant',
      description: 'Segmented-control look with a raised active pill.',
      component: TabsPill,
      code: TabsPillCode,
    },
    {
      name: 'vertical',
      title: 'Vertical',
      description: 'Tabs in a column beside the panel.',
      component: TabsVertical,
      code: TabsVerticalCode,
    },
    { name: 'disabled', title: 'Disabled Tab', component: TabsDisabled, code: TabsDisabledCode },
  ],
  select: [
    { name: 'default', title: 'Usage', component: SelectDefault, code: SelectDefaultCode },
    {
      name: 'grouped',
      title: 'Grouped',
      description: 'Organize options into labeled groups.',
      component: SelectGrouped,
      code: SelectGroupedCode,
    },
    {
      name: 'position',
      title: 'Position',
      description:
        'Choose whether the popup aligns to the selected item (default) or drops below the trigger.',
      component: SelectPosition,
      code: SelectPositionCode,
    },
    { name: 'sizes', title: 'Sizes', component: SelectSizes, code: SelectSizesCode },
    { name: 'width', title: 'Width', component: SelectWidth, code: SelectWidthCode },
  ],
  checkbox: [
    { name: 'default', title: 'Usage', component: CheckboxDefault, code: CheckboxDefaultCode },
    {
      name: 'indeterminate',
      title: 'Indeterminate',
      description: 'Opt into a third, half-checked state for select-all / tree patterns.',
      component: CheckboxIndeterminate,
      code: CheckboxIndeterminateCode,
    },
  ],
  switch: [
    { name: 'default', title: 'Usage', component: SwitchDefault, code: SwitchDefaultCode },
    {
      name: 'description',
      title: 'Description',
      description: 'Helper text under the label becomes the accessible description.',
      component: SwitchDescription,
      code: SwitchDescriptionCode,
    },
  ],
  accordion: [
    { name: 'default', title: 'Usage', component: AccordionDefault, code: AccordionDefaultCode },
  ],
  tooltip: [
    { name: 'default', title: 'Usage', component: TooltipDefault, code: TooltipDefaultCode },
    {
      name: 'positions',
      title: 'Positions',
      description: 'Use the side prop to change where the tooltip appears.',
      component: TooltipPositions,
      code: TooltipPositionsCode,
    },
    {
      name: 'no-arrow',
      title: 'Without arrow',
      description: 'Hide the pointer for compact label tooltips.',
      component: TooltipNoArrow,
      code: TooltipNoArrowCode,
    },
  ],
  slider: [
    { name: 'default', title: 'Usage', component: SliderDefault, code: SliderDefaultCode },
    {
      name: 'range',
      title: 'Range',
      description: 'Select a range of values.',
      component: SliderRange,
      code: SliderRangeCode,
    },
  ],
  progress: [
    { name: 'default', title: 'Usage', component: ProgressDefault, code: ProgressDefaultCode },
    { name: 'sizes', title: 'Multiple Values', component: ProgressSizes, code: ProgressSizesCode },
  ],
  separator: [
    { name: 'default', title: 'Usage', component: SeparatorDefault, code: SeparatorDefaultCode },
  ],
  avatar: [
    { name: 'default', title: 'Usage', component: AvatarDefault, code: AvatarDefaultCode },
    { name: 'sizes', title: 'Sizes', component: AvatarSizes, code: AvatarSizesCode },
    {
      name: 'custom-fallback',
      title: 'Custom Fallback',
      component: AvatarCustomFallback,
      code: AvatarCustomFallbackCode,
    },
  ],
  breadcrumb: [
    { name: 'default', title: 'Usage', component: BreadcrumbDefault, code: BreadcrumbDefaultCode },
    {
      name: 'custom-separator',
      title: 'Custom Separator',
      description: 'Replace the default chevron with any node.',
      component: BreadcrumbCustomSeparator,
      code: BreadcrumbCustomSeparatorCode,
    },
    {
      name: 'collapsed',
      title: 'Collapsed',
      description: 'Use Ellipsis to hide intermediate items.',
      component: BreadcrumbCollapsed,
      code: BreadcrumbCollapsedCode,
    },
  ],
  calendar: [
    { name: 'default', title: 'Usage', component: CalendarDefault, code: CalendarDefaultCode },
    {
      name: 'bounded',
      title: 'Min / Max & Disabled Days',
      description: 'Constrain the range and disable arbitrary dates.',
      component: CalendarBounded,
      code: CalendarBoundedCode,
    },
    {
      name: 'monday-start',
      title: 'Week Starts Monday',
      component: CalendarMondayStart,
      code: CalendarMondayStartCode,
    },
  ],
  'date-picker': [
    { name: 'default', title: 'Usage', component: DatePickerDefault, code: DatePickerDefaultCode },
    {
      name: 'bounded',
      title: 'Constrained Range',
      component: DatePickerBounded,
      code: DatePickerBoundedCode,
    },
    {
      name: 'disabled',
      title: 'Disabled',
      component: DatePickerDisabled,
      code: DatePickerDisabledCode,
    },
  ],
  'date-range-picker': [
    {
      name: 'default',
      title: 'Usage',
      component: DateRangePickerDefault,
      code: DateRangePickerDefaultCode,
    },
    {
      name: 'bounded',
      title: 'Constrained Range',
      description: 'Limit selection to a min/max window.',
      component: DateRangePickerBounded,
      code: DateRangePickerBoundedCode,
    },
  ],
  drawer: [
    { name: 'default', title: 'Usage', component: DrawerDefault, code: DrawerDefaultCode },
    {
      name: 'sides',
      title: 'Sides',
      description: 'Slides in from any edge.',
      component: DrawerSides,
      code: DrawerSidesCode,
    },
  ],
  'navigation-menu': [
    {
      name: 'default',
      title: 'Usage',
      component: NavigationMenuDefault,
      code: NavigationMenuDefaultCode,
    },
  ],
  pagination: [
    { name: 'default', title: 'Usage', component: PaginationDefault, code: PaginationDefaultCode },
    {
      name: 'disabled',
      title: 'Disabled Step',
      description: 'Use disabled on Previous/Next when at the first or last page.',
      component: PaginationDisabled,
      code: PaginationDisabledCode,
    },
  ],
  spinner: [
    { name: 'default', title: 'Usage', component: SpinnerDefault, code: SpinnerDefaultCode },
  ],
  skeleton: [
    { name: 'default', title: 'Usage', component: SkeletonDefault, code: SkeletonDefaultCode },
  ],
  textarea: [
    { name: 'default', title: 'Usage', component: TextareaDefault, code: TextareaDefaultCode },
  ],
  toggle: [{ name: 'default', title: 'Usage', component: ToggleDefault, code: ToggleDefaultCode }],
  popover: [
    { name: 'default', title: 'Usage', component: PopoverDefault, code: PopoverDefaultCode },
    {
      name: 'arrow',
      title: 'With arrow',
      description: 'Add an arrow pointer toward the trigger.',
      component: PopoverWithArrow,
      code: PopoverWithArrowCode,
    },
    {
      name: 'positions',
      title: 'Positions',
      description: 'Change where the popover opens with side.',
      component: PopoverPositions,
      code: PopoverPositionsCode,
    },
    {
      name: 'form',
      title: 'With form',
      description: 'Compose Field and Input inside a popover.',
      component: PopoverWithForm,
      code: PopoverWithFormCode,
    },
  ],
  'preview-card': [
    {
      name: 'default',
      title: 'Usage',
      component: PreviewCardDefault,
      code: PreviewCardDefaultCode,
    },
    { name: 'delay', title: 'Delay', component: PreviewCardDelay, code: PreviewCardDelayCode },
    {
      name: 'placement',
      title: 'Placement',
      component: PreviewCardPlacement,
      code: PreviewCardPlacementCode,
    },
  ],
  menu: [
    { name: 'default', title: 'Usage', component: MenuDefault, code: MenuDefaultCode },
    {
      name: 'grouped',
      title: 'Groups',
      description: 'Organize items with Menu.Group and labels.',
      component: MenuGrouped,
      code: MenuGroupedCode,
    },
    {
      name: 'checkboxes',
      title: 'Checkbox items',
      description: 'Toggle multiple options without closing the menu.',
      component: MenuCheckboxes,
      code: MenuCheckboxesCode,
    },
    {
      name: 'radios',
      title: 'Radio items',
      description: 'Pick a single value from a group.',
      component: MenuRadios,
      code: MenuRadiosCode,
    },
    {
      name: 'submenu',
      title: 'Submenu',
      description: 'Open a nested menu from an item.',
      component: MenuSubmenu,
      code: MenuSubmenuCode,
    },
  ],
  'radio-group': [
    { name: 'default', title: 'Usage', component: RadioGroupDefault, code: RadioGroupDefaultCode },
  ],
  'alert-dialog': [
    {
      name: 'default',
      title: 'Usage',
      component: AlertDialogDefault,
      code: AlertDialogDefaultCode,
    },
  ],
  collapsible: [
    {
      name: 'default',
      title: 'Usage',
      component: CollapsibleDefault,
      code: CollapsibleDefaultCode,
    },
    {
      name: 'indicator',
      title: 'Indicator',
      component: CollapsibleIndicator,
      code: CollapsibleIndicatorCode,
    },
  ],
  'alert-banner': [
    {
      name: 'default',
      title: 'Usage',
      component: AlertBannerDefault,
      code: AlertBannerDefaultCode,
    },
  ],
  kbd: [{ name: 'default', title: 'Usage', component: KbdDefault, code: KbdDefaultCode }],
  code: [{ name: 'default', title: 'Usage', component: CodeDefault, code: CodeDefaultCode }],
  'code-block': [
    { name: 'default', title: 'Usage', component: CodeBlockDefault, code: CodeBlockDefaultCode },
    { name: 'header', title: 'Header', component: CodeBlockHeader, code: CodeBlockHeaderCode },
    {
      name: 'line-numbers',
      title: 'Line numbers',
      component: CodeBlockLineNumbers,
      code: CodeBlockLineNumbersCode,
    },
    { name: 'wrap', title: 'Wrap', component: CodeBlockWrap, code: CodeBlockWrapCode },
    { name: 'diff', title: 'Diff', component: CodeBlockDiff, code: CodeBlockDiffCode },
    {
      name: 'highlight',
      title: 'Highlighted line',
      component: CodeBlockHighlight,
      code: CodeBlockHighlightCode,
    },
    {
      name: 'max-height',
      title: 'Maximum height',
      component: CodeBlockMaxHeight,
      code: CodeBlockMaxHeightCode,
    },
    { name: 'small', title: 'Size', component: CodeBlockSmall, code: CodeBlockSmallCode },
  ],
  shimmer: [
    { name: 'default', title: 'Usage', component: ShimmerDefault, code: ShimmerDefaultCode },
    { name: 'duration', title: 'Duration', component: ShimmerDuration, code: ShimmerDurationCode },
    { name: 'once', title: 'One Pass', component: ShimmerOnce, code: ShimmerOnceCode },
  ],
  'prompt-input': [
    {
      name: 'default',
      title: 'Usage',
      component: PromptInputDefault,
      code: PromptInputDefaultCode,
    },
    {
      name: 'status',
      title: 'Status',
      component: PromptInputStatuses,
      code: PromptInputStatusesCode,
    },
    {
      name: 'controlled',
      title: 'Controlled',
      component: PromptInputControlled,
      code: PromptInputControlledCode,
    },
  ],
  suggestion: [
    { name: 'default', title: 'Usage', component: SuggestionDefault, code: SuggestionDefaultCode },
    {
      name: 'prompt-input',
      title: 'With a prompt input',
      component: SuggestionWithPromptInput,
      code: SuggestionWithPromptInputCode,
    },
    { name: 'wrap', title: 'Wrap', component: SuggestionWrap, code: SuggestionWrapCode },
  ],
  trace: [
    { name: 'default', title: 'Usage', component: TraceDefault, code: TraceDefaultCode },
    { name: 'steps', title: 'Steps', component: TraceSteps, code: TraceStepsCode },
    { name: 'summary', title: 'Summary', component: TraceSummary, code: TraceSummaryCode },
    { name: 'error', title: 'Error', component: TraceError, code: TraceErrorCode },
    { name: 'body', title: 'Body', component: TraceBody, code: TraceBodyCode },
    { name: 'nested', title: 'Nested Steps', component: TraceNested, code: TraceNestedCode },
    { name: 'live', title: 'Status Changes', component: TraceLive, code: TraceLiveCode },
    {
      name: 'custom-icon',
      title: 'Custom Icon',
      component: TraceCustomIcon,
      code: TraceCustomIconCode,
    },
  ],
  chat: [
    { name: 'default', title: 'Usage', component: ChatDefault, code: ChatDefaultCode },
    { name: 'empty', title: 'Empty State', component: ChatEmpty, code: ChatEmptyCode },
    { name: 'layout', title: 'Layout', component: ChatLayout, code: ChatLayoutCode },
    {
      name: 'no-auto-scroll',
      title: 'No Auto Scroll',
      component: ChatNoAutoScroll,
      code: ChatNoAutoScrollCode,
    },
  ],
  message: [
    { name: 'default', title: 'Usage', component: MessageDefault, code: MessageDefaultCode },
    {
      name: 'conversation',
      title: 'Conversation',
      component: MessageConversation,
      code: MessageConversationCode,
    },
    { name: 'prose', title: 'Rich content', component: MessageProse, code: MessageProseCode },
    { name: 'actions', title: 'Actions', component: MessageActionsDemo, code: MessageActionsCode },
    {
      name: 'reveal',
      title: 'Actions on hover',
      component: MessageReveal,
      code: MessageRevealCode,
    },
    { name: 'avatar', title: 'Avatar', component: MessageAvatarDemo, code: MessageAvatarCode },
    { name: 'animate', title: 'Motion', component: MessageAnimate, code: MessageAnimateCode },
    { name: 'rtl', title: 'Right to left', component: MessageRtl, code: MessageRtlCode },
  ],
  tool: [
    { name: 'default', title: 'Usage', component: ToolDefault, code: ToolDefaultCode },
    { name: 'states', title: 'States', component: ToolStates, code: ToolStatesCode },
    { name: 'title', title: 'Title', component: ToolTitle, code: ToolTitleCode },
    { name: 'error', title: 'Error', component: ToolError, code: ToolErrorCode },
    {
      name: 'custom-output',
      title: 'Custom Output',
      component: ToolCustomOutput,
      code: ToolCustomOutputCode,
    },
    { name: 'live', title: 'Status Changes', component: ToolLive, code: ToolLiveCode },
    { name: 'approval', title: 'Approval', component: ToolApproval, code: ToolApprovalCode },
  ],
  terminal: [
    { name: 'default', title: 'Usage', component: TerminalDefault, code: TerminalDefaultCode },
    { name: 'error', title: 'Exit Code', component: TerminalError, code: TerminalErrorCode },
    { name: 'long', title: 'Long Output', component: TerminalLong, code: TerminalLongCode },
  ],
  'stack-trace': [
    { name: 'default', title: 'Usage', component: StackTraceDefault, code: StackTraceDefaultCode },
    {
      name: 'browser',
      title: 'Browser Formats',
      component: StackTraceBrowser,
      code: StackTraceBrowserCode,
    },
  ],
  'test-results': [
    {
      name: 'default',
      title: 'Usage',
      component: TestResultsDefault,
      code: TestResultsDefaultCode,
    },
    {
      name: 'failing',
      title: 'Failures',
      component: TestResultsFailing,
      code: TestResultsFailingCode,
    },
    {
      name: 'running',
      title: 'Run in Progress',
      component: TestResultsRunning,
      code: TestResultsRunningCode,
    },
  ],
  confirmation: [
    {
      name: 'default',
      title: 'Usage',
      component: ConfirmationDefault,
      code: ConfirmationDefaultCode,
    },
    { name: 'tool', title: 'In a Tool', component: ToolApproval, code: ToolApprovalCode },
  ],
  reasoning: [
    { name: 'default', title: 'Usage', component: ReasoningDefault, code: ReasoningDefaultCode },
    {
      name: 'duration',
      title: 'Titles',
      component: ReasoningDuration,
      code: ReasoningDurationCode,
    },
    {
      name: 'max-height',
      title: 'Maximum Height',
      component: ReasoningMaxHeight,
      code: ReasoningMaxHeightCode,
    },
    { name: 'labels', title: 'Labels', component: ReasoningLabels, code: ReasoningLabelsCode },
  ],
  sources: [
    { name: 'default', title: 'Usage', component: SourcesDefault, code: SourcesDefaultCode },
    { name: 'host', title: 'Host Name', component: SourcesHost, code: SourcesHostCode },
    { name: 'icons', title: 'Icons', component: SourcesIcons, code: SourcesIconsCode },
  ],
  'inline-citation': [
    {
      name: 'default',
      title: 'Usage',
      component: InlineCitationDefault,
      code: InlineCitationDefaultCode,
    },
    {
      name: 'numbers',
      title: 'Numbers',
      component: InlineCitationNumbers,
      code: InlineCitationNumbersCode,
    },
  ],
  context: [
    { name: 'default', title: 'Usage', component: ContextDefault, code: ContextDefaultCode },
    { name: 'levels', title: 'Levels', component: ContextLevels, code: ContextLevelsCode },
    { name: 'toolbar', title: 'In a Prompt', component: ContextToolbar, code: ContextToolbarCode },
  ],
  'chain-of-thought': [
    {
      name: 'default',
      title: 'Usage',
      component: ChainOfThoughtDefault,
      code: ChainOfThoughtDefaultCode,
    },
    {
      name: 'summary',
      title: 'Summary',
      component: ChainOfThoughtSummary,
      code: ChainOfThoughtSummaryCode,
    },
    {
      name: 'custom-icon',
      title: 'Custom Icon',
      component: ChainOfThoughtCustomIcon,
      code: ChainOfThoughtCustomIconCode,
    },
  ],
  'file-tree': [
    { name: 'default', title: 'Usage', component: FileTreeDefault, code: FileTreeDefaultCode },
    {
      name: 'controlled',
      title: 'Controlled',
      component: FileTreeControlled,
      code: FileTreeControlledCode,
    },
    {
      name: 'code',
      title: 'With a Code Block',
      component: FileTreeWithCode,
      code: FileTreeWithCodeCode,
    },
    { name: 'rtl', title: 'Right to left', component: FileTreeRtl, code: FileTreeRtlCode },
  ],
  checkpoint: [
    { name: 'default', title: 'Usage', component: CheckpointDefault, code: CheckpointDefaultCode },
    {
      name: 'thread',
      title: 'In a Thread',
      component: CheckpointThread,
      code: CheckpointThreadCode,
    },
  ],
  subagent: [
    { name: 'default', title: 'Usage', component: SubagentDefault, code: SubagentDefaultCode },
    { name: 'live', title: 'Live Run', component: SubagentLive, code: SubagentLiveCode },
    {
      name: 'tools',
      title: 'Tool Calls',
      component: SubagentWithTools,
      code: SubagentWithToolsCode,
    },
    { name: 'error', title: 'Error', component: SubagentError, code: SubagentErrorCode },
  ],
  sidebar: [
    { name: 'default', title: 'Usage', component: SidebarDefault, code: SidebarDefaultCode },
    { name: 'widths', title: 'Widths', component: SidebarWidths, code: SidebarWidthsCode },
    {
      name: 'controlled',
      title: 'Controlled',
      component: SidebarControlled,
      code: SidebarControlledCode,
    },
  ],
  task: [
    { name: 'default', title: 'Usage', component: TaskDefault, code: TaskDefaultCode },
    { name: 'states', title: 'Status', component: TaskStates, code: TaskStatesCode },
    { name: 'error', title: 'Error', component: TaskError, code: TaskErrorCode },
  ],
  plan: [
    { name: 'default', title: 'Usage', component: PlanDefault, code: PlanDefaultCode },
    { name: 'streaming', title: 'Streaming', component: PlanStreaming, code: PlanStreamingCode },
    { name: 'states', title: 'Step Status', component: PlanStates, code: PlanStatesCode },
    { name: 'labels', title: 'Labels', component: PlanLabels, code: PlanLabelsCode },
  ],
  queue: [
    { name: 'default', title: 'Usage', component: QueueDefault, code: QueueDefaultCode },
    {
      name: 'status-change',
      title: 'Status Changes',
      component: QueueStatusChange,
      code: QueueStatusChangeCode,
    },
  ],
  table: [
    { name: 'default', title: 'Usage', component: TableDefault, code: TableDefaultCode },
    {
      name: 'dense',
      title: 'Dense',
      description: '`size="sm"` tightens the cell padding for dense lists.',
      component: TableDense,
      code: TableDenseCode,
    },
    {
      name: 'multi-select',
      title: 'Multi-Select',
      description:
        'Click a checkbox, Shift-click a range, or drag down the column. The rest of the row stays clickable.',
      component: RowSelectionDefault,
      code: RowSelectionDefaultCode,
    },
    {
      name: 'sortable-headers',
      title: 'Sortable Headers',
      description: 'The `sortable` prop styles the header; the sort itself stays yours.',
      component: TableSortableHeaders,
      code: TableSortableHeadersCode,
    },
    {
      name: 'with-footer',
      title: 'With Footer',
      description: 'A `Table.Foot` row for totals.',
      component: TableWithFooter,
      code: TableWithFooterCode,
    },
    {
      name: 'single-select',
      title: 'Single Select',
      description: 'One row at a time — Shift, Cmd and drag are off.',
      component: RowSelectionSingle,
      code: RowSelectionSingleCode,
    },
  ],
  'data-table': [
    {
      name: 'default',
      title: 'Usage',
      description: 'Sortable columns driven by TanStack Table.',
      component: DataTableDefault,
      code: DataTableDefaultCode,
    },
    {
      name: 'multi-select',
      title: 'Multi-Select',
      description:
        'Finder-style selection backed by TanStack rowSelectionFeature. Sort, then select across the new order.',
      component: DataTableSelection,
      code: DataTableSelectionCode,
    },
    {
      name: 'toolbar',
      title: 'Toolbar & Pagination',
      description: 'Slot search and pagination controls around the table.',
      component: DataTableWithToolbar,
      code: DataTableWithToolbarCode,
    },
    {
      name: 'pagination',
      title: 'With Pagination',
      description: 'Real paging through rowPaginationFeature.',
      component: DataTablePagination,
      code: DataTablePaginationCode,
    },
    {
      name: 'alignment',
      title: 'Alignment & Empty State',
      description:
        'Align number columns with column meta. Type a name that does not exist to see the empty state.',
      component: DataTableAlignment,
      code: DataTableAlignmentCode,
    },
    {
      name: 'empty-state',
      title: 'Empty State',
      description: 'One full-width row when nothing matches.',
      component: DataTableEmptyState,
      code: DataTableEmptyStateCode,
    },
  ],
  toast: [
    { name: 'default', title: 'Usage', component: ToastDefault, code: ToastDefaultCode },
    { name: 'variants', title: 'Variants', component: ToastVariants, code: ToastVariantsCode },
    { name: 'action', title: 'Action', component: ToastAction, code: ToastActionCode },
    { name: 'promise', title: 'Promise', component: ToastPromise, code: ToastPromiseCode },
    { name: 'positions', title: 'Positions', component: ToastPositions, code: ToastPositionsCode },
  ],
  field: [
    { name: 'default', title: 'Usage', component: FieldDefault, code: FieldDefaultCode },
    { name: 'error', title: 'With Error', component: FieldWithError, code: FieldWithErrorCode },
  ],
  fieldset: [
    { name: 'default', title: 'Usage', component: FieldsetDefault, code: FieldsetDefaultCode },
    {
      name: 'checkboxes',
      title: 'Checkboxes',
      component: FieldsetCheckboxes,
      code: FieldsetCheckboxesCode,
    },
  ],
  form: [
    {
      name: 'default',
      title: 'Usage',
      description: 'Compose Form, Field, Input, Textarea, and Button for a complete form.',
      component: FormDefault,
      code: FormDefaultCode,
    },
  ],
  combobox: [
    { name: 'default', title: 'Usage', component: ComboboxDefault, code: ComboboxDefaultCode },
    {
      name: 'disabled',
      title: 'Disabled',
      component: ComboboxDisabled,
      code: ComboboxDisabledCode,
    },
  ],
  command: [
    { name: 'default', title: 'Usage', component: CommandDefault, code: CommandDefaultCode },
    {
      name: 'dialog',
      title: 'Command palette',
      description: 'Press ⌘J or Ctrl+J to open the palette. This site keeps ⌘K for its search.',
      component: CommandDialogDemo,
      code: CommandDialogCode,
    },
    {
      name: 'picker',
      title: 'Picker in a popover',
      description: 'A filtered property picker: Command inside a Popover.',
      component: CommandPicker,
      code: CommandPickerCode,
    },
  ],
  'number-field': [
    {
      name: 'default',
      title: 'Usage',
      component: NumberFieldDefault,
      code: NumberFieldDefaultCode,
    },
  ],
  'scroll-area': [
    { name: 'default', title: 'Usage', component: ScrollAreaDefault, code: ScrollAreaDefaultCode },
  ],
  'line-chart': [
    { name: 'default', title: 'Usage', component: LineChartDefault, code: LineChartDefaultCode },
    {
      name: 'multiple',
      title: 'Multiple series',
      component: LineChartMultiple,
      code: LineChartMultipleCode,
    },
    { name: 'time', title: 'Time axis', component: LineChartTime, code: LineChartTimeCode },
  ],
  'area-chart': [
    { name: 'default', title: 'Usage', component: AreaChartDefault, code: AreaChartDefaultCode },
    { name: 'fills', title: 'Fills', component: AreaChartFills, code: AreaChartFillsCode },
    {
      name: 'categories',
      title: 'Category x values',
      component: AreaChartCategories,
      code: AreaChartCategoriesCode,
    },
    {
      name: 'fill-opacity',
      title: 'Fill opacity',
      component: AreaChartFillOpacity,
      code: AreaChartFillOpacityCode,
    },
    { name: 'stacked', title: 'Stacked', component: AreaChartStacked, code: AreaChartStackedCode },
  ],
  'bar-chart': [
    { name: 'default', title: 'Usage', component: BarChartDefault, code: BarChartDefaultCode },
    { name: 'fills', title: 'Fills', component: BarChartFills, code: BarChartFillsCode },
    {
      name: 'grouped',
      title: 'Grouped series',
      component: BarChartGrouped,
      code: BarChartGroupedCode,
    },
    { name: 'stacked', title: 'Stacked', component: BarChartStacked, code: BarChartStackedCode },
    {
      name: 'horizontal',
      title: 'Horizontal orientation',
      component: BarChartHorizontal,
      code: BarChartHorizontalCode,
    },
    {
      name: 'value-labels',
      title: 'Value labels and bar shape',
      component: BarChartValueLabels,
      code: BarChartValueLabelsCode,
    },
  ],
  sparkline: [
    { name: 'default', title: 'Usage', component: SparklineDefault, code: SparklineDefaultCode },
    { name: 'area', title: 'Area variant', component: SparklineArea, code: SparklineAreaCode },
  ],
  'pie-chart': [
    { name: 'default', title: 'Usage', component: PieChartDefault, code: PieChartDefaultCode },
    { name: 'donut', title: 'Donut', component: PieChartDonut, code: PieChartDonutCode },
    { name: 'half', title: 'Partial sweep', component: PieChartHalf, code: PieChartHalfCode },
  ],
  'radial-bar-chart': [
    {
      name: 'default',
      title: 'Usage',
      component: RadialBarChartDefault,
      code: RadialBarChartDefaultCode,
    },
    {
      name: 'gauge',
      title: 'Gauge',
      component: RadialBarChartGauge,
      code: RadialBarChartGaugeCode,
    },
  ],
  treemap: [
    { name: 'default', title: 'Usage', component: TreemapDefault, code: TreemapDefaultCode },
    { name: 'bare', title: 'Without cell labels', component: TreemapBare, code: TreemapBareCode },
  ],
  'funnel-chart': [
    {
      name: 'default',
      title: 'Usage',
      component: FunnelChartDefault,
      code: FunnelChartDefaultCode,
    },
    {
      name: 'bare',
      title: 'Without labels',
      component: FunnelChartBare,
      code: FunnelChartBareCode,
    },
  ],
  'radar-chart': [
    { name: 'default', title: 'Usage', component: RadarChartDefault, code: RadarChartDefaultCode },
    {
      name: 'single',
      title: 'Single series',
      component: RadarChartSingle,
      code: RadarChartSingleCode,
    },
  ],
  sankey: [
    { name: 'default', title: 'Usage', component: SankeyDefault, code: SankeyDefaultCode },
    { name: 'stages', title: 'Multi-stage flow', component: SankeyStages, code: SankeyStagesCode },
  ],
};
