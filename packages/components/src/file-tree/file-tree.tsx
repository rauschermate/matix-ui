'use client';

import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useComposedRefs, useControllableState } from '@matixui/core';
import { styles } from './file-tree.styles';
import { cx } from '../_utils/cx';

type Paths = readonly string[] | ReadonlySet<string>;

interface FileTreeRootProps extends Omit<
  HTMLAttributes<HTMLUListElement>,
  'className' | 'style' | 'onSelect'
> {
  /** The paths of the open folders (controlled). */
  expanded?: Paths;
  /** The paths of the open folders at first (uncontrolled). */
  defaultExpanded?: Paths;
  /** Called with the new list of open folder paths. */
  onExpandedChange?: (expanded: string[]) => void;
  /** The path of the selected file (controlled). `null` selects nothing. */
  selectedPath?: string | null;
  /** The path of the selected file at first (uncontrolled). */
  defaultSelectedPath?: string | null;
  /** Called when the user selects a file. */
  onSelect?: (path: string) => void;
  ref?: Ref<HTMLUListElement>;
  sx?: StyleXStyles;
}

interface FileTreeItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'className' | 'style'> {
  /** The full path. It names the item in `expanded` and `selectedPath`. */
  path: string;
  /** The text of the row. Defaults to the last segment of `path`. */
  name?: string;
  sx?: StyleXStyles;
}

interface FileTreePartProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface Tree {
  expanded: ReadonlySet<string>;
  selected: string | null;
  tabStop: string | null;
  toggle: (path: string) => void;
  select: (path: string) => void;
  level: number;
  name: string;
  folder: boolean;
  open: boolean;
}

// Each item needs the open set, the selection, and the tab stop of its root in
// the server render and in controlled mode. Only Context gives that to items
// at any depth; DOM writes from the root would fight React for the attributes.
const TreeContext = createContext<Tree | null>(null);

const ITEM = '[role="treeitem"]';
const TYPEAHEAD_MS = 500;

function itemsOf(tree: Element): HTMLElement[] {
  return [...tree.querySelectorAll<HTMLElement>(ITEM)].filter(
    (item) => item.closest('[role="tree"]') === tree,
  );
}

function parentOf(item: Element): HTMLElement | null {
  return item.parentElement?.closest<HTMLElement>(ITEM) ?? null;
}

function nameOf(item: Element): string {
  return (item.querySelector('[data-file-tree-name]')?.textContent ?? '').toLowerCase();
}

