'use client';

import { forwardRef, useId, useRef } from 'react';
import type { HTMLAttributes, KeyboardEvent, PointerEvent, ReactElement, ReactNode } from 'react';
import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import { useRender } from '@base-ui/react/use-render';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useComposedRefs } from '@matixui/core';
import { ChevronDownIcon } from '../_icons/icons';
import { cx } from '../_utils/cx';
import { surfaceStyles } from '../_utils/surface.styles';
import { DRAG_WIDTH, rootMarker, styles } from './sidebar.styles';

// ── Types ──────────────────────────────────────────────────────────

type SidebarWidth = 'rail' | 'compact' | 'full';

interface SidebarLabels {
  /** The name of the resize handle. Default: "Resize sidebar". */
  handle?: string;
  /** The value text of the handle for each width. */
  rail?: string;
  compact?: string;
  full?: string;
}

interface SidebarRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  /** The width when the sidebar mounts, if you do not control it. Default: `full`. */
  defaultWidth?: SidebarWidth;
  /** The width, if you control it. Pair it with `onWidthChange`. */
  width?: SidebarWidth;
  /** Runs when a drag ends on a new width, or when a key on the handle picks one. */
  onWidthChange?: (width: SidebarWidth) => void;
  /** Shows the drag handle on the inline-end edge. Default: `true`. */
  resizable?: boolean;
  /** Replaces the text that screen readers announce for the handle. */
  labels?: SidebarLabels;
  sx?: StyleXStyles;
}

interface SidebarPartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
}

interface SidebarContentProps extends Omit<HTMLAttributes<HTMLElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
}

interface SidebarItemProps extends Omit<HTMLAttributes<HTMLElement>, 'className' | 'style'> {
  /** An icon before the label. It stays in view in the rail. Size it to 16px or `1em`. */
  icon?: ReactNode;
  /** A number or a Badge at the end. Only the full width shows it. */
  count?: ReactNode;
  /** Makes the item a link. Without `href` or `render`, the item is a button. */
  href?: string;
  /** Marks the current page. The item gets the active look. */
  'aria-current'?: HTMLAttributes<HTMLElement>['aria-current'];
  disabled?: boolean;
  /** The element to render, for example a router `<Link />`. As in Base UI. */
  render?: ReactElement | ((props: HTMLAttributes<HTMLElement>) => ReactElement);
  sx?: StyleXStyles;
}

interface SidebarSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  /** The heading of the section. Only the full width shows it. */
  label?: ReactNode;
  /** Lets the label open and close the section. Default: `true` when there is a label. */
  collapsible?: boolean;
  /** Default: `true`. */
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  sx?: StyleXStyles;
}

// ── Widths ──────────────────────────────────────────────────────────

const WIDTHS: SidebarWidth[] = ['rail', 'compact', 'full'];
// The middle points between 52px, 176px, and 264px. Keep them in step with the styles.
const COMPACT_FROM = 114;
const FULL_FROM = 220;
// A press that moves less than this is a click, and a click toggles the rail.
const CLICK_SLOP = 3;

const DEFAULT_LABELS = {
  handle: 'Resize sidebar',
  rail: 'Icons only',
  compact: 'Icons and labels',
  full: 'Full',
};

// Not the shared `isRtl`: a second user moves it into its own chunk, and
// the date pickers pay for the extra file.
function rtl(element: Element): boolean {
  return getComputedStyle(element).direction === 'rtl';
}

function widthAt(pixels: number): SidebarWidth {
  return pixels < COMPACT_FROM ? 'rail' : pixels < FULL_FROM ? 'compact' : 'full';
}

// ── Sub-components ──────────────────────────────────────────────────

