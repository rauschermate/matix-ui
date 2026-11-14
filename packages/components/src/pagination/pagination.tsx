// No "use client" — this is a server component
//
// Pagination is pure presentational. The consumer owns page state and
// renders `active` on whichever item represents the current page. Each item
// is a link so it's server-renderable, shareable, and works without JS.

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLAttributes, AnchorHTMLAttributes, LiHTMLAttributes, ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '../_icons/icons';
import { styles } from './pagination.styles';
import { cx } from '../_utils/cx';

interface SxProps {
  sx?: StyleXStyles;
}

// ── Root ────────────────────────────────────────────────────────────

interface PaginationProps
  extends Omit<HTMLAttributes<HTMLElement>, 'className' | 'style'>, SxProps {}

export function Pagination({ sx: overrideSx, children, ...props }: PaginationProps) {
  return (
    <nav aria-label="pagination" {...props} className={cx(props, styles.root, overrideSx)}>
      {children}
    </nav>
  );
}

// ── List ────────────────────────────────────────────────────────────

function PaginationList({
  sx: overrideSx,
  children,
  ...props
}: Omit<HTMLAttributes<HTMLUListElement>, 'className' | 'style'> & SxProps) {
  return (
    <ul {...props} className={cx(props, styles.list, overrideSx)}>
      {children}
    </ul>
  );
}

// ── Item (wraps each list entry) ───────────────────────────────────

function PaginationItem({
  sx: overrideSx,
  children,
  ...props
}: Omit<LiHTMLAttributes<HTMLLIElement>, 'className' | 'style'> & SxProps) {
  return (
    <li {...props} className={cx(props, styles.item, overrideSx)}>
      {children}
    </li>
  );
}

// ── Link (page number) ─────────────────────────────────────────────

interface PaginationLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'style'>, SxProps {
  active?: boolean;
}

function PaginationLink({
  active = false,
  sx: overrideSx,
  children,
  ...props
}: PaginationLinkProps) {
  return (
    <a
      aria-current={active ? 'page' : undefined}
      {...props}
      className={cx(props, styles.link, active && styles.linkActive, overrideSx)}
    >
      {children}
    </a>
  );
}

// ── Previous / Next ────────────────────────────────────────────────

interface PaginationStepProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'style'>, SxProps {
  disabled?: boolean;
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: { previous?: ReactNode; next?: ReactNode };
}

function PaginationPrevious({
  disabled = false,
  sx: overrideSx,
  children,
  icons,
  ...props
}: PaginationStepProps) {
  return (
    <a
      // Custom children are the visible label, so the default name must not hide them.
      aria-label={children == null ? 'Go to previous page' : undefined}
      aria-disabled={disabled || undefined}
      // Without href an <a> loses the link role and with it aria-disabled.
      role={disabled ? 'link' : undefined}
      {...props}
      className={cx(
        props,
        styles.link,
        styles.stepLink,
        disabled && styles.linkDisabled,
        overrideSx,
      )}
      href={disabled ? undefined : props.href}
      tabIndex={disabled ? -1 : props.tabIndex}
    >
      <span {...stylex.props(styles.icon)}>{icons?.previous ?? <ChevronLeftIcon size={14} />}</span>
      {children ?? 'Previous'}
    </a>
  );
}

function PaginationNext({
  disabled = false,
  sx: overrideSx,
  children,
  icons,
  ...props
}: PaginationStepProps) {
  return (
    <a
      // Custom children are the visible label, so the default name must not hide them.
      aria-label={children == null ? 'Go to next page' : undefined}
      aria-disabled={disabled || undefined}
      // Without href an <a> loses the link role and with it aria-disabled.
      role={disabled ? 'link' : undefined}
      {...props}
      className={cx(
        props,
        styles.link,
        styles.stepLink,
        disabled && styles.linkDisabled,
        overrideSx,
      )}
      href={disabled ? undefined : props.href}
      tabIndex={disabled ? -1 : props.tabIndex}
    >
      {children ?? 'Next'}
      <span {...stylex.props(styles.icon)}>{icons?.next ?? <ChevronRightIcon size={14} />}</span>
    </a>
  );
}

// ── Ellipsis ───────────────────────────────────────────────────────

function PaginationEllipsis({
  sx: overrideSx,
  ...props
}: Omit<HTMLAttributes<HTMLSpanElement>, 'className' | 'style'> & SxProps) {
  return (
    <span
      role="presentation"
      aria-hidden="true"
      {...props}
      className={cx(props, styles.ellipsis, overrideSx)}
    >
      …
    </span>
  );
}

// ── Attach sub-components ──────────────────────────────────────────

Pagination.List = PaginationList;
Pagination.Item = PaginationItem;
Pagination.Link = PaginationLink;
Pagination.Previous = PaginationPrevious;
Pagination.Next = PaginationNext;
Pagination.Ellipsis = PaginationEllipsis;
