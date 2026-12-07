'use client';

import type {
  AnchorHTMLAttributes,
  BlockquoteHTMLAttributes,
  HTMLAttributes,
  ReactNode,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { PreviewCard } from '../preview-card/preview-card';
import type {
  PreviewCardPopupProps,
  PreviewCardPositionerProps,
  PreviewCardRootProps,
  PreviewCardTriggerProps,
} from '../preview-card/preview-card';
import { styles as badge } from '../badge/badge.styles';
import { styles as hidden } from '../visually-hidden/visually-hidden.styles';
import { marker, styles } from './inline-citation.styles';
import { hostName } from '../_utils/host-name';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type CardState = 'open' | 'defaultOpen' | 'onOpenChange' | 'onOpenChangeComplete' | 'actionsRef';

interface InlineCitationRootProps
  extends
    Omit<HTMLAttributes<HTMLSpanElement>, 'className' | 'style'>,
    Pick<PreviewCardRootProps, CardState> {
  sx?: StyleXStyles;
}

interface InlineCitationTextProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'className' | 'style'
> {
  sx?: StyleXStyles;
}

interface InlineCitationTriggerProps extends Omit<PreviewCardTriggerProps, 'render' | 'href'> {
  /** The source URLs. The label is the host of the first one and a count of the rest. */
  sources?: string[];
  /** A label in place of the host, for example a number. */
  children?: ReactNode;
}

interface InlineCitationCardProps extends Omit<PreviewCardPopupProps, 'arrow'> {
  /** Default: `bottom` */
  side?: PreviewCardPositionerProps['side'];
  /** Default: `start` */
  align?: PreviewCardPositionerProps['align'];
  /** Default: 8 */
  sideOffset?: PreviewCardPositionerProps['sideOffset'];
}

interface InlineCitationSourceProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'className' | 'style' | 'title' | 'href'
> {
  /** The URL of the source. It opens in a new tab. */
  href: string;
  /** The name of the source. Without it, the host name is the title. */
  title?: ReactNode;
  /** A short description under the title. */
  children?: ReactNode;
  /** Replaces the hidden text that tells a screen reader the link opens in a new tab. */
  labels?: { newTab?: string };
  sx?: StyleXStyles;
}

interface InlineCitationQuoteProps extends Omit<
  BlockquoteHTMLAttributes<HTMLQuoteElement>,
  'className' | 'style'
> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function InlineCitationRoot({
  open,
  defaultOpen,
  onOpenChange,
  onOpenChangeComplete,
  actionsRef,
  sx: overrideSx,
  children,
  ...props
}: InlineCitationRootProps) {
  return (
    <PreviewCard.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
      actionsRef={actionsRef}
    >
      <span {...props} className={cx(props, styles.root, overrideSx)}>
        {children}
      </span>
    </PreviewCard.Root>
  );
}

function InlineCitationText({ sx: overrideSx, ...props }: InlineCitationTextProps) {
  return <span {...props} className={cx(props, styles.text, overrideSx)} />;
}

function InlineCitationTrigger({
  sources = [],
  children,
  sx: overrideSx,
  delay = 300,
  closeDelay = 200,
  ...props
}: InlineCitationTriggerProps) {
  let label = children;
  if (label == null && sources.length > 0) {
    const rest = sources.length - 1;
    label = (
      <>
        <span {...stylex.props(styles.host)}>{hostName(sources[0] ?? '')}</span>
        {rest > 0 && (
          <>
            {' '}
            <span>+{rest}</span>
          </>
        )}
      </>
    );
  }
  return (
    <PreviewCard.Trigger
      delay={delay}
      closeDelay={closeDelay}
      {...props}
      render={<button type="button" />}
      sx={[badge.base, badge.soft, badge.sm, styles.trigger, marker, overrideSx]}
    >
      {label}
    </PreviewCard.Trigger>
  );
}

function InlineCitationCard({
  side = 'bottom',
  align = 'start',
  sideOffset,
  sx: overrideSx,
  children,
  ...props
}: InlineCitationCardProps) {
  return (
    <PreviewCard.Portal>
      <PreviewCard.Positioner side={side} align={align} sideOffset={sideOffset}>
        <PreviewCard.Popup {...props} sx={[styles.popup, overrideSx]}>
          <div {...stylex.props(styles.list)}>{children}</div>
        </PreviewCard.Popup>
      </PreviewCard.Positioner>
    </PreviewCard.Portal>
  );
}

function InlineCitationSource({
  href,
  title,
  children,
  labels,
  sx: overrideSx,
  ...props
}: InlineCitationSourceProps) {
  const host = hostName(href);
  return (
    <a
      href={href}
      rel="noreferrer"
      {...props}
      target="_blank"
      className={cx(props, styles.source, overrideSx)}
    >
      <span {...stylex.props(styles.title)}>{title ?? host}</span>
      {title != null && <span {...stylex.props(styles.url)}> {host}</span>}
      {children != null && <span {...stylex.props(styles.description)}> {children}</span>}
      <span {...stylex.props(hidden.base)}>{` ${labels?.newTab ?? '(opens in a new tab)'}`}</span>
    </a>
  );
}

function InlineCitationQuote({ sx: overrideSx, ...props }: InlineCitationQuoteProps) {
  return <blockquote {...props} className={cx(props, styles.quote, overrideSx)} />;
}

// ── Compound export ─────────────────────────────────────────────────

export const InlineCitation = {
  Root: InlineCitationRoot,
  Text: InlineCitationText,
  Trigger: InlineCitationTrigger,
  Card: InlineCitationCard,
  Source: InlineCitationSource,
  Quote: InlineCitationQuote,
};

export type {
  InlineCitationRootProps,
  InlineCitationTextProps,
  InlineCitationTriggerProps,
  InlineCitationCardProps,
  InlineCitationSourceProps,
  InlineCitationQuoteProps,
};
