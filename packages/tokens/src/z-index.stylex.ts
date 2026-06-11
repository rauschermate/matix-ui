import * as stylex from '@stylexjs/stylex';

/**
 * Matix UI z-index scale.
 *
 * Gap of 100 between each layer — plenty of room for consumers to insert custom
 * elements without refactoring. Never use arbitrary z-index values in components;
 * always reference this scale.
 *
 * base (0):       Normal document flow
 * raised (1):     Slightly elevated (e.g., focused card, sticky header within a panel)
 * dropdown (1000): Dropdown menus — above all normal content
 * sticky (1100):  Sticky headers, persistent toolbars
 * overlay (1300): Backdrop/scrim behind modals
 * modal (1400):   Dialog, AlertDialog, Drawer content
 * popover (1500): Popover, command palette (above modal for stacked patterns)
 * tooltip (1600): Tooltips — always visible above everything else except toasts
 * toast (1700):   Toast notifications — highest app-level layer
 *
 * Note: overlay < modal ensures the backdrop renders behind the dialog content.
 */
export const zIndex: {
  base: string;
  raised: string;
  dropdown: string;
  sticky: string;
  overlay: string;
  modal: string;
  popover: string;
  tooltip: string;
  toast: string;
} = stylex.defineConsts({
  base: '0',
  raised: '1',
  dropdown: '1000',
  sticky: '1100',
  overlay: '1300',
  modal: '1400',
  popover: '1500',
  tooltip: '1600',
  toast: '1700',
});
