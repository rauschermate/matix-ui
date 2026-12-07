'use client';

import { createContext, useContext } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { PreviewCard } from '../preview-card/preview-card';
import type {
  PreviewCardPopupProps,
  PreviewCardPositionerProps,
  PreviewCardRootProps,
  PreviewCardTriggerProps,
} from '../preview-card/preview-card';
import { Button } from '../button/button';
import { Progress } from '../progress/progress';
import { styles as hidden } from '../visually-hidden/visually-hidden.styles';
import { styles } from './context.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type ContextLevel = 'default' | 'warning' | 'destructive';

interface ContextLabels {
  /** Hidden text after the percent in the trigger. Default: "of context used" */
  used?: string;
  /** The word after the token counts. Default: "tokens" */
  tokens?: string;
}

interface ContextRootProps extends Omit<PreviewCardRootProps, 'handle' | 'triggerId'> {
  /** The tokens in use. */
  usedTokens: number;
  /** The size of the context window. 0 means unknown: no percent shows. */
  maxTokens: number;
  /** The share of the window from which the ring and the bar turn to the warning color. Default: 0.8 */
  warningAt?: number;
  /** The locale for the numbers. Default: the locale of the browser. */
  locale?: string;
  /** The currency of `Context.Usage` costs. Default: `USD` */
  currency?: string;
  labels?: ContextLabels;
}

interface ContextTriggerProps extends Omit<PreviewCardTriggerProps, 'render' | 'href'> {
  /** Replaces the percent text. */
  children?: ReactNode;
}

interface ContextContentProps extends Omit<PreviewCardPopupProps, 'arrow'> {
  /** Default: `bottom` */
  side?: PreviewCardPositionerProps['side'];
  /** Default: `center` */
  align?: PreviewCardPositionerProps['align'];
  /** Default: 8 */
  sideOffset?: PreviewCardPositionerProps['sideOffset'];
}

interface ContextPartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
}

interface ContextBodyProps extends Omit<HTMLAttributes<HTMLDListElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
}

interface ContextUsageProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  /** The name of the row, for example "Input". */
  label: ReactNode;
  /** The tokens of the row. */
  tokens: number;
  /** The cost of the row, in the currency of `Context.Root`. */
  cost?: number;
  sx?: StyleXStyles;
}

interface Usage {
  used: number;
  max: number;
  warningAt: number;
  locale?: string;
  currency: string;
  labels: Required<ContextLabels>;
}

// ── Numbers ─────────────────────────────────────────────────────────

const UsageContext = createContext<Usage>({
  used: 0,
  max: 0,
  warningAt: 0.8,
  currency: 'USD',
  labels: { used: 'of context used', tokens: 'tokens' },
});

function useUsage() {
  const usage = useContext(UsageContext);
  const ratio = usage.max > 0 ? usage.used / usage.max : null;
  let level: ContextLevel = 'default';
  if (ratio != null && ratio >= 1) level = 'destructive';
  else if (ratio != null && ratio >= usage.warningAt) level = 'warning';
  // A use below 1% shows one decimal, so it does not read as nothing.
  const percent =
    ratio == null
      ? null
      : new Intl.NumberFormat(usage.locale, {
          style: 'percent',
          maximumFractionDigits: ratio > 0 && ratio < 0.01 ? 1 : 0,
        }).format(ratio);
  const compact = new Intl.NumberFormat(usage.locale, {
    notation: 'compact',
    maximumFractionDigits: 1,
  });
  const tokens = (value: number) => compact.format(value);
  const count =
    ratio == null
      ? `${tokens(usage.used)} ${usage.labels.tokens}`
      : `${tokens(usage.used)} / ${tokens(usage.max)} ${usage.labels.tokens}`;
  return { ...usage, ratio, level, percent, tokens, count };
}