function FileTreeRoot({
  expanded,
  defaultExpanded,
  onExpandedChange,
  selectedPath,
  defaultSelectedPath = null,
  onSelect,
  ref,
  onKeyDown,
  onFocus,
  sx: overrideSx,
  ...props
}: FileTreeRootProps) {
  const own = useRef<HTMLUListElement>(null);
  const composedRef = useComposedRefs(own, ref);
  const [open, setOpen] = useControllableState<string[]>({
    value: expanded && [...expanded],
    defaultValue: defaultExpanded ? [...defaultExpanded] : [],
    onChange: onExpandedChange,
  });
  const [selected, setSelected] = useControllableState<string | null>({
    value: selectedPath,
    defaultValue: defaultSelectedPath,
    onChange: (path) => path !== null && onSelect?.(path),
  });
  const [active, setActive] = useState<string | null>(null);
  const typed = useRef({ text: '', time: 0 });

  const openKey = open.join('\n');
  const tree = useMemo<Tree>(
    () => ({
      expanded: new Set(openKey ? openKey.split('\n') : []),
      selected,
      tabStop: active ?? selected,
      toggle: (path) =>
        setOpen((prev) => (prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path])),
      select: setSelected,
      level: 0,
      name: '',
      folder: false,
      open: true,
    }),
    [openKey, selected, active, setOpen, setSelected],
  );

  // The tab stop can sit in a folder that closed, or not exist yet. Then the
  // selected file, or else the first item, takes it.
  useEffect(() => {
    const items = own.current ? itemsOf(own.current) : [];
    if (items.length === 0 || items.some((item) => item.tabIndex === 0)) return;
    const next = items.find((item) => item.dataset.path === selected) ?? items[0];
    setActive(next.dataset.path ?? null);
  });

  function handleFocus(event: FocusEvent<HTMLUListElement>) {
    onFocus?.(event);
    const path = (event.target as HTMLElement).dataset.path;
    if (event.target.matches(ITEM) && path !== undefined) setActive(path);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    onKeyDown?.(event);
    const item = event.target as HTMLElement;
    if (event.defaultPrevented || !item.matches(ITEM)) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const items = itemsOf(event.currentTarget);
    const index = items.indexOf(item);
    const path = item.dataset.path ?? '';
    const expandable = item.hasAttribute('aria-expanded');
    const isOpen = item.getAttribute('aria-expanded') === 'true';
    let key = event.key;
    // The rule of `_utils/is-rtl`, inlined: a shared import moves it to its own
    // chunk, and Calendar and the date pickers then load one more file.
    if (event.currentTarget.closest('[dir]')?.getAttribute('dir') === 'rtl') {
      if (key === 'ArrowLeft') key = 'ArrowRight';
      else if (key === 'ArrowRight') key = 'ArrowLeft';
    }

    let target: HTMLElement | null | undefined;
    switch (key) {
      case 'ArrowDown':
        target = items[index + 1];
        break;
      case 'ArrowUp':
        target = items[index - 1];
        break;
      case 'Home':
        target = items[0];
        break;
      case 'End':
        target = items[items.length - 1];
        break;
      case 'ArrowRight':
        if (!expandable) break;
        if (!isOpen) tree.toggle(path);
        else if (items[index + 1] && parentOf(items[index + 1]) === item) target = items[index + 1];
        break;
      case 'ArrowLeft':
        if (expandable && isOpen) tree.toggle(path);
        else target = parentOf(item);
        break;
      case 'Enter':
      case ' ':
        if (expandable) tree.toggle(path);
        else tree.select(path);
        break;
      default: {
        if (key.length !== 1 || key === ' ') return;
        const now = Date.now();
        const prev = typed.current;
        const text = (now - prev.time < TYPEAHEAD_MS ? prev.text : '') + key.toLowerCase();
        typed.current = { text, time: now };
        // Pressing the same letter again moves to the next item with that letter.
        const query = [...text].every((char) => char === text[0]) ? text[0] : text;
        const start = query.length > 1 ? index : index + 1;
        const order = [...items.slice(start), ...items.slice(0, start)];
        target = order.find((candidate) => nameOf(candidate).startsWith(query));
        if (!target) return;
      }
    }
    event.preventDefault();
    target?.focus();
  }

  return (
    <TreeContext.Provider value={tree}>
      <ul
        role="tree"
        {...props}
        ref={composedRef}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        className={cx(props, styles.root, overrideSx)}
      />
    </TreeContext.Provider>
  );
}

function useTree(): Tree {
  const tree = useContext(TreeContext);
  if (!tree) throw new Error('FileTree parts must be placed inside FileTree.Root.');
  return tree;
}

// A folder also holds its items, so its row parts are split out by type and
// must be direct children. Everything else in a file goes in its row, so a
// wrapper around FileTree.Actions works there.
function splitChildren(children: ReactNode, folder: boolean) {
  let icon: ReactElement | undefined;
  let name: ReactElement | undefined;
  const actions: ReactNode[] = [];
  const rest: ReactNode[] = [];
  Children.forEach(children, (child) => {
    if (child == null || typeof child === 'boolean') return;
    if (isValidElement(child) && child.type === FileTreeIcon) icon = child;
    else if (isValidElement(child) && child.type === FileTreeName) name = child;
    else if (!folder || (isValidElement(child) && child.type === FileTreeActions)) {
      actions.push(child);
    } else rest.push(child);
  });
  return { icon, name, actions, rest };
}

