'use client';

import { forwardRef, type ReactNode } from 'react';
import { Select as SelectPrimitive } from '@base-ui-components/react/select';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { styles } from './select.styles';

// ── Types ──────────────────────────────────────────────────────────

export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

interface SelectProps extends Omit<SelectPrimitive.Root.Props, 'className'> {
  placeholder?: string;
  options?: SelectOption[];
  /**
   * Popup placement relative to the trigger.
   * - `align-item` (default): popup overlays the trigger with the selected item aligned.
   * - `below`: popup appears below the trigger.
   */
  position?: 'align-item' | 'below';
  /** StyleX style override for the trigger — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Chevron Icon ───────────────────────────────────────────────────

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2 7l3.5 3.5L12 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ── Select ─────────────────────────────────────────────────────────

export const Select = forwardRef<HTMLDivElement, SelectProps>(
  function Select(
    { placeholder = 'Select…', options, position = 'align-item', sx: overrideSx, children, ...props },
    ref
  ) {
    const alignItem = position === 'align-item';
    return (
      <SelectPrimitive.Root {...props}>
        <SelectPrimitive.Trigger
          ref={ref}
          className={(state) =>
            stylex.props(
              styles.trigger,
              state.open && styles.triggerOpen,
              state.focusVisible && styles.triggerFocusVisible,
              animationStyles.transition,
              overrideSx,
            ).className
          }
        >
          <SelectPrimitive.Value>
            {(value: string | null) => value ?? placeholder}
          </SelectPrimitive.Value>
          <span {...stylex.props(styles.icon)}>
            <ChevronDownIcon />
          </span>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Positioner
            alignItemWithTrigger={alignItem}
            sideOffset={alignItem ? 0 : 4}
            className={stylex.props(styles.positioner).className}
          >
            <SelectPrimitive.Popup
              className={stylex.props(styles.popup, animationStyles.scaleIn).className}
            >
              {options != null
                ? options.map((opt) => (
                    <SelectPrimitive.Item
                      key={opt.value}
                      value={opt.value}
                      disabled={opt.disabled}
                      className={(state) =>
                        stylex.props(
                          styles.item,
                          state.highlighted && styles.itemHighlighted,
                          state.selected && styles.itemSelected,
                          state.disabled && styles.itemDisabled,
                        ).className
                      }
                    >
                      <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                      <SelectPrimitive.ItemIndicator
                        className={stylex.props(styles.itemIndicator).className}
                      >
                        <CheckIcon />
                      </SelectPrimitive.ItemIndicator>
                    </SelectPrimitive.Item>
                  ))
                : children}
            </SelectPrimitive.Popup>
          </SelectPrimitive.Positioner>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    );
  }
);

// ── Compound components for compositional usage ────────────────────

Select.displayName = 'Select';

export const SelectItem = forwardRef<HTMLDivElement, Omit<SelectPrimitive.Item.Props, 'className'> & { sx?: StyleXStyles }>(
  function SelectItem({ sx: overrideSx, children, ...props }, ref) {
    return (
      <SelectPrimitive.Item
        ref={ref}
        {...props}
        className={(state) =>
          stylex.props(
            styles.item,
            state.highlighted && styles.itemHighlighted,
            state.selected && styles.itemSelected,
            state.disabled && styles.itemDisabled,
            overrideSx,
          ).className
        }
      >
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
        <SelectPrimitive.ItemIndicator
          className={stylex.props(styles.itemIndicator).className}
        >
          <CheckIcon />
        </SelectPrimitive.ItemIndicator>
      </SelectPrimitive.Item>
    );
  }
);

export const SelectGroup = ({ label, children }: { label: string; children: ReactNode }) => (
  <SelectPrimitive.Group>
    <SelectPrimitive.GroupLabel
      className={stylex.props(styles.groupLabel).className}
    >
      {label}
    </SelectPrimitive.GroupLabel>
    {children}
  </SelectPrimitive.Group>
);

export const SelectSeparator = () => (
  <div {...stylex.props(styles.separator)} role="separator" />
);
