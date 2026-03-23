// No "use client" — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode } from 'react';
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

// ── Icons ──────────────────────────────────────────────────────────

function InfoIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 8v5M9 5v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M9 2L1.5 15.5h15L9 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9 7v4M9 13v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 5v5M9 12v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function SuccessIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.5 9l2.5 2.5 4.5-4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const variantIcons: Record<AlertVariant, () => JSX.Element> = {
  info: InfoIcon,
  warning: WarningIcon,
  error: ErrorIcon,
  success: SuccessIcon,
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
        <Icon />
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