// The width lives in `data-width` on the DOM, not in React state, so a drag
// re-renders nothing. In controlled mode the attribute goes back to the
// `width` prop after each change, and the next render applies the new value.
const SidebarRoot = forwardRef<HTMLDivElement, SidebarRootProps>(function SidebarRoot(
  {
    defaultWidth = 'full',
    width,
    onWidthChange,
    resizable = true,
    labels,
    sx: overrideSx,
    children,
    ...props
  },
  ref,
) {
  const own = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const composed = useComposedRefs(own, ref);
  const initial = useRef(width ?? defaultWidth).current;
  const shown = width ?? initial;
  const committed = useRef(shown);
  const lastOpen = useRef<SidebarWidth>(shown === 'rail' ? 'full' : shown);
  if (width !== undefined) {
    committed.current = width;
    if (width !== 'rail') lastOpen.current = width;
  }
  const generatedId = useId();
  const id = props.id ?? generatedId;
  const text = { ...DEFAULT_LABELS, ...labels };

  function show(next: SidebarWidth) {
    own.current?.setAttribute('data-width', next);
    handle.current?.setAttribute('aria-valuenow', String(WIDTHS.indexOf(next)));
    handle.current?.setAttribute('aria-valuetext', text[next]);
  }

  function commit(next: SidebarWidth) {
    const previous = committed.current;
    if (width === undefined) committed.current = next;
    if (next !== 'rail') lastOpen.current = next;
    show(committed.current);
    if (next !== previous) onWidthChange?.(next);
  }

  function toggle() {
    commit(committed.current === 'rail' ? lastOpen.current : 'rail');
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const root = own.current;
    if (!root) return;
    const index = WIDTHS.indexOf(committed.current);
    const wider = rtl(root) ? 'ArrowLeft' : 'ArrowRight';
    const narrower = rtl(root) ? 'ArrowRight' : 'ArrowLeft';
    let next: SidebarWidth | undefined;
    if (event.key === wider) next = WIDTHS[Math.min(index + 1, 2)];
    else if (event.key === narrower) next = WIDTHS[Math.max(index - 1, 0)];
    else if (event.key === 'Home') next = 'rail';
    else if (event.key === 'End') next = 'full';
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggle();
      return;
    }
    if (!next) return;
    event.preventDefault();
    commit(next);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const root = own.current;
    if (!root || event.button !== 0) return;
    event.preventDefault();
    const target = event.currentTarget;
    target.setPointerCapture?.(event.pointerId);
    const flipped = rtl(root);
    const box = root.getBoundingClientRect();
    const edge = flipped ? box.right : box.left;
    const startX = event.clientX;
    let pixels = box.width;
    let moved = false;

    const move = (moveEvent: globalThis.PointerEvent) => {
      if (!moved && Math.abs(moveEvent.clientX - startX) < CLICK_SLOP) return;
      if (!moved) root.setAttribute('data-resizing', '');
      moved = true;
      pixels = flipped ? edge - moveEvent.clientX : moveEvent.clientX - edge;
      root.style.setProperty(DRAG_WIDTH, `${pixels}px`);
      show(widthAt(pixels));
    };
    const end = (endEvent: globalThis.PointerEvent) => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', end);
      target.removeEventListener('pointercancel', end);
      if (!moved) {
        if (endEvent.type === 'pointerup') toggle();
        return;
      }
      root.removeAttribute('data-resizing');
      root.style.removeProperty(DRAG_WIDTH);
      commit(widthAt(pixels));
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', end);
    target.addEventListener('pointercancel', end);
  }

  return (
    <div
      {...props}
      id={id}
      ref={composed}
      data-width={shown}
      data-surface=""
      {...cx(props, rootMarker, surfaceStyles.controls, styles.root, overrideSx)}
    >
      {children}
      {resizable && (
        <div
          ref={handle}
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-controls={id}
          aria-label={text.handle}
          aria-valuemin={0}
          aria-valuemax={2}
          aria-valuenow={WIDTHS.indexOf(shown)}
          aria-valuetext={text[shown]}
          onPointerDown={onPointerDown}
          onKeyDown={onKeyDown}
          {...stylex.props(styles.handle)}
        />
      )}
    </div>
  );
});

