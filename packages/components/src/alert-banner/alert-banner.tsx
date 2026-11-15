// No "use client" — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLAttributes, ReactNode } from 'react';
import { InfoIcon, TriangleAlertIcon, CircleAlertIcon, CircleCheckIcon } from '../_icons/icons';
import { styles } from './alert-banner.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type AlertVariant = 'info' | 'warning' | 'error' | 'success';

interface AlertBannerProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'className' | 'style' | 'title'
> {
  variant?: AlertVariant;
  title?: ReactNode;
  /**
   * Hidden text that screen readers read before the title, for example "Warning:".
   * The icon is decorative, so without it only sighted users get the variant.
   */
  srLabel?: string;
  description?: ReactNode;
  children?: ReactNode;
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: Partial<Record<AlertVariant, ReactNode>>;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Variant icon mapping ───────────────────────────────────────────

const variantIcons: Record<AlertVariant, ReactNode> = {
  info: <InfoIcon />,
  warning: <TriangleAlertIcon />,
  error: <CircleAlertIcon />,
  success: <CircleCheckIcon />,
};

const variantIconStyles: Record<AlertVariant, StyleXStyles> = {
  info: styles.iconInfo,
  warning: styles.iconWarning,
  error: styles.iconError,
  success: styles.iconSuccess,
};

const roleMap: Record<AlertVariant, string> = {
  info: 'note',
  warning: 'note',
  error: 'alert',
  success: 'note',
};

// ── Component ──────────────────────────────────────────────────────

export function AlertBanner({
  variant = 'info',
  title,
  description,
  children,
  srLabel,
  icons,
  sx: overrideSx,
  ...props
}: AlertBannerProps) {
  return (
    <div
      role={roleMap[variant]}
      {...props}
      className={cx(props, styles.root, styles[variant], overrideSx)}
    >
      <span {...stylex.props(styles.iconWrapper, variantIconStyles[variant])}>
        {icons?.[variant] ?? variantIcons[variant]}
      </span>
      <div {...stylex.props(styles.content)}>
        {srLabel != null && <span {...stylex.props(styles.srLabel)}>{srLabel} </span>}
        {title != null && <div {...stylex.props(styles.title)}>{title}</div>}
        {description != null && <div {...stylex.props(styles.description)}>{description}</div>}
        {children}
      </div>
    </div>
  );
}