function finite(value: number) {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

// ── Sub-components ──────────────────────────────────────────────────

function ContextRoot({
  usedTokens,
  maxTokens,
  warningAt = 0.8,
  locale,
  currency = 'USD',
  labels,
  ...props
}: ContextRootProps) {
  const value: Usage = {
    used: finite(usedTokens),
    max: finite(maxTokens),
    warningAt,
    locale,
    currency,
    labels: { used: 'of context used', tokens: 'tokens', ...labels },
  };
  return (
    <UsageContext.Provider value={value}>
      <PreviewCard.Root {...props} />
    </UsageContext.Provider>
  );
}

function ContextTrigger({
  children,
  sx: overrideSx,
  delay = 300,
  closeDelay = 200,
  ...props
}: ContextTriggerProps) {
  const usage = useUsage();
  const fill = Math.min(usage.ratio ?? 0, 1) * 100;
  return (
    <PreviewCard.Trigger
      delay={delay}
      closeDelay={closeDelay}
      {...props}
      render={
        <Button
          variant="ghost"
          size="sm"
          sx={[styles.trigger, usage.level === 'destructive' && styles.over, overrideSx]}
        />
      }
    >
      <svg
        viewBox="0 0 16 16"
        width="1em"
        height="1em"
        aria-hidden="true"
        {...stylex.props(styles.ring)}
      >
        <circle cx="8" cy="8" r="6" {...stylex.props(styles.track)} />
        <circle
          cx="8"
          cy="8"
          r="6"
          pathLength={100}
          strokeDasharray={`${fill} 100`}
          transform="rotate(-90 8 8)"
          {...stylex.props(styles.arc, usage.level !== 'default' && styles[usage.level])}
        />
      </svg>
      <span>{children ?? usage.percent ?? usage.tokens(usage.used)}</span>
      <span {...stylex.props(hidden.base)}>
        {usage.percent == null
          ? ` ${usage.labels.tokens}`
          : ` ${usage.labels.used}, ${usage.count}`}
      </span>
    </PreviewCard.Trigger>
  );
}

function ContextContent({
  side,
  align = 'center',
  sideOffset,
  sx: overrideSx,
  ...props
}: ContextContentProps) {
  return (
    <PreviewCard.Portal>
      <PreviewCard.Positioner side={side} align={align} sideOffset={sideOffset}>
        <PreviewCard.Popup {...props} sx={[styles.popup, overrideSx]} />
      </PreviewCard.Positioner>
    </PreviewCard.Portal>
  );
}

function ContextHeader({ sx: overrideSx, children, ...props }: ContextPartProps) {
  const usage = useUsage();
  return (
    <div {...props} className={cx(props, styles.header, overrideSx)}>
      {children ?? (
        <>
          <div {...stylex.props(styles.summary)}>
            {usage.percent != null && (
              <span {...stylex.props(styles.percent, usage.level === 'destructive' && styles.over)}>
                {usage.percent}
              </span>
            )}
            <span {...stylex.props(styles.count)}>{usage.count}</span>
          </div>
          {usage.ratio != null && (
            <Progress
              size="sm"
              value={Math.min(usage.ratio, 1) * 100}
              variant={usage.level}
              aria-label={usage.labels.used}
              aria-valuetext={`${usage.percent}, ${usage.count}`}
            />
          )}
        </>
      )}
    </div>
  );
}

function ContextBody({ sx: overrideSx, ...props }: ContextBodyProps) {
  return <dl {...props} className={cx(props, styles.body, overrideSx)} />;
}

function ContextUsage({ label, tokens, cost, sx: overrideSx, ...props }: ContextUsageProps) {
  const usage = useUsage();
  return (
    <div {...props} className={cx(props, styles.usage, overrideSx)}>
      <dt {...stylex.props(styles.label)}>{label}</dt>
      <dd {...stylex.props(styles.value)}>
        <span>{usage.tokens(finite(tokens))}</span>
        {cost != null && (
          <span {...stylex.props(styles.cost)}>
            {new Intl.NumberFormat(usage.locale, {
              style: 'currency',
              currency: usage.currency,
              ...(Math.abs(cost) < 1 && { minimumFractionDigits: 4, maximumFractionDigits: 4 }),
            }).format(cost)}
          </span>
        )}
      </dd>
    </div>
  );
}

function ContextFooter({ sx: overrideSx, ...props }: ContextPartProps) {
  return <div {...props} className={cx(props, styles.footer, overrideSx)} />;
}

// ── Compound export ─────────────────────────────────────────────────

export const Context = {
  Root: ContextRoot,
  Trigger: ContextTrigger,
  Content: ContextContent,
  Header: ContextHeader,
  Body: ContextBody,
  Footer: ContextFooter,
  Usage: ContextUsage,
};

export type {
  ContextLabels,
  ContextRootProps,
  ContextTriggerProps,
  ContextContentProps,
  ContextPartProps,
  ContextBodyProps,
  ContextUsageProps,
};