const INTERACTIVE = 'a, button, input, select, textarea, [tabindex]:not([role="treeitem"])';

function TreeItem({
  folder,
  path,
  name,
  sx: overrideSx,
  children,
  ...props
}: FileTreeItemProps & { folder: boolean }) {
  const parent = useTree();
  const rowId = useId();
  const open = folder && parent.expanded.has(path);
  const label = name ?? path.split('/').filter(Boolean).pop() ?? path;
  const item: Tree = { ...parent, level: parent.level + 1, name: label, folder, open };
  const { icon, name: nameSlot, actions, rest } = splitChildren(children, folder);
  const selected = !folder && parent.selected === path;

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target as Element;
    if (target !== event.currentTarget && target.closest(INTERACTIVE)) return;
    if (folder) parent.toggle(path);
    else parent.select(path);
  }

  return (
    <TreeContext.Provider value={item}>
      <li
        role="treeitem"
        aria-level={item.level}
        aria-expanded={folder ? open : undefined}
        aria-selected={folder ? undefined : selected}
        aria-labelledby={rowId}
        tabIndex={parent.tabStop === path ? 0 : -1}
        data-path={path}
        {...props}
        className={cx(props, styles.item, overrideSx)}
      >
        <div
          id={rowId}
          onClick={handleClick}
          {...stylex.props(styles.row, styles.indent(item.level), selected && styles.selected)}
        >
          <span
            aria-hidden="true"
            {...stylex.props(styles.chevron, folder && !open && styles.closed)}
          >
            {folder && (
              <svg viewBox="0 0 24 24" {...glyphProps}>
                <path d="m6 9 6 6 6-6" />
              </svg>
            )}
          </span>
          {icon ?? <FileTreeIcon />}
          {nameSlot ?? <FileTreeName />}
          {/* A flex row drops this space. The name of the item keeps it. */}
          {actions.length > 0 && ' '}
          {actions}
        </div>
        {open && (
          <ul role="group" {...stylex.props(styles.group, styles.guide(item.level))}>
            {rest}
          </ul>
        )}
      </li>
    </TreeContext.Provider>
  );
}

function FileTreeFolder(props: FileTreeItemProps) {
  return <TreeItem {...props} folder />;
}

function FileTreeFile(props: FileTreeItemProps) {
  return <TreeItem {...props} folder={false} />;
}

const glyphProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  ...stylex.props(styles.glyph),
} as const;

const FILE = 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4';
const FOLDER =
  'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z';
const FOLDER_OPEN =
  'm6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2';

function FileTreeIcon({ sx: overrideSx, children, ...props }: FileTreePartProps) {
  const { folder, open } = useTree();
  return (
    <span aria-hidden="true" {...props} className={cx(props, styles.icon, overrideSx)}>
      {children ?? (
        <svg viewBox="0 0 24 24" {...glyphProps}>
          <path d={folder ? (open ? FOLDER_OPEN : FOLDER) : FILE} />
        </svg>
      )}
    </span>
  );
}

function FileTreeName({ sx: overrideSx, children, ...props }: FileTreePartProps) {
  const { name } = useTree();
  return (
    <span
      data-file-tree-name=""
      title={name}
      {...props}
      className={cx(props, styles.name, overrideSx)}
    >
      {children ?? name}
    </span>
  );
}

function FileTreeActions({ sx: overrideSx, ...props }: FileTreePartProps) {
  return <span {...props} className={cx(props, styles.actions, overrideSx)} />;
}

export const FileTree = {
  Root: FileTreeRoot,
  Folder: FileTreeFolder,
  File: FileTreeFile,
  Icon: FileTreeIcon,
  Name: FileTreeName,
  Actions: FileTreeActions,
};

export type { FileTreeRootProps, FileTreeItemProps };
