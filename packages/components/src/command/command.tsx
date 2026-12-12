'use client';

import type { ReactElement, ReactNode } from 'react';
import { Autocomplete as AutocompletePrimitive } from '@base-ui/react/autocomplete';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { styles as menuStyles } from '../menu/menu.styles';
import { styles as dialogStyles, overlayAnimations } from '../dialog/dialog.styles';
import { styles } from './command.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

// Base UI types a group with an index signature, which an `interface` does not satisfy.
type CommandItems<Value> = readonly Value[] | readonly { items: readonly Value[] }[];

interface CommandRootProps<Value> extends Omit<
  AutocompletePrimitive.Root.Props<Value>,
  'inline' | 'open' | 'items' | 'filteredItems'
> {
  /** The items, flat or in groups of `{ items }`. The filter and `Command.Empty` need them. */
  items?: CommandItems<Value>;
  /** Items you filtered yourself, in the same shape as `items`. */
  filteredItems?: CommandItems<Value>;
}

interface CommandInputProps extends Omit<AutocompletePrimitive.Input.Props, 'className'> {
  sx?: StyleXStyles;
}

interface CommandListProps extends Omit<AutocompletePrimitive.List.Props, 'className'> {
  sx?: StyleXStyles;
}

interface CommandGroupProps extends Omit<AutocompletePrimitive.Group.Props, 'className'> {
  sx?: StyleXStyles;
}

interface CommandGroupLabelProps extends Omit<AutocompletePrimitive.GroupLabel.Props, 'className'> {
  sx?: StyleXStyles;
}

interface CommandItemProps extends Omit<AutocompletePrimitive.Item.Props, 'className'> {
  /** An icon before the label. Pass an element from your icon library with a size of `1em`. */
  icon?: ReactNode;
  /** A key hint at the end of the row, usually a `Kbd` or `Kbd.Group`. */
  shortcut?: ReactNode;
  sx?: StyleXStyles;
}

interface CommandSeparatorProps extends Omit<AutocompletePrimitive.Separator.Props, 'className'> {
  sx?: StyleXStyles;
}

interface CommandEmptyProps extends Omit<AutocompletePrimitive.Empty.Props, 'className'> {
  sx?: StyleXStyles;
}

interface CommandDialogProps extends Omit<DialogPrimitive.Root.Props, 'children'> {
  children?: ReactNode;
  /** Accessible name of the dialog. Default "Command menu" */
  label?: string;
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

// Base UI types `items` per overload; one signature takes both flat and grouped lists.
const AutocompleteRoot = AutocompletePrimitive.Root as (
  props: AutocompletePrimitive.Root.Props<unknown>,
) => ReactElement;

// The list is always on screen, so the root is inline and open. The first match
// stays highlighted, so Enter runs it without an arrow key first.
function CommandRoot<Value>(props: CommandRootProps<Value>) {
  return (
    <AutocompleteRoot
      autoHighlight="always"
      keepHighlight
      {...(props as AutocompletePrimitive.Root.Props<unknown>)}
      inline
      open
    />
  );
}

function CommandInput({ sx: overrideSx, ...props }: CommandInputProps) {
  return <AutocompletePrimitive.Input {...props} className={cx(props, styles.input, overrideSx)} />;
}

function CommandList({ sx: overrideSx, ...props }: CommandListProps) {
  return <AutocompletePrimitive.List {...props} className={cx(props, styles.list, overrideSx)} />;
}

function CommandGroup({ sx: overrideSx, ...props }: CommandGroupProps) {
  return <AutocompletePrimitive.Group {...props} className={cx(props, overrideSx)} />;
}

function CommandGroupLabel({ sx: overrideSx, ...props }: CommandGroupLabelProps) {
  return (
    <AutocompletePrimitive.GroupLabel
      {...props}
      className={cx(props, menuStyles.label, overrideSx)}
    />
  );
}

function CommandItem({ icon, shortcut, sx: overrideSx, children, ...props }: CommandItemProps) {
  return (
    <AutocompletePrimitive.Item
      {...props}
      className={(state) =>
        cx(
          props,
          menuStyles.item,
          styles.item,
          state.highlighted && menuStyles.itemHighlighted,
          state.disabled && menuStyles.itemDisabled,
          overrideSx,
        )
      }
    >
      {icon != null && (
        <span aria-hidden="true" {...stylex.props(styles.icon)}>
          {icon}
        </span>
      )}
      <span {...stylex.props(styles.label)}>{children}</span>
      {shortcut != null && <span {...stylex.props(styles.shortcut)}>{shortcut}</span>}
    </AutocompletePrimitive.Item>
  );
}

function CommandSeparator({ sx: overrideSx, ...props }: CommandSeparatorProps) {
  return (
    <AutocompletePrimitive.Separator
      {...props}
      className={cx(props, menuStyles.separator, overrideSx)}
    />
  );
}

function CommandEmpty({ sx: overrideSx, ...props }: CommandEmptyProps) {
  return <AutocompletePrimitive.Empty {...props} className={cx(props, styles.empty, overrideSx)} />;
}

function CommandDialog({
  label = 'Command menu',
  sx: overrideSx,
  children,
  ...props
}: CommandDialogProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <DialogPrimitive.Root {...props}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop
          className={
            stylex.props(dialogStyles.backdrop, shouldAnimate && overlayAnimations.backdrop)
              .className
          }
        />
        <DialogPrimitive.Popup
          aria-label={label}
          className={
            stylex.props(
              dialogStyles.popup,
              shouldAnimate && overlayAnimations.popup,
              styles.dialogPopup,
              overrideSx,
            ).className
          }
        >
          {children}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Command = {
  Root: CommandRoot,
  Input: CommandInput,
  List: CommandList,
  Group: CommandGroup,
  GroupLabel: CommandGroupLabel,
  Collection: AutocompletePrimitive.Collection,
  Item: CommandItem,
  Separator: CommandSeparator,
  Empty: CommandEmpty,
  Dialog: CommandDialog,
};
