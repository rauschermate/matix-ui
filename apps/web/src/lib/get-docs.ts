import 'server-only';
import fs from 'node:fs';
import path from 'node:path';

export interface DocMeta {
  slug: string;
  title: string;
  description: string;
  source: string;
  rsc: boolean;
  mdxPath: string;
}

export interface DocCategory {
  label: string;
  components: DocMeta[];
}

export interface ApiProp {
  component?: string;
  prop: string;
  type: string;
  default: string;
  description: string;
}

export interface DocFull extends DocMeta {
  importCode: string;
  apiProps: ApiProp[];
  accessibilityNotes: string[];
  keyboardShortcuts: { key: string; action: string }[];
}

function parseFrontmatter(content: string): Record<string, string> {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};
  const raw = match[1];
  const result: Record<string, string> = {};
  for (const line of raw.split('\n')) {
    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) continue;
    const key = line.slice(0, colonIndex).trim();
    const value = line.slice(colonIndex + 1).trim();
    result[key] = value;
  }
  return result;
}

const COMPONENTS_ROOT = path.resolve(process.cwd(), '../../packages/components/src');

function readComponentDoc(componentDir: string): DocMeta | null {
  const dirName = path.basename(componentDir);
  const mdxPath = path.join(componentDir, `${dirName}.mdx`);

  if (!fs.existsSync(mdxPath)) return null;

  const content = fs.readFileSync(mdxPath, 'utf-8');
  const fm = parseFrontmatter(content);

  return {
    slug: dirName,
    title: fm.title ?? dirName,
    description: fm.description ?? '',
    source: fm.source ?? `packages/components/src/${dirName}`,
    rsc: fm.rsc === 'true',
    mdxPath,
  };
}

export function getAllDocs(): DocMeta[] {
  if (!fs.existsSync(COMPONENTS_ROOT)) return [];

  const entries = fs.readdirSync(COMPONENTS_ROOT, { withFileTypes: true });

  return entries
    .filter((e) => e.isDirectory())
    .map((e) => readComponentDoc(path.join(COMPONENTS_ROOT, e.name)))
    .filter((doc): doc is DocMeta => doc !== null)
    .sort((a, b) => a.title.localeCompare(b.title));
}

// ── Parse API table from MDX ────────────────────────────────────────────────

/** Split a GFM table row on `|` without splitting escaped `\|` inside cells. */
function splitMarkdownTableRow(line: string): string[] {
  const pipePlaceholder = '\uE000';
  const masked = line.replace(/\\\|/g, pipePlaceholder);
  return masked
    .split('|')
    .map((c) => c.trim().replaceAll(pipePlaceholder, '|'))
    .filter((c) => c.length > 0);
}

/** Backticks + TS literal single quotes — MDX uses quotes for unions; UI reads cleaner without. */
function formatApiTypeOrDefault(cell: string): string {
  return cell.replaceAll('`', '').replaceAll("'", '');
}

function parseApiTable(lines: string[], startIdx: number): { props: ApiProp[]; endIdx: number } {
  const props: ApiProp[] = [];
  let i = startIdx;

  // Find the table start (header row with | )
  while (i < lines.length && !lines[i].includes('|')) {
    i++;
  }

  if (i >= lines.length) return { props, endIdx: i };

  const headerCells = splitMarkdownTableRow(lines[i]);
  const hasComponentColumn = headerCells[0]?.toLowerCase() === 'component';
  i += 2; // skip header + separator

  while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
    const cells = splitMarkdownTableRow(lines[i]);
    if (cells.length >= 3) {
      if (hasComponentColumn) {
        props.push({
          component: cells[0]?.replace(/`/g, ''),
          prop: cells[1]?.replace(/`/g, '') ?? '',
          type: formatApiTypeOrDefault(cells[2] ?? ''),
          default: formatApiTypeOrDefault(cells[3] ?? '—'),
          description: cells[4] ?? '',
        });
      } else {
        props.push({
          prop: cells[0]?.replace(/`/g, '') ?? '',
          type: formatApiTypeOrDefault(cells[1] ?? ''),
          default: formatApiTypeOrDefault(cells[2] ?? '—'),
          description: cells[3] ?? '',
        });
      }
    }
    i++;
  }

  return { props, endIdx: i };
}

// ── Parse keyboard shortcuts table ──────────────────────────────────────────

function parseKeyboardTable(
  lines: string[],
  startIdx: number,
): { shortcuts: { key: string; action: string }[]; endIdx: number } {
  const shortcuts: { key: string; action: string }[] = [];
  let i = startIdx;

  while (i < lines.length && !lines[i].includes('|')) {
    i++;
  }

  if (i >= lines.length) return { shortcuts, endIdx: i };

  i += 2; // skip header + separator

  while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
    const cells = splitMarkdownTableRow(lines[i]);
    if (cells.length >= 2) {
      shortcuts.push({
        key: cells[0]?.replace(/`/g, '') ?? '',
        action: cells[1] ?? '',
      });
    }
    i++;
  }

  return { shortcuts, endIdx: i };
}

// ── Parse accessibility notes ───────────────────────────────────────────────

function parseAccessibilityNotes(
  lines: string[],
  startIdx: number,
): { notes: string[]; endIdx: number } {
  const notes: string[] = [];
  let i = startIdx;

  while (i < lines.length && !lines[i].startsWith('## ')) {
    const line = lines[i].trim();
    if (line.startsWith('- ')) {
      notes.push(line.slice(2));
    }
    i++;
  }

  return { notes, endIdx: i };
}

