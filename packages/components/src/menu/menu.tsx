'use client';

import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { CheckIcon } from '../_icons/icons';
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
  return <MenuPrimitive.Trigger {...(overrideSx ? stylex.props(overrideSx) : {})} {...props} />;
}

function MenuPortal(props: MenuPrimitive.Portal.Props) {
  return <MenuPrimitive.Portal {...props} />;
}

function MenuPositioner(props: MenuPrimitive.Positioner.Props) {
  return (
    <MenuPrimitive.Positioner className={stylex.props(styles.positioner).className} {...props} />
  );
}

function MenuPopup({ sx: overrideSx, children, ...props }: MenuPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <MenuPrimitive.Popup
      {...stylex.props(styles.popup, shouldAnimate && overlayAnimations.popup, overrideSx)}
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
          styles.itemFocusVisible,
          overrideSx,
        ).className
      }
      {...props}
    />
  );
}

function MenuSeparator({ sx: overrideSx, ...props }: MenuSeparatorProps) {
  return <MenuPrimitive.Separator {...stylex.props(styles.separator, overrideSx)} {...props} />;
}

function MenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group {...props} />;
}

function MenuGroupLabel({ sx: overrideSx, ...props }: MenuGroupLabelProps) {
  return <MenuPrimitive.GroupLabel {...stylex.props(styles.label, overrideSx)} {...props} />;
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
      className={(state) =>
        stylex.props(styles.indicator, !state.checked && styles.indicatorHidden, overrideSx)
          .className
      }
      {...props}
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
      className={(state) =>
        stylex.props(styles.indicator, !state.checked && styles.indicatorHidden, overrideSx)
          .className
      }
      {...props}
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
  SubmenuTrigger: MenuSubmenuTrigger,
  CheckboxItem: MenuCheckboxItem,
  CheckboxItemIndicator: MenuCheckboxItemIndicator,
  RadioGroup: MenuRadioGroup,
  RadioItem: MenuRadioItem,
  RadioItemIndicator: MenuRadioItemIndicator,
};

// Named parts: React Server Components cannot read `Menu.Root` from a client reference.
export {
  MenuRoot,
  MenuTrigger,
  MenuPortal,
  MenuPositioner,
  MenuPopup,
  MenuItem,
  MenuSeparator,
  MenuGroup,
  MenuGroupLabel,
  MenuSubmenuTrigger,
  MenuCheckboxItem,
  MenuCheckboxItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRadioItemIndicator,
};
