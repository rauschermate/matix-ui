'use client';

import { forwardRef, type ReactNode, type InputHTMLAttributes } from 'react';
import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matixui/core/animation/styles';
import { ChevronDownIcon, CheckIcon } from '../_icons/icons';
import { styles } from './combobox.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface ComboboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'className' | 'style' | 'value' | 'onChange'
> {
  options: ComboboxOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  /** Input value for filtering (controlled) */
  inputValue?: string;
  onInputChange?: (value: string) => void;
  placeholder?: string;
  /** Message shown when no options match */
  emptyMessage?: ReactNode;
  /** Disable the entire combobox (input + toggle + listbox) */
  disabled?: boolean;
  /** Screen-reader text, for translation */
  labels?: {
    /** Name of the button that opens the list. Default "Show options" */
    trigger?: string;
  };
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: { trigger?: ReactNode; selected?: ReactNode };
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  {
    options,
    value: controlledValue,
    onValueChange,
    inputValue,
    onInputChange,
    placeholder = 'Search…',
    emptyMessage = 'No options found.',
    disabled = false,
    labels,
    icons,
    sx: overrideSx,
    ...inputProps
  },
  ref,
) {
  // Our public value is the option's string value; Base UI's is the option
  // object. Translate at the boundary so the consumer API stays unchanged.
  const selected =
    controlledValue !== undefined
      ? (options.find((opt) => opt.value === controlledValue) ?? null)
      : undefined;

  return (
    <ComboboxPrimitive.Root
      items={options}
      value={selected}
      onValueChange={
        onValueChange ? (opt: ComboboxOption | null) => onValueChange(opt?.value ?? '') : undefined
      }
      inputValue={inputValue}
      onInputValueChange={onInputChange ? (v: string) => onInputChange(v) : undefined}
      disabled={disabled}
      openOnInputClick
    >
      <div {...stylex.props(styles.root)}>
        <ComboboxPrimitive.Input
          ref={ref}
          placeholder={placeholder}
          {...inputProps}
          style={cx(inputProps, overrideSx).style}
          className={(state) =>
            cx(
              inputProps,
              styles.input,
              state.open && styles.inputOpen,
              animationStyles.transition,
              overrideSx,
            ).className
          }
        />
        <ComboboxPrimitive.Trigger
          aria-label={labels?.trigger ?? 'Show options'}
          tabIndex={-1}
          className={(state) =>
            stylex.props(
              styles.trigger,
              state.open && styles.triggerOpen,
              state.disabled && styles.triggerDisabled,
            ).className
          }
        >
          {icons?.trigger ?? <ChevronDownIcon />}
        </ComboboxPrimitive.Trigger>
      </div>

      <ComboboxPrimitive.Portal>
        <ComboboxPrimitive.Positioner
          sideOffset={4}
          className={stylex.props(styles.positioner).className}
        >
          <ComboboxPrimitive.Popup className={stylex.props(styles.popup).className}>
            <ComboboxPrimitive.Empty className={stylex.props(styles.emptyMessage).className}>
              {emptyMessage}
            </ComboboxPrimitive.Empty>
            <ComboboxPrimitive.List>
              {(opt: ComboboxOption) => (
                <ComboboxPrimitive.Item
                  key={opt.value}
                  value={opt}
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
                  {opt.label}
                  <ComboboxPrimitive.ItemIndicator
                    className={stylex.props(styles.itemIndicator).className}
                  >
                    {icons?.selected ?? <CheckIcon size={14} />}
                  </ComboboxPrimitive.ItemIndicator>
                </ComboboxPrimitive.Item>
              )}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </ComboboxPrimitive.Root>
  );
});
