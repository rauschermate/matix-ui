// No "use client" — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLAttributes, ReactNode } from 'react';
import { styles } from './card.styles';

// ── Types ──────────────────────────────────────────────────────────

type CardVariant = 'default' | 'elevated' | 'ghost';

interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  variant?: CardVariant;
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface CardSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface CardDividerProps extends CardSectionProps {
  /** Show the divider between this section and the body. Defaults to `true`. */
  divider?: boolean;
}

// ── Card ───────────────────────────────────────────────────────────

export function Card({
  variant = 'default',
  sx: overrideSx,
  children,
  ...props
}: CardProps) {
  return (
    <div
      {...stylex.props(
        styles.root,
        variant === 'elevated' && styles.elevated,
        variant === 'ghost' && styles.ghost,
        overrideSx,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// ── Card.Header ───────────────────────────────────────────────────

function CardHeader({ divider = true, sx: overrideSx, children, ...props }: CardDividerProps) {
  return (
    <div {...stylex.props(styles.header, divider && styles.headerDivider, overrideSx)} {...props}>
      {children}
    </div>
  );
}

// ── Card.Title ───────────────────────────────────────────────────

function CardTitle({ sx: overrideSx, children, ...props }: CardSectionProps) {
  return (
    <h3 {...stylex.props(styles.title, overrideSx)} {...props}>
      {children}
    </h3>
  );
}

// ── Card.Description ─────────────────────────────────────────────

function CardDescription({ sx: overrideSx, children, ...props }: CardSectionProps) {
  return (
    <p {...stylex.props(styles.description, overrideSx)} {...props}>
      {children}
    </p>
  );
}

// ── Card.Body ────────────────────────────────────────────────────

function CardBody({ sx: overrideSx, children, ...props }: CardSectionProps) {
  return (
    <div {...stylex.props(styles.body, overrideSx)} {...props}>
      {children}
    </div>
  );
}

// ── Card.Footer ───────────────────────────────────────────────────

function CardFooter({ divider = true, sx: overrideSx, children, ...props }: CardDividerProps) {
  return (
    <div {...stylex.props(styles.footer, divider && styles.footerDivider, overrideSx)} {...props}>
      {children}
    </div>
  );
}

// ── Attach sub-components ──────────────────────────────────────────

Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Description = CardDescription;
Card.Body = CardBody;
Card.Footer = CardFooter;
