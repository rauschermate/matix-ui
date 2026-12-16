'use client';

import type { ReactNode } from 'react';
import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { CheckIcon, ChevronRightIcon } from '../_icons/icons';
import { styles, overlayAnimations } from './menu.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface MenuRootProps extends MenuPrimitive.Root.Props {}

interface MenuTriggerProps extends Omit<MenuPrimitive.Trigger.Props, 'className'> {
  sx?: StyleXStyles;
}

interface MenuPopupProps extends Omit<MenuPrimitive.Popup.Props, 'className'> {
  sx?: StyleXStyles;
}

interface MenuItemProps extends Omit<MenuPrimitive.Item.Props, 'className'> {
  /** Renders the item in a destructive/danger color */
  destructive?: boolean;
  sx?: StyleXStyles;
}

interface MenuSeparatorProps extends Omit<MenuPrimitive.Separator.Props, 'className'> {
  sx?: StyleXStyles;
}

interface MenuGroupLabelProps extends Omit<MenuPrimitive.GroupLabel.Props, 'className'> {
  sx?: StyleXStyles;
}

interface MenuSubmenuRootProps extends MenuPrimitive.SubmenuRoot.Props {}

interface MenuSubmenuTriggerProps extends Omit<MenuPrimitive.SubmenuTrigger.Props, 'className'> {
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: { indicator?: ReactNode };
  sx?: StyleXStyles;
}

interface MenuCheckboxItemProps extends Omit<MenuPrimitive.CheckboxItem.Props, 'className'> {
  sx?: StyleXStyles;
}

interface MenuCheckboxItemIndicatorProps extends Omit<
  MenuPrimitive.CheckboxItemIndicator.Props,
  'className'
> {
  sx?: StyleXStyles;
}

interface MenuRadioGroupProps extends MenuPrimitive.RadioGroup.Props {}

interface MenuRadioItemProps extends Omit<MenuPrimitive.RadioItem.Props, 'className'> {
  sx?: StyleXStyles;
}

interface MenuRadioItemIndicatorProps extends Omit<
  MenuPrimitive.RadioItemIndicator.Props,
  'className'
> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function MenuRoot(props: MenuRootProps) {
  return <MenuPrimitive.Root {...props} />;
}

function MenuTrigger({ sx: overrideSx, ...props }: MenuTriggerProps) {
  return <MenuPrimitive.Trigger {...props} {...cx(props, overrideSx)} />;
}

function MenuPortal(props: MenuPrimitive.Portal.Props) {
  return <MenuPrimitive.Portal {...props} />;
}

function MenuPositioner(props: MenuPrimitive.Positioner.Props) {
  return <MenuPrimitive.Positioner {...props} {...cx(props, styles.positioner)} />;
}

function MenuPopup({ sx: overrideSx, children, ...props }: MenuPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <MenuPrimitive.Popup
      {...props}
      {...cx(props, styles.popup, shouldAnimate && overlayAnimations.popup, overrideSx)}
    >
      {children}
    </MenuPrimitive.Popup>
  );
}

function MenuItem({ destructive = false, sx: overrideSx, ...props }: MenuItemProps) {
  return (
    <MenuPrimitive.Item
      {...props}
      style={cx(props, overrideSx).style}
      className={(state) =>
        cx(
          props,
          styles.item,
          destructive && styles.destructiveItem,
          state.highlighted && styles.itemHighlighted,
          state.disabled && styles.itemDisabled,
          styles.itemFocusVisible,
          overrideSx,
        ).className
      }
    />
  );
}

function MenuSeparator({ sx: overrideSx, ...props }: MenuSeparatorProps) {
  return <MenuPrimitive.Separator {...props} {...cx(props, styles.separator, overrideSx)} />;
}

function MenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group {...props} />;
}

function MenuGroupLabel({ sx: overrideSx, ...props }: MenuGroupLabelProps) {
  return <MenuPrimitive.GroupLabel {...props} {...cx(props, styles.label, overrideSx)} />;
}

