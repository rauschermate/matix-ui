'use client';

import {
  useEffect,
  useRef,
  type ComponentProps,
  type FocusEvent,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { Button } from '../button/button';
import { FADE_LEFT, FADE_RIGHT, styles, wrapMarker } from './suggestion.styles';
import { cx } from '../_utils/cx';

interface SuggestionRootProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'className' | 'style' | 'onSelect'
> {
  /** Wraps the items onto more lines. Without it, the row scrolls on the inline axis. */
  wrap?: boolean;
  /** Called with the text of the item the user clicks. */
  onSelect?: (text: string) => void;
  sx?: StyleXStyles;
}

interface SuggestionItemProps extends Omit<ComponentProps<typeof Button>, 'value'> {
  /** The text for `onSelect`. Defaults to the children, if they are a string. */
  value?: string;
  children?: ReactNode;
}

const VALUE = 'data-suggestion';

function SuggestionRoot({
  wrap = false,
  onSelect,
  onClick,
  onFocus,
  sx: overrideSx,
  ...props
}: SuggestionRootProps) {
  const ref = useRef<HTMLDivElement>(null);

  // The fade shows only on a side with more items. The values are physical,
  // as the mask is: in a right-to-left row the start is on the right.
  useEffect(() => {
    const row = ref.current;
    if (!row || wrap) return;
    const rtl = getComputedStyle(row).direction === 'rtl';
    const update = () => {
      const max = row.scrollWidth - row.clientWidth;
      const fromStart = Math.abs(row.scrollLeft);
      const start = fromStart > 1 ? '1' : '0';
      const end = fromStart < max - 1 ? '1' : '0';
      row.style.setProperty(rtl ? FADE_RIGHT : FADE_LEFT, start);
      row.style.setProperty(rtl ? FADE_LEFT : FADE_RIGHT, end);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(row);
    row.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      row.removeEventListener('scroll', update);
      row.style.removeProperty(FADE_LEFT);
      row.style.removeProperty(FADE_RIGHT);
    };
  }, [wrap]);

  function click(event: MouseEvent<HTMLDivElement>) {
    onClick?.(event);
    const item = (event.target as Element).closest(`[${VALUE}]`);
    if (event.defaultPrevented || !item || !event.currentTarget.contains(item)) return;
    onSelect?.(item.getAttribute(VALUE) ?? '');
  }

  // Browsers scroll a focused item into view, but not clear of the fade.
  function focus(event: FocusEvent<HTMLDivElement>) {
    onFocus?.(event);
    if (!wrap && event.target !== event.currentTarget) {
      event.target.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }
  }

  return (
    <div
      ref={ref}
      role="group"
      aria-label={props['aria-labelledby'] ? undefined : 'Suggestions'}
      data-wrap={wrap ? '' : undefined}
      {...props}
      onClick={click}
      onFocus={focus}
      className={cx(props, styles.root, wrap && styles.wrap, wrap && wrapMarker, overrideSx)}
    />
  );
}

function SuggestionItem({ value, children, sx: overrideSx, ...props }: SuggestionItemProps) {
  const { animate } = useMatixConfig();
  const text = value ?? (typeof children === 'string' ? children : undefined);
  return (
    <Button
      variant="outline"
      size="sm"
      {...{ [VALUE]: text }}
      {...props}
      sx={[styles.item, animate !== false && styles.enter, overrideSx]}
    >
      {children}
    </Button>
  );
}

export const Suggestion = {
  Root: SuggestionRoot,
  Item: SuggestionItem,
};

export type { SuggestionRootProps, SuggestionItemProps };
