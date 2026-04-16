'use client';

import type { ComponentType } from 'react';

export interface Demo {
  name: string;
  title: string;
  description?: string;
  component: ComponentType;
  code: string;
}

// ── Button ──────────────────────────────────────────────────────────────────
import { ButtonDefault, ButtonDefaultCode, ButtonVariants, ButtonVariantsCode, ButtonSizes, ButtonSizesCode, ButtonDisabled, ButtonDisabledCode } from './button';

// ── Input ───────────────────────────────────────────────────────────────────
import { InputDefault, InputDefaultCode, InputSizes, InputSizesCode, InputAdornments, InputAdornmentsCode, InputDisabled, InputDisabledCode } from './input';

// ── Badge ───────────────────────────────────────────────────────────────────
import { BadgeDefault, BadgeDefaultCode, BadgeVariants, BadgeVariantsCode, BadgeSizes, BadgeSizesCode } from './badge';

// ── Card ────────────────────────────────────────────────────────────────────
import { CardDefault, CardDefaultCode, CardVariants, CardVariantsCode, CardStructured, CardStructuredCode } from './card';

// ── Dialog ──────────────────────────────────────────────────────────────────
import { DialogDefault, DialogDefaultCode, DialogWithForm, DialogWithFormCode } from './dialog';

// ── Tabs ────────────────────────────────────────────────────────────────────
import { TabsDefault, TabsDefaultCode, TabsDisabled, TabsDisabledCode } from './tabs';

// ── Select ──────────────────────────────────────────────────────────────────
import { SelectDefault, SelectDefaultCode, SelectGrouped, SelectGroupedCode } from './select';

// ── Checkbox ────────────────────────────────────────────────────────────────
import { CheckboxDefault, CheckboxDefaultCode } from './checkbox';

// ── Switch ──────────────────────────────────────────────────────────────────
import { SwitchDefault, SwitchDefaultCode } from './switch';

// ── Accordion ───────────────────────────────────────────────────────────────
import { AccordionDefault, AccordionDefaultCode } from './accordion';

// ── Tooltip ─────────────────────────────────────────────────────────────────
import { TooltipDefault, TooltipDefaultCode } from './tooltip';

// ── Slider ──────────────────────────────────────────────────────────────────
import { SliderDefault, SliderDefaultCode, SliderRange, SliderRangeCode } from './slider';

// ── Progress ────────────────────────────────────────────────────────────────
import { ProgressDefault, ProgressDefaultCode, ProgressSizes, ProgressSizesCode } from './progress';

// ── Separator ───────────────────────────────────────────────────────────────
import { SeparatorDefault, SeparatorDefaultCode } from './separator';

// ── Avatar ──────────────────────────────────────────────────────────────────
import { AvatarDefault, AvatarDefaultCode, AvatarVariants, AvatarVariantsCode } from './avatar';

// ── Spinner ─────────────────────────────────────────────────────────────────
import { SpinnerDefault, SpinnerDefaultCode } from './spinner';

// ── Skeleton ────────────────────────────────────────────────────────────────
import { SkeletonDefault, SkeletonDefaultCode } from './skeleton';

// ── Textarea ────────────────────────────────────────────────────────────────
import { TextareaDefault, TextareaDefaultCode } from './textarea';

// ── Toggle ──────────────────────────────────────────────────────────────────
import { ToggleDefault, ToggleDefaultCode } from './toggle';

// ── Popover ─────────────────────────────────────────────────────────────────
import { PopoverDefault, PopoverDefaultCode } from './popover';

// ── Menu ────────────────────────────────────────────────────────────────────
import { MenuDefault, MenuDefaultCode } from './menu';

// ── Radio Group ─────────────────────────────────────────────────────────────
import { RadioGroupDefault, RadioGroupDefaultCode } from './radio-group';

// ── Alert Dialog ────────────────────────────────────────────────────────────
import { AlertDialogDefault, AlertDialogDefaultCode } from './alert-dialog';

// ── Collapsible ─────────────────────────────────────────────────────────────
import { CollapsibleDefault, CollapsibleDefaultCode } from './collapsible';

// ── Alert Banner ────────────────────────────────────────────────────────────
import { AlertBannerDefault, AlertBannerDefaultCode } from './alert-banner';

// ── Kbd ─────────────────────────────────────────────────────────────────────
import { KbdDefault, KbdDefaultCode } from './kbd';

// ── Code ────────────────────────────────────────────────────────────────────
import { CodeDefault, CodeDefaultCode } from './code';

// ── Table ───────────────────────────────────────────────────────────────────
import { TableDefault, TableDefaultCode } from './table';

// ── Toast ───────────────────────────────────────────────────────────────────
import { ToastDefault, ToastDefaultCode } from './toast';

// ── Field ───────────────────────────────────────────────────────────────────
import { FieldDefault, FieldDefaultCode, FieldWithError, FieldWithErrorCode } from './field';

// ── Number Field ────────────────────────────────────────────────────────────
import { NumberFieldDefault, NumberFieldDefaultCode } from './number-field';

// ── Scroll Area ─────────────────────────────────────────────────────────────
import { ScrollAreaDefault, ScrollAreaDefaultCode } from './scroll-area';

// ── Registry ────────────────────────────────────────────────────────────────

