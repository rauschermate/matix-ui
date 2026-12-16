'use client';

import { forwardRef, useId, type ReactNode } from 'react';
import { Switch as SwitchPrimitive } from '@base-ui/react/switch';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './switch.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface SwitchProps extends Omit<SwitchPrimitive.Root.Props, 'className'> {
  /** Label content rendered next to the switch */
  label?: ReactNode;
  /** Helper text under the label. The switch gets it as its accessible description. */
  description?: ReactNode;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Switch = forwardRef<HTMLElement, SwitchProps>(function Switch(
  { label, description, sx: overrideSx, 'aria-describedby': ariaDescribedBy, ...props },
  ref,
) {
  // role="switch" sits on a non-labelable element — the <label> wrapper
  // alone gives it no accessible name, so associate explicitly.
  const labelId = useId();
  const descriptionId = useId();
  const describedBy =
    [description != null ? descriptionId : null, ariaDescribedBy].filter(Boolean).join(' ') ||
    undefined;
  const hasText = label != null || description != null;

  return (
    <label {...stylex.props(styles.root, description != null && styles.rootWithDescription)}>
      <SwitchPrimitive.Root
        ref={ref}
        aria-labelledby={label != null ? labelId : undefined}
        aria-describedby={describedBy}
        {...props}
        style={cx(props, overrideSx).style}
        className={(state) =>
          cx(
            props,
            styles.track,
            state.checked && styles.trackChecked,
            state.disabled && styles.trackDisabled,
            overrideSx,
          ).className
        }
      >
        <SwitchPrimitive.Thumb
          className={(state) =>
            stylex.props(styles.thumb, state.checked && styles.thumbChecked).className
          }
        />
      </SwitchPrimitive.Root>
      {hasText && (
        <span {...stylex.props(styles.text)}>
          {label != null && (
            <span id={labelId} {...stylex.props(styles.label)}>
              {label}
            </span>
          )}
          {description != null && (
            <span id={descriptionId} {...stylex.props(styles.description)}>
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
});
