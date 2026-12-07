'use client';

import type { ComponentProps, HTMLAttributes, MouseEvent, ReactNode } from 'react';
import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import type { StyleXStyles } from '@stylexjs/stylex';
import { IconButton } from '../icon-button/icon-button';
import { Tooltip } from '../tooltip/tooltip';
import { CopyIcon, CopyStatus, useCopy, type CopyIcons } from './message-copy';
import { styles } from './message.styles';
import { cx } from '../_utils/cx';

type MessageActionsReveal = 'always' | 'hover';

interface MessageActionsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  /**
   * `hover` hides the row until the pointer is over the turn or focus is in it.
   * On a touch screen the row stays visible.
   */
  reveal?: MessageActionsReveal;
  sx?: StyleXStyles;
  children?: ReactNode;
}

type IconButtonProps = ComponentProps<typeof IconButton>;

interface MessageActionProps extends Omit<
  IconButtonProps,
  'aria-label' | 'size' | 'variant' | 'count' | 'render' | 'nativeButton' | 'value'
> {
  /** The accessible name of the button, and the text of its tooltip. */
  label: string;
  /** Makes the action a toggle button with `aria-pressed` (controlled). */
  pressed?: boolean;
  /** Makes the action a toggle button with `aria-pressed` (uncontrolled). */
  defaultPressed?: boolean;
  /** Called when a toggle action changes its pressed state. */
  onPressedChange?: TogglePrimitive.Props['onPressedChange'];
}

interface MessageCopyActionProps extends Omit<
  MessageActionProps,
  'label' | 'children' | 'pressed' | 'defaultPressed' | 'onPressedChange'
> {
  /** The text to copy. Without it, the action copies the text of its `Message.Content`. */
  value?: string;
  /** The accessible name, and the text that the tooltip shows and a screen reader hears after a copy. */
  labels?: { copy?: string; copied?: string };
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: CopyIcons;
}

// One provider for the row: once a tooltip shows, the next one opens at once.
export function MessageActions({
  reveal = 'always',
  sx: overrideSx,
  ...props
}: MessageActionsProps) {
  return (
    <Tooltip.Provider>
      <div
        {...props}
        className={cx(
          props,
          styles.actions,
          reveal === 'hover' && styles.actionsReveal,
          overrideSx,
        )}
      />
    </Tooltip.Provider>
  );
}

function ActionWithTooltip({
  label,
  tooltip = label,
  closeOnClick,
  pressed,
  defaultPressed,
  onPressedChange,
  disabled,
  sx: overrideSx,
  children,
  ...props
}: MessageActionProps & { tooltip?: string; closeOnClick?: boolean }) {
  const toggle =
    pressed !== undefined || defaultPressed !== undefined || onPressedChange !== undefined;
  const button = (buttonProps: object, on: boolean) => (
    <IconButton
      {...buttonProps}
      disabled={disabled}
      variant="ghost"
      size="sm"
      aria-label={label}
      sx={[on && styles.pressed, overrideSx]}
    >
      {children}
    </IconButton>
  );

  // The toggle gets the props first, so it chains its own click handler with yours.
  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        closeOnClick={closeOnClick}
        render={
          toggle ? (
            <TogglePrimitive
              {...props}
              pressed={pressed}
              defaultPressed={defaultPressed}
              onPressedChange={onPressedChange}
              disabled={disabled}
              render={(toggleProps, state) => button(toggleProps, state.pressed)}
            />
          ) : (
            button(props, false)
          )
        }
      />
      <Tooltip.Portal>
        <Tooltip.Positioner sideOffset={6}>
          <Tooltip.Popup>{tooltip}</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function MessageAction(props: MessageActionProps) {
  return <ActionWithTooltip {...props} />;
}

export function MessageCopyAction({
  value,
  labels,
  icons,
  onClick,
  ...props
}: MessageCopyActionProps) {
  const { copied, copy } = useCopy();
  const copiedLabel = labels?.copied ?? 'Copied';

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event as Parameters<NonNullable<typeof onClick>>[0]);
    if (event.defaultPrevented) return;
    const content = event.currentTarget
      .closest('[data-message]')
      ?.querySelector<HTMLElement>('[data-message-content]');
    // innerText keeps the breaks between blocks; jsdom lacks it.
    const text = value ?? (content?.innerText || content?.textContent)?.trim();
    if (text) void copy(text);
  }

  return (
    <>
      <ActionWithTooltip
        {...props}
        label={labels?.copy ?? 'Copy'}
        tooltip={copied ? copiedLabel : undefined}
        // The tooltip stays open, so it can show the copied label.
        closeOnClick={false}
        onClick={handleClick}
      >
        <CopyIcon copied={copied} icons={icons} />
      </ActionWithTooltip>
      <CopyStatus copied={copied} label={copiedLabel} />
    </>
  );
}
