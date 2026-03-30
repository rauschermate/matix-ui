'use client';

import { Menu as MenuPrimitive } from '@base-ui-components/react/menu';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { animationStyles } from '@matix/core/animation/styles';
import { styles, overlayAnimations } from './menu.styles';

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

interface MenuSubmenuTriggerProps extends Omit<MenuPrimitive.SubmenuTrigger.Props, 'className'> {
  sx?: StyleXStyles;
}

interface MenuCheckboxItemProps extends Omit<MenuPrimitive.CheckboxItem.Props, 'className'> {
  sx?: StyleXStyles;
}

interface MenuRadioGroupProps extends MenuPrimitive.RadioGroup.Props {}

interface MenuRadioItemProps extends Omit<MenuPrimitive.RadioItem.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function MenuRoot(props: MenuRootProps) {
  return <MenuPrimitive.Root {...props} />;
}

function MenuTrigger({ sx: overrideSx, ...props }: MenuTriggerProps) {
  return (
    <MenuPrimitive.Trigger
      className={(state) =>
        stylex.props(
          animationStyles.transition,
          overrideSx,
        ).className
      }
      {...props}
    />
  );
}

function MenuPortal(props: MenuPrimitive.Portal.Props) {
  return <MenuPrimitive.Portal {...props} />;
}

function MenuPositioner(props: MenuPrimitive.Positioner.Props) {
  return <MenuPrimitive.Positioner {...props} />;
}

function MenuPopup({ sx: overrideSx, children, ...props }: MenuPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <MenuPrimitive.Popup
      {...stylex.props(
        styles.popup,
        shouldAnimate && overlayAnimations.popup,
        overrideSx,
      )}
      {...props}
    >
      {children}
    </MenuPrimitive.Popup>
  );
}

function MenuItem({ destructive = false, sx: overrideSx, ...props }: MenuItemProps) {
  return (
    <MenuPrimitive.Item
      className={(state) =>
        stylex.props(
          styles.item,
          destructive && styles.destructiveItem,
          state.highlighted && styles.itemHighlighted,
          state.disabled && styles.itemDisabled,
          state.focusVisible && styles.itemFocusVisible,
          overrideSx,
        ).className
      }
      {...props}
    />
  );
}

function MenuSeparator({ sx: overrideSx, ...props }: MenuSeparatorProps) {
  return (
    <MenuPrimitive.Separator
      {...stylex.props(styles.separator, overrideSx)}
      {...props}
    />
  );
}

function MenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group {...props} />;
}

function MenuGroupLabel({ sx: overrideSx, ...props }: MenuGroupLabelProps) {
  return (
    <MenuPrimitive.GroupLabel
      {...stylex.props(styles.label, overrideSx)}
      {...props}
    />
  );
}

function MenuSubmenuTrigger({ sx: overrideSx, ...props }: MenuSubmenuTriggerProps) {
  return (
    <MenuPrimitive.SubmenuTrigger
      className={(state) =>
        stylex.props(
          styles.submenuTrigger,
          state.highlighted && styles.itemHighlighted,
          state.disabled && styles.itemDisabled,
          overrideSx,
        ).className
      }
      {...props}
    />
  );
}

function MenuCheckboxItem({ sx: overrideSx, ...props }: MenuCheckboxItemProps) {
  return (
    <MenuPrimitive.CheckboxItem
      className={(state) =>
        stylex.props(
          styles.checkboxItem,
          state.highlighted && styles.itemHighlighted,
          state.disabled && styles.itemDisabled,
          overrideSx,
        ).className
      }
      {...props}
    />
  );
}

function MenuCheckboxItemIndicator(props: MenuPrimitive.CheckboxItemIndicator.Props) {
  return <MenuPrimitive.CheckboxItemIndicator {...props} />;
}

function MenuRadioGroup(props: MenuRadioGroupProps) {
  return <MenuPrimitive.RadioGroup {...props} />;
}

function MenuRadioItem({ sx: overrideSx, ...props }: MenuRadioItemProps) {
  return (
    <MenuPrimitive.RadioItem
      className={(state) =>
        stylex.props(
          styles.radioItem,
          state.highlighted && styles.itemHighlighted,
          state.disabled && styles.itemDisabled,
          overrideSx,
        ).className
      }
      {...props}
    />
  );
}

function MenuRadioItemIndicator(props: MenuPrimitive.RadioItemIndicator.Props) {
  return <MenuPrimitive.RadioItemIndicator {...props} />;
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
  SubmenuTrigger: MenuSubmenuTrigger,
  CheckboxItem: MenuCheckboxItem,
  CheckboxItemIndicator: MenuCheckboxItemIndicator,
  RadioGroup: MenuRadioGroup,
  RadioItem: MenuRadioItem,
  RadioItemIndicator: MenuRadioItemIndicator,
};