function SidebarHeader({ sx: overrideSx, ...props }: SidebarPartProps) {
  return <div {...props} {...cx(props, styles.header, overrideSx)} />;
}

function SidebarContent({ sx: overrideSx, ...props }: SidebarContentProps) {
  return <nav {...props} {...cx(props, styles.content, overrideSx)} />;
}

function SidebarFooter({ sx: overrideSx, ...props }: SidebarPartProps) {
  return <div {...props} {...cx(props, styles.footer, overrideSx)} />;
}

const SidebarItem = forwardRef<HTMLElement, SidebarItemProps>(function SidebarItem(
  { icon, count, render, disabled, sx: overrideSx, children, ...props },
  ref,
) {
  const link = props.href != null;
  const element = useRender({
    render,
    ref,
    defaultTagName: link ? 'a' : 'button',
    props: {
      ...(render || link ? null : { type: 'button', disabled }),
      ...(disabled && (render || link) ? { 'aria-disabled': true } : null),
      ...props,
      ...cx(props, styles.item, disabled && styles.itemDisabled, overrideSx),
      children: (
        <>
          {icon != null && (
            <span aria-hidden="true" {...stylex.props(styles.icon)}>
              {icon}
            </span>
          )}
          <span {...stylex.props(styles.label, styles.labelRail)}>{children}</span>
          {count != null && (
            <>
              {/* The space keeps the count apart from the label in the accessible name. */}{' '}
              <span {...stylex.props(styles.count)}>{count}</span>
            </>
          )}
        </>
      ),
    },
  });
  return element;
});

function SidebarGroup({ sx: overrideSx, ...props }: SidebarPartProps) {
  return <div role="group" {...props} {...cx(props, styles.group, overrideSx)} />;
}

function SidebarSection({
  label,
  collapsible = label != null,
  defaultOpen = true,
  open,
  onOpenChange,
  sx: overrideSx,
  children,
  ...props
}: SidebarSectionProps) {
  const labelId = useId();
  const labelled = label != null;

  if (!labelled || !collapsible) {
    return (
      <div
        role="group"
        aria-labelledby={labelled ? labelId : undefined}
        {...props}
        {...cx(props, styles.section, labelled && styles.sectionLabelled, overrideSx)}
      >
        {labelled && (
          <div id={labelId} {...stylex.props(styles.sectionLabel)}>
            <span {...stylex.props(styles.sectionText)}>{label}</span>
          </div>
        )}
        {children}
      </div>
    );
  }

  return (
    <CollapsiblePrimitive.Root
      {...props}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
      {...cx(props, styles.section, styles.sectionLabelled, overrideSx)}
    >
      <CollapsiblePrimitive.Trigger
        {...stylex.props(rootMarker, styles.sectionLabel, styles.sectionTrigger)}
      >
        <span id={labelId} {...stylex.props(styles.sectionText)}>
          {label}
        </span>
        <span aria-hidden="true" {...stylex.props(styles.caret)}>
          <ChevronDownIcon size={12} {...stylex.props(styles.caretIcon)} />
        </span>
      </CollapsiblePrimitive.Trigger>
      <CollapsiblePrimitive.Panel
        keepMounted
        role="group"
        aria-labelledby={labelId}
        className={(state) => cx({}, styles.panel, !state.open && styles.panelClosed).className}
      >
        {children}
      </CollapsiblePrimitive.Panel>
    </CollapsiblePrimitive.Root>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Sidebar = {
  Root: SidebarRoot,
  Header: SidebarHeader,
  Content: SidebarContent,
  Footer: SidebarFooter,
  Section: SidebarSection,
  Item: SidebarItem,
  Group: SidebarGroup,
};

export type {
  SidebarWidth,
  SidebarLabels,
  SidebarRootProps,
  SidebarPartProps,
  SidebarContentProps,
  SidebarItemProps,
  SidebarSectionProps,
};
