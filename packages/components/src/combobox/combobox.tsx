'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useCallback,
  type KeyboardEvent,
  type ReactNode,
  type InputHTMLAttributes,
} from 'react';
import { createPortal } from 'react-dom';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { ChevronDownIcon, CheckIcon } from '../_icons/icons';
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
  /** Disable the entire combobox (input + toggle + listbox) */
  disabled?: boolean;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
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
      disabled = false,
      sx: overrideSx,
      ...inputProps
    },
    ref
  ) {
    const listboxId = useId();
    const rootRef = useRef<HTMLDivElement>(null);
    const inputWrapperRef = useRef<HTMLDivElement>(null);

    // Combobox genuinely needs local state — no Base UI primitive available
    const [open, setOpen] = useState(false);
    const [internalInput, setInternalInput] = useState('');
    const [activeIndex, setActiveIndex] = useState(-1);
    const [selectedValue, setSelectedValue] = useState(controlledValue ?? '');
    const [listboxRect, setListboxRect] = useState<{ top: number; left: number; width: number } | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
      setMounted(true);
    }, []);

    useLayoutEffect(() => {
      if (!open) return;
      const update = () => {
        const rect = inputWrapperRef.current?.getBoundingClientRect();
        if (rect) {
          setListboxRect({ top: rect.bottom + 4, left: rect.left, width: rect.width });
        }
      };
      update();
      window.addEventListener('scroll', update, true);
      window.addEventListener('resize', update);
      return () => {
        window.removeEventListener('scroll', update, true);
        window.removeEventListener('resize', update);
      };
    }, [open]);

    const inputVal = controlledInput ?? internalInput;
    const selectedVal = controlledValue ?? selectedValue;

    const filtered = options.filter((opt) =>
      opt.label.toLowerCase().includes(inputVal.toLowerCase())
    );

    const handleInputChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        if (disabled) return;
        const v = e.target.value;
        if (onInputChange) onInputChange(v);
        else setInternalInput(v);
        setOpen(true);
        setActiveIndex(-1);
      },
      [disabled, onInputChange]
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
        if (disabled) return;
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
      [disabled, open, filtered, activeIndex, handleSelect]
    );

    const handleBlur = useCallback((e: React.FocusEvent) => {
      if (!rootRef.current?.contains(e.relatedTarget as Node)) {
        setOpen(false);
      }
    }, []);

    return (
      <div ref={rootRef} {...stylex.props(styles.root)} onBlur={handleBlur}>
        <div ref={inputWrapperRef} {...stylex.props(styles.inputWrapper)}>
          <input
            ref={ref}
            role="combobox"
            aria-expanded={open}
            aria-controls={open ? listboxId : undefined}
            aria-activedescendant={
              open && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
            }
            aria-autocomplete="list"
            aria-disabled={disabled || undefined}
            autoComplete="off"
            disabled={disabled}
            placeholder={placeholder}
            value={inputVal}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => !disabled && setOpen(true)}
            {...inputProps}
            {...stylex.props(
              styles.input,
              open && styles.inputOpen,
              animationStyles.transition,
              overrideSx,
            )}
          />
          <span
            aria-hidden="true"
            onMouseDown={(e) => {
              if (disabled) return;
              e.preventDefault();
              setOpen((v) => !v);
            }}
            {...stylex.props(styles.toggleIcon, disabled && styles.toggleIconDisabled)}
          >
            <ChevronDownIcon
              size={16}
              style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform 150ms' }}
            />
          </span>
        </div>

        {open && mounted && listboxRect && createPortal(
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Options"
            onMouseDown={(e) => e.preventDefault()}
            {...stylex.props(styles.listbox)}
            style={{
              position: 'fixed',
              top: listboxRect.top,
              left: listboxRect.left,
              width: listboxRect.width,
            }}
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
                  {opt.value === selectedVal && (
                    <CheckIcon size={14} style={{ marginInlineStart: 'auto' }} />
                  )}
                </li>
              ))
            )}
          </ul>,
          document.body
        )}
      </div>
    );
  }
);
