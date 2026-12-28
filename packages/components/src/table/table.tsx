// No "use client" — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLAttributes, ThHTMLAttributes, TdHTMLAttributes, ReactNode } from 'react';
import { styles } from './table.styles';
import { cx } from '../_utils/cx';
import { surfaceMarker, surfaceStyles } from '../_utils/surface.styles';

// ── Shared prop type ────────────────────────────────────────────────

interface SxProps {
  sx?: StyleXStyles;
}

// ── Table ──────────────────────────────────────────────────────────

interface TableProps
  extends Omit<HTMLAttributes<HTMLTableElement>, 'className' | 'style'>, SxProps {
  /** Draw a border and surface around the scroll container. Defaults to `true`. */
  contained?: boolean;
  caption?: ReactNode;
  /** `sm` tightens the cell padding for dense lists. Defaults to `md`. */
  size?: 'sm' | 'md';
  /**
   * Suppresses text selection so a drag across rows selects rows instead of
   * text. `useRowSelection().getTableProps()` sets this for you.
   */
  selectable?: boolean;
}

export function Table({
  contained = true,
  caption,
  size = 'md',
  selectable = false,
  sx: overrideSx,
  children,
  ...props
}: TableProps) {
  return (
    <div
      data-surface={contained ? '' : undefined}
      {...stylex.props(
        styles.scroll,
        contained && [
          surfaceMarker,
          surfaceStyles.controls,
          surfaceStyles.panels,
          styles.contained,
        ],
      )}
    >
      <table
        {...props}
        {...cx(
          props,
          styles.table,
          size === 'sm' && styles.tableSm,
          selectable && styles.tableSelectable,
          overrideSx,
        )}
      >
        {caption != null && <caption {...stylex.props(styles.caption)}>{caption}</caption>}
        {children}
      </table>
    </div>
  );
}

// ── Table.Head ─────────────────────────────────────────────────────

function TableHead({
  sx: overrideSx,
  children,
  ...props
}: Omit<HTMLAttributes<HTMLTableSectionElement>, 'className' | 'style'> & SxProps) {
  return (
    <thead {...props} {...cx(props, styles.thead, overrideSx)}>
      {children}
    </thead>
  );
}

// ── Table.Body ─────────────────────────────────────────────────────

// Body, Row, and Cell accept `style` (design doc §3.4): row virtualizers
// position rows with per-frame computed values (total height on the body,
// translateY offsets on rows) that StyleX cannot express statically.
// `className` stays blocked — visual styling goes through `sx`.

function TableBody({
  sx: overrideSx,
  children,
  ...props
}: Omit<HTMLAttributes<HTMLTableSectionElement>, 'className'> & SxProps) {
  return (
    <tbody {...props} {...cx(props, styles.tbody, overrideSx)}>
      {children}
    </tbody>
  );
}

// ── Table.Foot ─────────────────────────────────────────────────────

function TableFoot({
  sx: overrideSx,
  children,
  ...props
}: Omit<HTMLAttributes<HTMLTableSectionElement>, 'className' | 'style'> & SxProps) {
  return (
    <tfoot {...props} {...cx(props, styles.tfoot, overrideSx)}>
      {children}
    </tfoot>
  );
}

// ── Table.Row ──────────────────────────────────────────────────────

interface TableRowProps extends Omit<HTMLAttributes<HTMLTableRowElement>, 'className'>, SxProps {
  hoverable?: boolean;
  selected?: boolean;
}

function TableRow({
  hoverable = true,
  selected = false,
  sx: overrideSx,
  children,
  ...props
}: TableRowProps) {
  // A row the consumer made focusable is a selectable row: it carries the
  // grid's focus ring and must not show a text caret.
  const selectable = props.tabIndex !== undefined;
  return (
    <tr
      aria-selected={selected || undefined}
      {...props}
      {...cx(
        props,
        styles.tr,
        hoverable && styles.trHoverable,
        selectable && styles.trSelectable,
        selected && styles.trSelected,
        overrideSx,
      )}
    >
      {children}
    </tr>
  );
}

// ── Table.Header (th) ──────────────────────────────────────────────

interface TableHeaderProps
  extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'className' | 'style'>, SxProps {
  sortable?: boolean;
}

function TableHeader({ sortable = false, sx: overrideSx, children, ...props }: TableHeaderProps) {
  return (
    <th {...props} {...cx(props, styles.th, sortable && styles.thSortable, overrideSx)}>
      {children}
    </th>
  );
}

// ── Table.Cell (td) ───────────────────────────────────────────────

function TableCell({
  sx: overrideSx,
  children,
  ...props
}: Omit<TdHTMLAttributes<HTMLTableCellElement>, 'className'> & SxProps) {
  return (
    <td {...props} {...cx(props, styles.td, overrideSx)}>
      {children}
    </td>
  );
}

// ── Attach sub-components ──────────────────────────────────────────

Table.Head = TableHead;
Table.Body = TableBody;
Table.Foot = TableFoot;
Table.Row = TableRow;
Table.Header = TableHeader;
Table.Cell = TableCell;
