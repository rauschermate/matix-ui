'use client';

import { forwardRef } from 'react';
import { ScrollArea as ScrollAreaPrimitive } from '@base-ui/react/scroll-area';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './scroll-area.styles';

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
    <ScrollAreaPrimitive.Root {...stylex.props(styles.root, overrideSx)} {...props}>
      {children}
    </ScrollAreaPrimitive.Root>
  );
}

const ScrollAreaViewport = forwardRef<HTMLDivElement, ScrollAreaViewportProps>(
  function ScrollAreaViewport({ sx: overrideSx, ...props }, ref) {
    return (
      <ScrollAreaPrimitive.Viewport
        ref={ref}
        {...stylex.props(styles.viewport, overrideSx)}
        {...props}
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
      {...stylex.props(
        styles.scrollbar,
        orientation === 'vertical' ? styles.scrollbarVertical : styles.scrollbarHorizontal,
        overrideSx,
      )}
      {...props}
    />
  );
}

function ScrollAreaThumb({ sx: overrideSx, ...props }: ScrollAreaThumbProps) {
  return <ScrollAreaPrimitive.Thumb {...stylex.props(styles.thumb, overrideSx)} {...props} />;
}

function ScrollAreaCorner({ sx: overrideSx, ...props }: ScrollAreaCornerProps) {
  return <ScrollAreaPrimitive.Corner {...stylex.props(styles.corner, overrideSx)} {...props} />;
}

// ── Compound export ─────────────────────────────────────────────────

export const ScrollArea = {
  Root: ScrollAreaRoot,
  Viewport: ScrollAreaViewport,
  Scrollbar: ScrollAreaScrollbar,
  Thumb: ScrollAreaThumb,
  Corner: ScrollAreaCorner,
};

// Named parts: React Server Components cannot read `ScrollArea.Root` from a client reference.
export {
  ScrollAreaRoot,
  ScrollAreaViewport,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaCorner,
};
