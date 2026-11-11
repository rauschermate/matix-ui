// No "use client" — this is a server component

import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLAttributes, ReactNode } from 'react';
import { styles } from './card.styles';
import { cx } from '../_utils/cx';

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

type CardTitleElement = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'div';

interface CardTitleProps extends Omit<HTMLAttributes<HTMLHeadingElement>, 'className' | 'style'> {
  /** The element to render. Defaults to `'h3'`. Pick the level that fits the page outline. */
  as?: CardTitleElement;
  sx?: StyleXStyles;
  children?: ReactNode;
}

// ── Card ───────────────────────────────────────────────────────────

export function Card({ variant = 'default', sx: overrideSx, children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={cx(
        props,
        styles.root,
        variant === 'elevated' && styles.elevated,
        variant === 'ghost' && styles.ghost,
        overrideSx,
      )}
    >
      {children}
    </div>
  );
}

// ── Card.Header ───────────────────────────────────────────────────

function CardHeader({ divider = true, sx: overrideSx, children, ...props }: CardDividerProps) {
  return (
    <div
      {...props}
      className={cx(props, styles.header, divider && styles.headerDivider, overrideSx)}
    >
      {children}
    </div>
  );
}

// ── Card.Title ───────────────────────────────────────────────────

function CardTitle({ as: Element = 'h3', sx: overrideSx, children, ...props }: CardTitleProps) {
  return (
    <Element {...props} className={cx(props, styles.title, overrideSx)}>
      {children}
    </Element>
  );
}

// ── Card.Description ─────────────────────────────────────────────

function CardDescription({ sx: overrideSx, children, ...props }: CardSectionProps) {
  return (
    <p {...props} className={cx(props, styles.description, overrideSx)}>
      {children}
    </p>
  );
}

// ── Card.Action ──────────────────────────────────────────────────

function CardAction({ sx: overrideSx, children, ...props }: CardSectionProps) {
  return (
    <div {...props} className={cx(props, styles.action, overrideSx)}>
      {children}
    </div>
  );
}

// ── Card.Body ────────────────────────────────────────────────────

function CardBody({ sx: overrideSx, children, ...props }: CardSectionProps) {
  return (
    <div {...props} className={cx(props, styles.body, overrideSx)}>
      {children}
    </div>
  );
}

// ── Card.Footer ───────────────────────────────────────────────────

function CardFooter({ divider = true, sx: overrideSx, children, ...props }: CardDividerProps) {
  return (
    <div
      {...props}
      className={cx(props, styles.footer, divider && styles.footerDivider, overrideSx)}
    >
      {children}
    </div>
  );
}

// ── Attach sub-components ──────────────────────────────────────────

Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Description = CardDescription;
Card.Action = CardAction;
Card.Body = CardBody;
Card.Footer = CardFooter;
