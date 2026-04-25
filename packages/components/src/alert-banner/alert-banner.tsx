// No "use client" — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentType, ReactNode } from 'react';
import {
  InfoIcon,
  TriangleAlertIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  type IconProps,
} from '../_icons/icons';
import { styles } from './alert-banner.styles';

// ── Types ──────────────────────────────────────────────────────────

type AlertVariant = 'info' | 'warning' | 'error' | 'success';

interface AlertBannerProps {
  variant?: AlertVariant;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Variant icon mapping ───────────────────────────────────────────

const variantIcons: Record<AlertVariant, ComponentType<IconProps>> = {
  info: InfoIcon,
  warning: TriangleAlertIcon,
  error: CircleAlertIcon,
  success: CircleCheckIcon,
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
  sx: overrideSx,
}: AlertBannerProps) {
  const Icon = variantIcons[variant];

  return (
    <div
      role={roleMap[variant]}
      {...stylex.props(
        styles.root,
        styles[variant],
        overrideSx,
      )}
    >
      <span {...stylex.props(styles.iconWrapper, variantIconStyles[variant])}>
        <Icon size={16} />
      </span>
      <div {...stylex.props(styles.content)}>
        {title != null && (
          <div {...stylex.props(styles.title)}>{title}</div>
        )}
        {description != null && (
          <div {...stylex.props(styles.description)}>{description}</div>
        )}
        {children}
      </div>
    </div>
  );
}
