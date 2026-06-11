'use client';

import { forwardRef, useId, type ReactNode } from 'react';
import { Switch as SwitchPrimitive } from '@base-ui-components/react/switch';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './switch.styles';

// ── Types ──────────────────────────────────────────────────────────

interface SwitchProps extends Omit<SwitchPrimitive.Root.Props, 'className'> {
  /** Label content rendered next to the switch */
  label?: ReactNode;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Switch = forwardRef<HTMLElement, SwitchProps>(
  function Switch({ label, sx: overrideSx, ...props }, ref) {
    // role="switch" sits on a non-labelable element — the <label> wrapper
    // alone gives it no accessible name, so associate explicitly.
    const labelId = useId();
    return (
      <label {...stylex.props(styles.root)}>
        <SwitchPrimitive.Root
          ref={ref}
          aria-labelledby={label != null ? labelId : undefined}
          {...props}
          className={(state) =>
            stylex.props(
              styles.track,
              state.checked && styles.trackChecked,
              state.focusVisible && styles.trackFocusVisible,
              state.disabled && styles.trackDisabled,
              overrideSx,
            ).className
          }
        >
          <SwitchPrimitive.Thumb
            className={(state) =>
              stylex.props(
                styles.thumb,
                state.checked && styles.thumbChecked,
              ).className
            }
          />
        </SwitchPrimitive.Root>
        {label != null && (
          <span id={labelId} {...stylex.props(styles.label)}>{label}</span>
        )}
      </label>
    );
  }
);