export function getDocFull(slug: string): DocFull | null {
  const componentDir = path.join(COMPONENTS_ROOT, slug);
  const doc = readComponentDoc(componentDir);
  if (!doc) return null;

  const raw = fs.readFileSync(doc.mdxPath, 'utf-8');
  const content = raw.replace(/^---\n[\s\S]*?\n---\n*/, '');
  const lines = content.split('\n');

  let importCode = '';
  let apiProps: ApiProp[] = [];
  let accessibilityNotes: string[] = [];
  let keyboardShortcuts: { key: string; action: string }[] = [];

  for (let i = 0; i < lines.length; i++) {
    // Extract import section
    if (lines[i]?.trim() === '## Import') {
      i++;
      while (i < lines.length && !lines[i]?.trim().startsWith('```')) i++;
      i++; // skip opening ```
      const codeLines: string[] = [];
      while (i < lines.length && !lines[i]?.trim().startsWith('```')) {
        codeLines.push(lines[i] ?? '');
        i++;
      }
      importCode = codeLines.join('\n');
      continue;
    }

    // Extract API Reference
    if (lines[i]?.trim() === '## API Reference') {
      i++;
      const result = parseApiTable(lines, i);
      apiProps = result.props;
      i = result.endIdx;
      // Check for additional sub-tables after the first one
      while (i < lines.length && !lines[i]?.startsWith('## ')) {
        if (
          lines[i]?.includes('|') &&
          i + 1 < lines.length &&
          /^\|?[\s-:|]+\|?$/.test(lines[i + 1]?.trim() ?? '')
        ) {
          const sub = parseApiTable(lines, i);
          apiProps.push(...sub.props);
          i = sub.endIdx;
        } else {
          i++;
        }
      }
      i--;
      continue;
    }

    // Extract Accessibility
    if (lines[i]?.trim() === '## Accessibility') {
      i++;
      const result = parseAccessibilityNotes(lines, i);
      accessibilityNotes = result.notes;
      i = result.endIdx - 1;
      continue;
    }

    // Extract Keyboard
    if (lines[i]?.trim() === '## Keyboard') {
      i++;
      const result = parseKeyboardTable(lines, i);
      keyboardShortcuts = result.shortcuts;
      i = result.endIdx;
      continue;
    }
  }

  return {
    ...doc,
    importCode,
    apiProps,
    accessibilityNotes,
    keyboardShortcuts,
  };
}

export function getDocBySlug(slug: string): (DocMeta & { content: string }) | null {
  const componentDir = path.join(COMPONENTS_ROOT, slug);
  const doc = readComponentDoc(componentDir);
  if (!doc) return null;

  const raw = fs.readFileSync(doc.mdxPath, 'utf-8');
  const content = raw.replace(/^---\n[\s\S]*?\n---\n*/, '');

  return { ...doc, content };
}

const CATEGORY_MAP: Record<string, string> = {
  button: 'Foundation',
  toggle: 'Foundation',
  separator: 'Foundation',
  badge: 'Foundation',
  avatar: 'Foundation',
  skeleton: 'Foundation',
  spinner: 'Foundation',
  'visually-hidden': 'Foundation',
  input: 'Forms',
  textarea: 'Forms',
  checkbox: 'Forms',
  switch: 'Forms',
  'radio-group': 'Forms',
  slider: 'Forms',
  select: 'Forms',
  combobox: 'Forms',
  'number-field': 'Forms',
  field: 'Forms',
  form: 'Forms',
  dialog: 'Overlays',
  'alert-dialog': 'Overlays',
  popover: 'Overlays',
  tooltip: 'Overlays',
  menu: 'Overlays',
  tabs: 'Navigation',
  accordion: 'Navigation',
  collapsible: 'Navigation',
  'navigation-menu': 'Navigation',
  'scroll-area': 'Navigation',
  breadcrumb: 'Navigation',
  pagination: 'Navigation',
  drawer: 'Overlays',
  calendar: 'Forms',
  'date-picker': 'Forms',
  'date-range-picker': 'Forms',
  toast: 'Feedback',
  progress: 'Feedback',
  'alert-banner': 'Feedback',
  card: 'Display',
  table: 'Display',
  'data-table': 'Display',
  kbd: 'Display',
  code: 'Display',
};

const CATEGORY_ORDER = ['Foundation', 'Forms', 'Overlays', 'Navigation', 'Feedback', 'Display'];

export function getDocsByCategory(): DocCategory[] {
  const docs = getAllDocs();
  const grouped: Map<string, DocMeta[]> = new Map();

  for (const doc of docs) {
    const category = CATEGORY_MAP[doc.slug] ?? 'Other';
    if (!grouped.has(category)) grouped.set(category, []);
    grouped.get(category)!.push(doc);
  }

  const categories: DocCategory[] = [];
  for (const label of CATEGORY_ORDER) {
    const components = grouped.get(label);
    if (components && components.length > 0) {
      categories.push({ label, components });
    }
  }

  const categorized = new Set(CATEGORY_ORDER);
  for (const [label, components] of grouped) {
    if (!categorized.has(label)) {
      categories.push({ label, components });
    }
  }

  return categories;
}
