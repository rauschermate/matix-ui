// No "use client" — this is a server component
//
// Pagination is pure presentational. The consumer owns page state and
// renders `active` on whichever item represents the current page. Each item
// is a link so it's server-renderable, shareable, and works without JS.

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type {
  HTMLAttributes,
  AnchorHTMLAttributes,
  LiHTMLAttributes,
} from 'react';
import { styles } from './pagination.styles';

interface SxProps {
  sx?: StyleXStyles;
}

// ── Root ────────────────────────────────────────────────────────────

interface PaginationProps
  extends Omit<HTMLAttributes<HTMLElement>, 'className' | 'style'>,
    SxProps {}

export function Pagination({
  sx: overrideSx,
  children,
  ...props
}: PaginationProps) {
  return (
    <nav
      aria-label="pagination"
      {...stylex.props(styles.root, overrideSx)}
      {...props}
    >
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
    <ul {...stylex.props(styles.list, overrideSx)} {...props}>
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
    <li {...stylex.props(styles.item, overrideSx)} {...props}>
      {children}
    </li>
  );
}

// ── Link (page number) ─────────────────────────────────────────────

interface PaginationLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'style'>,
    SxProps {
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
      {...stylex.props(styles.link, active && styles.linkActive, overrideSx)}
      {...props}
    >
      {children}
    </a>
  );
}

// ── Previous / Next ────────────────────────────────────────────────

interface PaginationStepProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'style'>,
    SxProps {
  disabled?: boolean;
}

const ChevronLeft = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...stylex.props(styles.icon)}
  >
    <path
      d="M10 4L6 8L10 12"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ChevronRight = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...stylex.props(styles.icon)}
  >
    <path
      d="M6 4L10 8L6 12"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function PaginationPrevious({
  disabled = false,
  sx: overrideSx,
  children,
  ...props
}: PaginationStepProps) {
  return (
    <a
      aria-label="Go to previous page"
      aria-disabled={disabled || undefined}
      {...stylex.props(
        styles.link,
        styles.stepLink,
        disabled && styles.linkDisabled,
        overrideSx,
      )}
      {...props}
    >
      <ChevronLeft />
      {children ?? 'Previous'}
    </a>
  );
}

function PaginationNext({
  disabled = false,
  sx: overrideSx,
  children,
  ...props
}: PaginationStepProps) {
  return (
    <a
      aria-label="Go to next page"
      aria-disabled={disabled || undefined}
      {...stylex.props(
        styles.link,
        styles.stepLink,
        disabled && styles.linkDisabled,
        overrideSx,
      )}
      {...props}
    >
      {children ?? 'Next'}
      <ChevronRight />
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
      {...stylex.props(styles.ellipsis, overrideSx)}
      {...props}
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
