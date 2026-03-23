'use client';

import { forwardRef, type ReactNode } from 'react';
import { Select as BaseSelect } from '@base-ui-components/react/select';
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

interface SelectProps extends Omit<BaseSelect.Root.Props, 'className'> {
  placeholder?: string;
  options?: SelectOption[];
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
    { placeholder = 'Select…', options, sx: overrideSx, children, ...props },
    ref
  ) {
    return (
      <BaseSelect.Root {...props}>
        <BaseSelect.Trigger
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
          <BaseSelect.Value
            placeholder={
              <span {...stylex.props(styles.placeholder)}>{placeholder}</span>
            }
          />
          <span {...stylex.props(styles.icon)}>
            <ChevronDownIcon />
          </span>
        </BaseSelect.Trigger>

        <BaseSelect.Portal>
          <BaseSelect.Positioner
            className={stylex.props(styles.positioner).className}
          >
            <BaseSelect.Popup
              className={stylex.props(styles.popup, animationStyles.scaleIn).className}
            >
              {options != null
                ? options.map((opt) => (
                    <BaseSelect.Item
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
                      <BaseSelect.ItemText>{opt.label}</BaseSelect.ItemText>
                      <BaseSelect.ItemIndicator
                        className={stylex.props(styles.itemIndicator).className}
                      >
                        <CheckIcon />
                      </BaseSelect.ItemIndicator>
                    </BaseSelect.Item>
                  ))
                : children}
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
    );
  }
);

// ── Compound components for compositional usage ────────────────────

Select.displayName = 'Select';

export const SelectItem = forwardRef<HTMLDivElement, Omit<BaseSelect.Item.Props, 'className'> & { sx?: StyleXStyles }>(
  function SelectItem({ sx: overrideSx, children, ...props }, ref) {
    return (
      <BaseSelect.Item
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
        <BaseSelect.ItemText>{children}</BaseSelect.ItemText>
        <BaseSelect.ItemIndicator
          className={stylex.props(styles.itemIndicator).className}
        >
          <CheckIcon />
        </BaseSelect.ItemIndicator>
      </BaseSelect.Item>
    );
  }
);

export const SelectGroup = ({ label, children }: { label: string; children: ReactNode }) => (
  <BaseSelect.Group>
    <BaseSelect.GroupLabel
      className={stylex.props(styles.groupLabel).className}
    >
      {label}
    </BaseSelect.GroupLabel>
    {children}
  </BaseSelect.Group>
);

export const SelectSeparator = () => (
  <div {...stylex.props(styles.separator)} role="separator" />
);
