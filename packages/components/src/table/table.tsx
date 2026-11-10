// No "use client" — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLAttributes, ThHTMLAttributes, TdHTMLAttributes, ReactNode } from 'react';
import { styles } from './table.styles';

// ── Shared prop type ────────────────────────────────────────────────

interface SxProps {
  sx?: StyleXStyles;
}

// ── Table ──────────────────────────────────────────────────────────

type TableHeaderVariant = 'default' | 'plain';

interface TableProps
  extends Omit<HTMLAttributes<HTMLTableElement>, 'className' | 'style'>, SxProps {
  /** Draw a border and surface around the scroll container. Defaults to `true`. */
  contained?: boolean;
  /**
   * `default`: small uppercase headers on a tinted band.
   * `plain`: headers in the body font size and color, with no band.
   */
  headerVariant?: TableHeaderVariant;
  caption?: ReactNode;
}

export function Table({
  contained = true,
  headerVariant = 'default',
  caption,
  sx: overrideSx,
  children,
  ...props
}: TableProps) {
  return (
    <div {...stylex.props(styles.scroll, contained && styles.contained)}>
      <table
        {...stylex.props(
          styles.table,
          headerVariant === 'plain' && styles.plainHeaders,
          overrideSx,
        )}
        {...props}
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
    <thead {...stylex.props(styles.thead, overrideSx)} {...props}>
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
    <tbody {...stylex.props(styles.tbody, overrideSx)} {...props}>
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
    <tfoot {...stylex.props(styles.tfoot, overrideSx)} {...props}>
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
  return (
    <tr
      aria-selected={selected || undefined}
      {...stylex.props(
        styles.tr,
        hoverable && styles.trHoverable,
        selected && styles.trSelected,
        overrideSx,
      )}
      {...props}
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
    <th {...stylex.props(styles.th, sortable && styles.thSortable, overrideSx)} {...props}>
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
    <td {...stylex.props(styles.td, overrideSx)} {...props}>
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
