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

export interface DocFull extends DocMeta {
  /** Full markdown body of the `.mdx` file, frontmatter stripped. */
  body: string;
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

export function getDocFull(slug: string): DocFull | null {
  const componentDir = path.join(COMPONENTS_ROOT, slug);
  const doc = readComponentDoc(componentDir);
  if (!doc) return null;

  const raw = fs.readFileSync(doc.mdxPath, 'utf-8');
  const body = raw.replace(/^---\n[\s\S]*?\n---\n*/, '');

  return { ...doc, body };
}

const CATEGORY_MAP: Record<string, string> = {
  button: 'Foundation',
  'icon-button': 'Foundation',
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
