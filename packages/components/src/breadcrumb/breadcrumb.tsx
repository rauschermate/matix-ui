// No "use client" — this is a server component

import { cloneElement, isValidElement, type ReactElement } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type {
  CSSProperties,
  HTMLAttributes,
  AnchorHTMLAttributes,
  OlHTMLAttributes,
  LiHTMLAttributes,
} from 'react';
import { ChevronRightIcon } from '../_icons/icons';
import { styles } from './breadcrumb.styles';
import { cx } from '../_utils/cx';

// ── Shared prop type ────────────────────────────────────────────────

interface SxProps {
  sx?: StyleXStyles;
}

// ── Breadcrumb.Root ────────────────────────────────────────────────
//
// Semantic <nav aria-label="breadcrumb">. Contains a Breadcrumb.List.

interface BreadcrumbRootProps
  extends Omit<HTMLAttributes<HTMLElement>, 'className' | 'style'>, SxProps {}

export function Breadcrumb({ sx: overrideSx, children, ...props }: BreadcrumbRootProps) {
  return (
    <nav aria-label="breadcrumb" {...props} {...cx(props, styles.root, overrideSx)}>
      {children}
    </nav>
  );
}

// ── Breadcrumb.List ────────────────────────────────────────────────

interface BreadcrumbListProps
  extends Omit<OlHTMLAttributes<HTMLOListElement>, 'className' | 'style'>, SxProps {}

function BreadcrumbList({ sx: overrideSx, children, ...props }: BreadcrumbListProps) {
  return (
    <ol {...props} {...cx(props, styles.list, overrideSx)}>
      {children}
    </ol>
  );
}

// ── Breadcrumb.Item ────────────────────────────────────────────────

interface BreadcrumbItemProps
  extends Omit<LiHTMLAttributes<HTMLLIElement>, 'className' | 'style'>, SxProps {}

function BreadcrumbItem({ sx: overrideSx, children, ...props }: BreadcrumbItemProps) {
  return (
    <li {...props} {...cx(props, styles.item, overrideSx)}>
      {children}
    </li>
  );
}

// ── Breadcrumb.Link ────────────────────────────────────────────────
//
// Defaults to a native <a>. Pass `render` (e.g. Next.js `<Link />`) to put the
// link styles on another element without a second, nested anchor.

type AnchorProps = AnchorHTMLAttributes<HTMLAnchorElement>;

interface BreadcrumbLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'style'>, SxProps {
  /**
   * The element to render in place of the `<a>`, as in Base UI. An element
   * gets the link props merged in. A function gets them as its argument.
   */
  render?: ReactElement | ((props: AnchorProps) => ReactElement);
  /** @deprecated Use `render`. Merges the link styles onto the single child element. */
  asChild?: boolean;
}

// The element's own props win. Event handlers on both sides both run.
function mergeOnto(
  element: ReactElement<Record<string, unknown>>,
  ours: Record<string, unknown>,
  { className, style }: { className?: string; style?: CSSProperties },
) {
  const theirs = element.props;
  const merged: Record<string, unknown> = { ...ours };
  for (const key of Object.keys(theirs)) {
    const own = merged[key];
    const their = theirs[key];
    if (/^on[A-Z]/.test(key) && typeof own === 'function' && typeof their === 'function') {
      merged[key] = (...args: unknown[]) => {
        (their as (...a: unknown[]) => void)(...args);
        (own as (...a: unknown[]) => void)(...args);
      };
    } else {
      delete merged[key];
    }
  }
  const existing = theirs.className;
  return cloneElement(element, {
    ...merged,
    className: typeof existing === 'string' && existing ? `${existing} ${className}` : className,
    style: style ? { ...(theirs.style as CSSProperties), ...style } : theirs.style,
  });
}

function BreadcrumbLink({
  sx: overrideSx,
  render,
  asChild,
  children,
  ...props
}: BreadcrumbLinkProps) {
  const own = stylex.props(styles.link, overrideSx);
  if (typeof render === 'function') {
    return render({ ...props, ...own, children });
  }
  if (isValidElement<Record<string, unknown>>(render)) {
    return mergeOnto(render, { ...props, children }, own);
  }
  if (asChild && isValidElement<Record<string, unknown>>(children)) {
    return mergeOnto(children, props, own);
  }
  return (
    <a {...own} {...props}>
      {children}
    </a>
  );
}

// ── Breadcrumb.Page ────────────────────────────────────────────────
//
// The current page — a <span> with aria-current="page". Not a link.

interface BreadcrumbPageProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'className' | 'style'>, SxProps {}

function BreadcrumbPage({ sx: overrideSx, children, ...props }: BreadcrumbPageProps) {
  return (
    <span
      role="link"
      aria-disabled="true"
      aria-current="page"
      {...props}
      {...cx(props, styles.page, overrideSx)}
    >
      {children}
    </span>
  );
}

// ── Breadcrumb.Separator ────────────────────────────────────────────
//
// Decorative divider between items. Defaults to a chevron SVG. Consumer can
// override by passing children (e.g. "/" or a custom icon).

interface BreadcrumbSeparatorProps
  extends Omit<HTMLAttributes<HTMLLIElement>, 'className' | 'style'>, SxProps {}

function BreadcrumbSeparator({ sx: overrideSx, children, ...props }: BreadcrumbSeparatorProps) {
  return (
    <li
      role="presentation"
      aria-hidden="true"
      {...props}
      {...cx(props, styles.separator, overrideSx)}
    >
      {children ?? <ChevronRightIcon size={14} {...stylex.props(styles.separatorIcon)} />}
    </li>
  );
}

// ── Breadcrumb.Ellipsis ─────────────────────────────────────────────
//
// Decorative "..." for collapsed intermediate items. Consumers can wrap it
// in a Menu trigger to expose the hidden items.

interface BreadcrumbEllipsisProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'className' | 'style'>, SxProps {}

function BreadcrumbEllipsis({ sx: overrideSx, children, ...props }: BreadcrumbEllipsisProps) {
  return (
    <span
      role="presentation"
      aria-hidden="true"
      {...props}
      {...cx(props, styles.ellipsis, overrideSx)}
    >
      {children ?? (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          {...stylex.props(styles.ellipsisDots)}
        >
          <circle cx="3" cy="8" r="1.25" fill="currentColor" />
          <circle cx="8" cy="8" r="1.25" fill="currentColor" />
          <circle cx="13" cy="8" r="1.25" fill="currentColor" />
        </svg>
      )}
    </span>
  );
}

// ── Attach sub-components ──────────────────────────────────────────

Breadcrumb.List = BreadcrumbList;
Breadcrumb.Item = BreadcrumbItem;
Breadcrumb.Link = BreadcrumbLink;
Breadcrumb.Page = BreadcrumbPage;
Breadcrumb.Separator = BreadcrumbSeparator;
Breadcrumb.Ellipsis = BreadcrumbEllipsis;
