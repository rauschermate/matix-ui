'use client';

import { forwardRef } from 'react';
import { ScrollArea as ScrollAreaPrimitive } from '@base-ui/react/scroll-area';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './scroll-area.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type ScrollAreaOrientation = 'vertical' | 'horizontal' | 'both';

interface ScrollAreaRootProps extends Omit<ScrollAreaPrimitive.Root.Props, 'className'> {
  orientation?: ScrollAreaOrientation;
  sx?: StyleXStyles;
}

interface ScrollAreaViewportProps extends Omit<ScrollAreaPrimitive.Viewport.Props, 'className'> {
  sx?: StyleXStyles;
}

interface ScrollAreaScrollbarProps extends Omit<ScrollAreaPrimitive.Scrollbar.Props, 'className'> {
  sx?: StyleXStyles;
}

interface ScrollAreaThumbProps extends Omit<ScrollAreaPrimitive.Thumb.Props, 'className'> {
  sx?: StyleXStyles;
}

interface ScrollAreaCornerProps extends Omit<ScrollAreaPrimitive.Corner.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function ScrollAreaRoot({ sx: overrideSx, children, ...props }: ScrollAreaRootProps) {
  return (
    <ScrollAreaPrimitive.Root {...props} className={cx(props, styles.root, overrideSx)}>
      {children}
    </ScrollAreaPrimitive.Root>
  );
}

const ScrollAreaViewport = forwardRef<HTMLDivElement, ScrollAreaViewportProps>(
  function ScrollAreaViewport({ sx: overrideSx, ...props }, ref) {
    return (
      <ScrollAreaPrimitive.Viewport
        ref={ref}
        {...props}
        className={cx(props, styles.viewport, overrideSx)}
      />
    );
  },
);
ScrollAreaViewport.displayName = 'ScrollArea.Viewport';

function ScrollAreaScrollbar({
  sx: overrideSx,
  orientation = 'vertical',
  ...props
}: ScrollAreaScrollbarProps) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      orientation={orientation}
      {...props}
      className={cx(
        props,
        styles.scrollbar,
        orientation === 'vertical' ? styles.scrollbarVertical : styles.scrollbarHorizontal,
        overrideSx,
      )}
    />
  );
}

function ScrollAreaThumb({ sx: overrideSx, ...props }: ScrollAreaThumbProps) {
  return <ScrollAreaPrimitive.Thumb {...props} className={cx(props, styles.thumb, overrideSx)} />;
}

function ScrollAreaCorner({ sx: overrideSx, ...props }: ScrollAreaCornerProps) {
  return <ScrollAreaPrimitive.Corner {...props} className={cx(props, styles.corner, overrideSx)} />;
}

// ── Compound export ─────────────────────────────────────────────────

export const ScrollArea = {
  Root: ScrollAreaRoot,
  Viewport: ScrollAreaViewport,
  Scrollbar: ScrollAreaScrollbar,
  Thumb: ScrollAreaThumb,
  Corner: ScrollAreaCorner,
};
