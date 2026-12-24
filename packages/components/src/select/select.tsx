'use client';

import * as React from 'react';
import { forwardRef, Fragment, isValidElement, Suspense, type ReactNode } from 'react';
import { Select as SelectPrimitive } from '@base-ui/react/select';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matixui/core/animation/styles';
import { ChevronDownIcon, CheckIcon } from '../_icons/icons';
import { styles } from './select.styles';
import { cx } from '../_utils/cx';
import { readNode } from '../_utils/read-node';

// ── Types ──────────────────────────────────────────────────────────

export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

interface SelectProps extends Omit<SelectPrimitive.Root.Props<string>, 'className'> {
  placeholder?: string;
  options?: SelectOption[];
  /**
   * Popup placement relative to the trigger.
   * - `align-item` (default): popup overlays the trigger with the selected item aligned.
   * - `below`: popup appears below the trigger.
   */
  position?: 'align-item' | 'below';
  /** Trigger size. Each size matches the height of the Input of the same size. */
  size?: 'sm' | 'md' | 'lg';
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: { trigger?: ReactNode; selected?: ReactNode };
  /** StyleX style override for the trigger — always wins over internal styles */
  sx?: StyleXStyles;
  /** Accessible name, applied to the trigger button */
  'aria-label'?: string;
  'aria-labelledby'?: string;
}

// The popup is not mounted until it opens, so the label comes from the element
// tree. The check uses `value`, not `type === SelectItem`: an item from a server
// component has a lazy type.
function searchItems(source: ReactNode, value: string, pending: PromiseLike<unknown>[]): ReactNode {
  const node = readNode(source, pending);
  if (!Object.is(node, source)) return searchItems(node, value, pending);
  if (typeof node !== 'object' || node === null) return undefined;
  if (isValidElement<{ value?: unknown; children?: ReactNode }>(node)) {
    const { props } = node;
    if (props.value === undefined) return searchItems(props.children, value, pending);
    return props.value === value ? readNode(props.children, pending) : undefined;
  }
  // A one-time iterator returns itself. A read here would leave the popup empty.
  const children = (node as Iterable<ReactNode>)[Symbol.iterator]?.();
  if (!children || children === (node as unknown)) return undefined;
  for (const child of node as Iterable<ReactNode>) {
    const label = searchItems(child, value, pending);
    if (label != null) return label;
  }
  return undefined;
}

function findItemLabel(children: ReactNode, value: string): ReactNode {
  const pending: PromiseLike<unknown>[] = [];
  const label = searchItems(children, value, pending);
  // Suspend, as React does for the same nodes. The raw value would stay in the
  // server HTML.
  if (label == null && pending.length > 0) throw pending[0];
  return label;
}

// React 18 throws away the page when an update suspends with no boundary. React 19
// keeps the old UI, and a boundary there could put an empty trigger in the server
// HTML.
const LabelBoundary = 'use' in React ? Fragment : Suspense;

// ── Select ─────────────────────────────────────────────────────────

export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    placeholder = 'Select…',
    options,
    position = 'align-item',
    size = 'md',
    icons,
    sx: overrideSx,
    children,
    items,
    // The accessible name belongs on the trigger button, not the Root.
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    ...props
  },
  ref,
) {
  const alignItem = position === 'align-item';

  // The trigger shows the selected item's *label*, not its raw value — a value
  // is often an id or a font stack, and an intentionally empty one (a "System
  // default" choice) would otherwise render as a blank trigger.
  const labels = items ?? options;
  const labelFor = (value: string): ReactNode => {
    if (labels == null) return findItemLabel(children, value) ?? value;
    // `Array.isArray` doesn't narrow a `readonly [] | Record` union, so the
    // record branch needs the assertion.
    const match = Array.isArray(labels)
      ? labels.find((item) => item.value === value)?.label
      : (labels as Record<string, ReactNode>)[value];
    return match ?? value;
  };

  return (
    <SelectPrimitive.Root items={items} {...props}>
      <SelectPrimitive.Trigger
        ref={ref}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        data-size={size}
        style={cx(props, overrideSx).style}
        className={(state) =>
          cx(
            props,
            styles.trigger,
            styles[size],
            state.open && styles.triggerOpen,
            styles.triggerFocusVisible,
            animationStyles.transition,
            overrideSx,
          ).className
        }
      >
        <LabelBoundary>
          <SelectPrimitive.Value
            className={(state) =>
              stylex.props(styles.value, state.placeholder && styles.valuePlaceholder).className
            }
          >
            {(value: string | null) => (value == null ? placeholder : labelFor(value))}
          </SelectPrimitive.Value>
        </LabelBoundary>
        <span {...stylex.props(styles.icon)}>{icons?.trigger ?? <ChevronDownIcon />}</span>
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
                      {icons?.selected ?? <CheckIcon size={14} />}
                    </SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))
              : children}
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
});

// ── Compound components for compositional usage ────────────────────

Select.displayName = 'Select';

export const SelectItem = forwardRef<
  HTMLDivElement,
  Omit<SelectPrimitive.Item.Props, 'className'> & {
    sx?: StyleXStyles;
    /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
    icons?: { selected?: ReactNode };
  }
>(function SelectItem({ sx: overrideSx, children, icons, ...props }, ref) {
  return (
    <SelectPrimitive.Item
      ref={ref}
      {...props}
      style={cx(props, overrideSx).style}
      className={(state) =>
        cx(
          props,
          styles.item,
          state.highlighted && styles.itemHighlighted,
          state.selected && styles.itemSelected,
          state.disabled && styles.itemDisabled,
          overrideSx,
        ).className
      }
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className={stylex.props(styles.itemIndicator).className}>
        {icons?.selected ?? <CheckIcon size={14} />}
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
});

export const SelectGroup = ({ label, children }: { label: string; children: ReactNode }) => (
  <SelectPrimitive.Group>
    <SelectPrimitive.GroupLabel className={stylex.props(styles.groupLabel).className}>
      {label}
    </SelectPrimitive.GroupLabel>
    {children}
  </SelectPrimitive.Group>
);

export const SelectSeparator = () => <div {...stylex.props(styles.separator)} role="separator" />;