function MenuSubmenuRoot(props: MenuSubmenuRootProps) {
  return <MenuPrimitive.SubmenuRoot {...props} />;
}

function MenuSubmenuTrigger({
  sx: overrideSx,
  children,
  icons,
  ...props
}: MenuSubmenuTriggerProps) {
  return (
    <MenuPrimitive.SubmenuTrigger
      {...props}
      style={cx(props, overrideSx).style}
      className={(state) =>
        cx(
          props,
          styles.submenuTrigger,
          (state.highlighted || state.open) && styles.itemHighlighted,
          state.disabled && styles.itemDisabled,
          styles.itemFocusVisible,
          overrideSx,
        ).className
      }
    >
      {children}
      <span aria-hidden="true" {...stylex.props(styles.submenuIcon)}>
        {icons?.indicator ?? <ChevronRightIcon size={14} />}
      </span>
    </MenuPrimitive.SubmenuTrigger>
  );
}

function MenuCheckboxItem({ sx: overrideSx, ...props }: MenuCheckboxItemProps) {
  return (
    <MenuPrimitive.CheckboxItem
      {...props}
      style={cx(props, overrideSx).style}
      className={(state) =>
        cx(
          props,
          styles.checkboxItem,
          state.highlighted && styles.itemHighlighted,
          state.disabled && styles.itemDisabled,
          styles.itemFocusVisible,
          overrideSx,
        ).className
      }
    />
  );
}

// Indicators stay mounted and hide when unchecked, so labels in checked and
// unchecked rows line up.
function MenuCheckboxItemIndicator({
  sx: overrideSx,
  keepMounted = true,
  children,
  ...props
}: MenuCheckboxItemIndicatorProps) {
  return (
    <MenuPrimitive.CheckboxItemIndicator
      keepMounted={keepMounted}
      aria-hidden="true"
      {...props}
      style={cx(props, overrideSx).style}
      className={(state) =>
        cx(props, styles.indicator, !state.checked && styles.indicatorHidden, overrideSx).className
      }
    >
      {children ?? <CheckIcon size={14} />}
    </MenuPrimitive.CheckboxItemIndicator>
  );
}

function MenuRadioGroup(props: MenuRadioGroupProps) {
  return <MenuPrimitive.RadioGroup {...props} />;
}

function MenuRadioItem({ sx: overrideSx, ...props }: MenuRadioItemProps) {
  return (
    <MenuPrimitive.RadioItem
      {...props}
      style={cx(props, overrideSx).style}
      className={(state) =>
        cx(
          props,
          styles.radioItem,
          state.highlighted && styles.itemHighlighted,
          state.disabled && styles.itemDisabled,
          styles.itemFocusVisible,
          overrideSx,
        ).className
      }
    />
  );
}

function MenuRadioItemIndicator({
  sx: overrideSx,
  keepMounted = true,
  children,
  ...props
}: MenuRadioItemIndicatorProps) {
  return (
    <MenuPrimitive.RadioItemIndicator
      keepMounted={keepMounted}
      aria-hidden="true"
      {...props}
      style={cx(props, overrideSx).style}
      className={(state) =>
        cx(props, styles.indicator, !state.checked && styles.indicatorHidden, overrideSx).className
      }
    >
      {children ?? <span {...stylex.props(styles.radioDot)} />}
    </MenuPrimitive.RadioItemIndicator>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Menu = {
  Root: MenuRoot,
  Trigger: MenuTrigger,
  Portal: MenuPortal,
  Positioner: MenuPositioner,
  Popup: MenuPopup,
  Item: MenuItem,
  Separator: MenuSeparator,
  Group: MenuGroup,
  GroupLabel: MenuGroupLabel,
  SubmenuRoot: MenuSubmenuRoot,
  SubmenuTrigger: MenuSubmenuTrigger,
  CheckboxItem: MenuCheckboxItem,
  CheckboxItemIndicator: MenuCheckboxItemIndicator,
  RadioGroup: MenuRadioGroup,
  RadioItem: MenuRadioItem,
  RadioItemIndicator: MenuRadioItemIndicator,
};
