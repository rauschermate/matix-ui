'use client';

import type { AnchorHTMLAttributes, ComponentProps, ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Trace } from '../trace/trace';
import { rowMarker, styles as traceStyles } from '../trace/trace.styles';
import { strokeClass } from '../_icons/icons.styles';
import { styles } from './sources.styles';
import { hostName } from '../_utils/host-name';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type TraceCollapsibleProps = ComponentProps<typeof Trace.Collapsible>;
type TraceTriggerProps = ComponentProps<typeof Trace.Trigger>;
type TraceContentProps = ComponentProps<typeof Trace.Content>;

type SourcesRootProps = TraceCollapsibleProps;

interface SourcesTriggerProps extends Omit<TraceTriggerProps, 'status' | 'labels'> {
  /** The number of sources. The default title is "Used 3 sources". */
  count?: number;
  /** A custom icon in place of the globe. Size it to `1em`. */
  icon?: ReactNode;
  /** A title in place of the default title. */
  children?: ReactNode;
}

type SourcesContentProps = TraceContentProps;

interface SourcesSourceProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'className' | 'style' | 'title' | 'href'
> {
  /** The URL of the source. It opens in a new tab. */
  href: string;
  /** The name of the source. Without it, the host name is the title. */
  title?: ReactNode;
  /** A favicon or an icon. Size it to `1em`. */
  icon?: ReactNode;
  /** The line under the title. Default: the host name of `href`. */
  children?: ReactNode;
  /** Replaces the hidden text that tells a screen reader the link opens in a new tab. */
  labels?: { newTab?: string };
  sx?: StyleXStyles;
}

// ── Icons ──────────────────────────────────────────────────────────

const glyph = (d: string) => (
  <svg
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={strokeClass}
  >
    <path d={d} />
  </svg>
);

const GLOBE =
  'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0zM3 12h18M12 3a13.5 13.5 0 0 1 0 18 13.5 13.5 0 0 1 0-18z';
const LINK =
  'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71';

// ── Sub-components ──────────────────────────────────────────────────

function SourcesRoot(props: SourcesRootProps) {
  return <Trace.Collapsible role={undefined} {...props} />;
}

function SourcesTrigger({ count, icon, children, ...props }: SourcesTriggerProps) {
  let title = children;
  if (title == null) {
    title = count == null ? 'Sources' : `Used ${count} ${count === 1 ? 'source' : 'sources'}`;
  }
  return (
    <Trace.Trigger {...props}>
      <Trace.Icon>{icon ?? glyph(GLOBE)}</Trace.Icon>
      <Trace.Title>{title}</Trace.Title>
    </Trace.Trigger>
  );
}

function SourcesContent(props: SourcesContentProps) {
  return <Trace.Content {...props} />;
}

function SourcesSource({
  href,
  title,
  icon,
  children,
  labels,
  sx: overrideSx,
  ...props
}: SourcesSourceProps) {
  const host = hostName(href);
  const detail = children ?? (title == null ? null : host);

  return (
    <div role="listitem" {...stylex.props(styles.item)}>
      <a
        href={href}
        rel="noreferrer"
        {...props}
        target="_blank"
        className={cx(
          props,
          rowMarker,
          traceStyles.row,
          traceStyles.trigger,
          styles.link,
          overrideSx,
        )}
      >
        <Trace.Icon>{icon ?? glyph(LINK)}</Trace.Icon>
        <Trace.Title sx={styles.title}>{title ?? host}</Trace.Title>
        {detail != null && <Trace.Description sx={styles.detail}>{detail}</Trace.Description>}
        <span {...stylex.props(traceStyles.statusLabel)}>
          {` ${labels?.newTab ?? '(opens in a new tab)'}`}
        </span>
      </a>
    </div>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Sources = {
  Root: SourcesRoot,
  Trigger: SourcesTrigger,
  Content: SourcesContent,
  Source: SourcesSource,
};

export type { SourcesRootProps, SourcesTriggerProps, SourcesContentProps, SourcesSourceProps };