export const demoRegistry: Record<string, Demo[]> = {
  button: [
    { name: 'default', title: 'Usage', component: ButtonDefault, code: ButtonDefaultCode },
    { name: 'variants', title: 'Variants', description: 'Buttons come in five visual variants.', component: ButtonVariants, code: ButtonVariantsCode },
    { name: 'sizes', title: 'Sizes', component: ButtonSizes, code: ButtonSizesCode },
    { name: 'disabled', title: 'Disabled', component: ButtonDisabled, code: ButtonDisabledCode },
  ],
  input: [
    { name: 'default', title: 'Usage', component: InputDefault, code: InputDefaultCode },
    { name: 'sizes', title: 'Sizes', component: InputSizes, code: InputSizesCode },
    { name: 'adornments', title: 'Prefix & Suffix', description: 'Render elements before or after the input.', component: InputAdornments, code: InputAdornmentsCode },
    { name: 'disabled', title: 'Disabled', component: InputDisabled, code: InputDisabledCode },
  ],
  badge: [
    { name: 'default', title: 'Usage', component: BadgeDefault, code: BadgeDefaultCode },
    { name: 'variants', title: 'Variants', component: BadgeVariants, code: BadgeVariantsCode },
    { name: 'sizes', title: 'Sizes', component: BadgeSizes, code: BadgeSizesCode },
  ],
  card: [
    { name: 'default', title: 'Usage', component: CardDefault, code: CardDefaultCode },
    { name: 'variants', title: 'Variants', component: CardVariants, code: CardVariantsCode },
    { name: 'structured', title: 'Structured Card', description: 'Use all sub-components together for a complete card layout.', component: CardStructured, code: CardStructuredCode },
  ],
  dialog: [
    { name: 'default', title: 'Usage', component: DialogDefault, code: DialogDefaultCode },
    { name: 'form', title: 'With Form Content', description: 'Dialogs work well for collecting user input.', component: DialogWithForm, code: DialogWithFormCode },
  ],
  tabs: [
    { name: 'default', title: 'Usage', component: TabsDefault, code: TabsDefaultCode },
    { name: 'disabled', title: 'Disabled Tab', component: TabsDisabled, code: TabsDisabledCode },
  ],
  select: [
    { name: 'default', title: 'Usage', component: SelectDefault, code: SelectDefaultCode },
    { name: 'grouped', title: 'Grouped', description: 'Organize options into labeled groups.', component: SelectGrouped, code: SelectGroupedCode },
  ],
  checkbox: [
    { name: 'default', title: 'Usage', component: CheckboxDefault, code: CheckboxDefaultCode },
  ],
  switch: [
    { name: 'default', title: 'Usage', component: SwitchDefault, code: SwitchDefaultCode },
  ],
  accordion: [
    { name: 'default', title: 'Usage', component: AccordionDefault, code: AccordionDefaultCode },
  ],
  tooltip: [
    { name: 'default', title: 'Usage', component: TooltipDefault, code: TooltipDefaultCode },
  ],
  slider: [
    { name: 'default', title: 'Usage', component: SliderDefault, code: SliderDefaultCode },
    { name: 'range', title: 'Range', description: 'Select a range of values.', component: SliderRange, code: SliderRangeCode },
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
    { name: 'variants', title: 'Variants', description: 'Avatar comes in three sizes.', component: AvatarVariants, code: AvatarVariantsCode },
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
  toggle: [
    { name: 'default', title: 'Usage', component: ToggleDefault, code: ToggleDefaultCode },
  ],
  popover: [
    { name: 'default', title: 'Usage', component: PopoverDefault, code: PopoverDefaultCode },
  ],
  menu: [
    { name: 'default', title: 'Usage', component: MenuDefault, code: MenuDefaultCode },
  ],
  'radio-group': [
    { name: 'default', title: 'Usage', component: RadioGroupDefault, code: RadioGroupDefaultCode },
  ],
  'alert-dialog': [
    { name: 'default', title: 'Usage', component: AlertDialogDefault, code: AlertDialogDefaultCode },
  ],
  collapsible: [
    { name: 'default', title: 'Usage', component: CollapsibleDefault, code: CollapsibleDefaultCode },
  ],
  'alert-banner': [
    { name: 'default', title: 'Usage', component: AlertBannerDefault, code: AlertBannerDefaultCode },
  ],
  kbd: [
    { name: 'default', title: 'Usage', component: KbdDefault, code: KbdDefaultCode },
  ],
  code: [
    { name: 'default', title: 'Usage', component: CodeDefault, code: CodeDefaultCode },
  ],
  table: [
    { name: 'default', title: 'Usage', component: TableDefault, code: TableDefaultCode },
  ],
  toast: [
    { name: 'default', title: 'Usage', component: ToastDefault, code: ToastDefaultCode },
  ],
  field: [
    { name: 'default', title: 'Usage', component: FieldDefault, code: FieldDefaultCode },
    { name: 'error', title: 'With Error', component: FieldWithError, code: FieldWithErrorCode },
  ],
  'number-field': [
    { name: 'default', title: 'Usage', component: NumberFieldDefault, code: NumberFieldDefaultCode },
  ],
  'scroll-area': [
    { name: 'default', title: 'Usage', component: ScrollAreaDefault, code: ScrollAreaDefaultCode },
  ],
};
