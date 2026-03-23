'use client';

import { Menu as BaseMenu } from '@base-ui-components/react/menu';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { animationStyles } from '@matix/core/animation/styles';
import { styles, overlayAnimations } from './menu.styles';

// ── Types ──────────────────────────────────────────────────────────

interface MenuRootProps extends BaseMenu.Root.Props {}

interface MenuTriggerProps extends Omit<BaseMenu.Trigger.Props, 'className'> {
  sx?: StyleXStyles;
}

interface MenuPopupProps extends Omit<BaseMenu.Popup.Props, 'className'> {
  sx?: StyleXStyles;
}

interface MenuItemProps extends Omit<BaseMenu.Item.Props, 'className'> {
  /** Renders the item in a destructive/danger color */
  destructive?: boolean;
  sx?: StyleXStyles;
}

interface MenuSeparatorProps extends Omit<BaseMenu.Separator.Props, 'className'> {
  sx?: StyleXStyles;
}

interface MenuGroupLabelProps extends Omit<BaseMenu.GroupLabel.Props, 'className'> {
  sx?: StyleXStyles;
}

interface MenuSubmenuTriggerProps extends Omit<BaseMenu.SubmenuTrigger.Props, 'className'> {
  sx?: StyleXStyles;
}

interface MenuCheckboxItemProps extends Omit<BaseMenu.CheckboxItem.Props, 'className'> {
  sx?: StyleXStyles;
}

interface MenuRadioGroupProps extends BaseMenu.RadioGroup.Props {}

interface MenuRadioItemProps extends Omit<BaseMenu.RadioItem.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function MenuRoot(props: MenuRootProps) {
  return <BaseMenu.Root {...props} />;
}

function MenuTrigger({ sx: overrideSx, ...props }: MenuTriggerProps) {
  return (
    <BaseMenu.Trigger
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

function MenuPortal(props: BaseMenu.Portal.Props) {
  return <BaseMenu.Portal {...props} />;
}

function MenuPositioner(props: BaseMenu.Positioner.Props) {
  return <BaseMenu.Positioner {...props} />;
}

function MenuPopup({ sx: overrideSx, children, ...props }: MenuPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <BaseMenu.Popup
      {...stylex.props(
        styles.popup,
        shouldAnimate && overlayAnimations.popup,
        overrideSx,
      )}
      {...props}
    >
      {children}
    </BaseMenu.Popup>
  );
}

function MenuItem({ destructive = false, sx: overrideSx, ...props }: MenuItemProps) {
  return (
    <BaseMenu.Item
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
    <BaseMenu.Separator
      {...stylex.props(styles.separator, overrideSx)}
      {...props}
    />
  );
}

function MenuGroup(props: BaseMenu.Group.Props) {
  return <BaseMenu.Group {...props} />;
}

function MenuGroupLabel({ sx: overrideSx, ...props }: MenuGroupLabelProps) {
  return (
    <BaseMenu.GroupLabel
      {...stylex.props(styles.label, overrideSx)}
      {...props}
    />
  );
}

function MenuSubmenuTrigger({ sx: overrideSx, ...props }: MenuSubmenuTriggerProps) {
  return (
    <BaseMenu.SubmenuTrigger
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
    <BaseMenu.CheckboxItem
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

function MenuCheckboxItemIndicator(props: BaseMenu.CheckboxItemIndicator.Props) {
  return <BaseMenu.CheckboxItemIndicator {...props} />;
}

function MenuRadioGroup(props: MenuRadioGroupProps) {
  return <BaseMenu.RadioGroup {...props} />;
}

function MenuRadioItem({ sx: overrideSx, ...props }: MenuRadioItemProps) {
  return (
    <BaseMenu.RadioItem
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

function MenuRadioItemIndicator(props: BaseMenu.RadioItemIndicator.Props) {
  return <BaseMenu.RadioItemIndicator {...props} />;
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
