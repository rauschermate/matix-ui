'use client';

import {
  forwardRef,
  useId,
  useRef,
  useState,
  useCallback,
  type KeyboardEvent,
  type ReactNode,
  type InputHTMLAttributes,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { styles } from './combobox.styles';

// ── Types ──────────────────────────────────────────────────────────

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface ComboboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'style' | 'value' | 'onChange'> {
  options: ComboboxOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  /** Input value for filtering (controlled) */
  inputValue?: string;
  onInputChange?: (value: string) => void;
  placeholder?: string;
  /** Message shown when no options match */
  emptyMessage?: ReactNode;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Icons ──────────────────────────────────────────────────────────

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform 150ms' }}
    >
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" style={{ marginInlineStart: 'auto' }}>
      <path d="M2 7l3.5 3.5L12 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ── Component ──────────────────────────────────────────────────────

export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(
  function Combobox(
    {
      options,
      value: controlledValue,
      onValueChange,
      inputValue: controlledInput,
      onInputChange,
      placeholder = 'Search…',
      emptyMessage = 'No options found.',
      sx: overrideSx,
      ...inputProps
    },
    ref
  ) {
    const listboxId = useId();
    const rootRef = useRef<HTMLDivElement>(null);

    // Combobox genuinely needs local state — no Base UI primitive available
    const [open, setOpen] = useState(false);
    const [internalInput, setInternalInput] = useState('');
    const [activeIndex, setActiveIndex] = useState(-1);
    const [selectedValue, setSelectedValue] = useState(controlledValue ?? '');

    const inputVal = controlledInput ?? internalInput;
    const selectedVal = controlledValue ?? selectedValue;

    const filtered = options.filter((opt) =>
      opt.label.toLowerCase().includes(inputVal.toLowerCase())
    );

    const handleInputChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const v = e.target.value;
        if (onInputChange) onInputChange(v);
        else setInternalInput(v);
        setOpen(true);
        setActiveIndex(-1);
      },
      [onInputChange]
    );

    const handleSelect = useCallback(
      (opt: ComboboxOption) => {
        if (opt.disabled) return;
        if (onValueChange) onValueChange(opt.value);
        else setSelectedValue(opt.value);
        if (onInputChange) onInputChange(opt.label);
        else setInternalInput(opt.label);
        setOpen(false);
        setActiveIndex(-1);
      },
      [onValueChange, onInputChange]
    );

    const handleKeyDown = useCallback(
      (e: KeyboardEvent<HTMLInputElement>) => {
        if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
          setOpen(true);
          setActiveIndex(0);
          e.preventDefault();
          return;
        }
        if (!open) return;

        switch (e.key) {
          case 'ArrowDown':
            e.preventDefault();
            setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
            break;
          case 'ArrowUp':
            e.preventDefault();
            setActiveIndex((i) => Math.max(i - 1, 0));
            break;
          case 'Enter':
            e.preventDefault();
            if (activeIndex >= 0 && filtered[activeIndex]) {
              handleSelect(filtered[activeIndex]);
            }
            break;
          case 'Escape':
            e.preventDefault();
            setOpen(false);
            setActiveIndex(-1);
            break;
          case 'Tab':
            setOpen(false);
            break;
        }
      },
      [open, filtered, activeIndex, handleSelect]
    );

    const handleBlur = useCallback((e: React.FocusEvent) => {
      if (!rootRef.current?.contains(e.relatedTarget as Node)) {
        setOpen(false);
      }
    }, []);

    return (
      <div ref={rootRef} {...stylex.props(styles.root)} onBlur={handleBlur}>
        <div {...stylex.props(styles.inputWrapper)}>
          <input
            ref={ref}
            role="combobox"
            aria-expanded={open}
            aria-controls={open ? listboxId : undefined}
            aria-activedescendant={
              open && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
            }
            aria-autocomplete="list"
            autoComplete="off"
            placeholder={placeholder}
            value={inputVal}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => setOpen(true)}
            {...inputProps}
            {...stylex.props(
              styles.input,
              open && styles.inputOpen,
              animationStyles.transition,
              overrideSx,
            )}
          />
          <button
            type="button"
            tabIndex={-1}
            aria-label={open ? 'Close' : 'Open'}
            onClick={() => setOpen((v) => !v)}
            {...stylex.props(styles.toggleButton)}
          >
            <ChevronIcon open={open} />
          </button>
        </div>

        {open && (
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Options"
            {...stylex.props(styles.listbox)}
          >
            {filtered.length === 0 ? (
              <li {...stylex.props(styles.emptyMessage)} role="option" aria-selected={false}>
                {emptyMessage}
              </li>
            ) : (
              filtered.map((opt, i) => (
                <li
                  key={opt.value}
                  id={`${listboxId}-option-${i}`}
                  role="option"
                  aria-selected={opt.value === selectedVal}
                  aria-disabled={opt.disabled}
                  onMouseDown={(e) => {
                    e.preventDefault(); // prevent blur before select
                    handleSelect(opt);
                  }}
                  onMouseEnter={() => setActiveIndex(i)}
                  {...stylex.props(
                    styles.option,
                    i === activeIndex && styles.optionHighlighted,
                    opt.value === selectedVal && styles.optionSelected,
                    opt.disabled === true && styles.optionDisabled,
                  )}
                >
                  {opt.label}
                  {opt.value === selectedVal && <CheckIcon />}
                </li>
              ))
            )}
          </ul>
        )}
      </div>
    );
  }
);
