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
 * dropdown (1000): In-flow dropdowns of your own — above all normal content
 * sticky (1100):  Sticky headers, persistent toolbars
 * overlay (1300): Dialog, AlertDialog, Drawer backdrops
 * modal (1400):   Dialog, AlertDialog, Drawer popups
 * popover (1500): Popover, Menu, Select, Combobox, NavigationMenu, DatePicker
 * tooltip (1600): Tooltips — always visible above everything else except toasts
 * toast (1700):   Toast notifications — highest app-level layer
 *
 * Every portalled floating popup uses `popover`, not `dropdown`: a Select or
 * Menu inside a Dialog must stack above the modal (overlay < modal < popover).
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
