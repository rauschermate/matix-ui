// No "use client" directive — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLAttributes } from 'react';
import { styles } from './avatar.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type AvatarSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg';

interface AvatarProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'className' | 'style' | 'children'
> {
  /** Image source URL */
  src?: string;
  /**
   * The accessible name of the avatar, for example the person's name. Without it the
   * avatar is decorative and hidden from assistive tech, so omit it only when the
   * name is visible next to the avatar.
   */
  alt?: string;
  /** Fallback content displayed when no image is available (initials or icon) */
  fallback?: React.ReactNode;
  /** `2xs` 16px, `xs` 20px, `sm` 32px, `md` 40px, `lg` 48px. */
  size?: AvatarSize;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
  /** StyleX style override for the fallback layer, for example its colors */
  fallbackSx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────
//
// CSS-only fallback pattern: the image sits above the fallback layer.
// When the image fails to load (onerror) or is absent, the fallback is
// visible underneath. This is a pure server-side solution — no state needed.
//
// NOTE: True image error detection (hiding the broken image, showing fallback)
// requires client JS. For a server component, we layer the fallback below the
// image — the browser will show the fallback text through the broken image area
// naturally on most browsers, or consumers can add an onError handler if using
// in a client context. For a fully controlled experience, see the client-side
// Avatar variant in a future iteration.

export function Avatar({
  src,
  alt = '',
  fallback,
  size = 'md',
  sx: overrideSx,
  fallbackSx,
  ...props
}: AvatarProps) {
  return (
    <span
      {...props}
      // A role="img" without a name fails WCAG 1.1.1, so an unnamed avatar is decorative.
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={cx(props, styles.root, styles[size], overrideSx)}
    >
      {/* Fallback layer — always rendered, sits behind the image */}
      {fallback != null && (
        <span aria-hidden="true" {...stylex.props(styles.fallback, fallbackSx)}>
          {fallback}
        </span>
      )}
      {/* Image layer — overlays the fallback when it loads successfully */}
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} {...stylex.props(styles.image)} />
      )}
    </span>
  );
}
