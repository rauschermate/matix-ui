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

export interface NavCategory {
  label: string;
  components: Pick<DocMeta, 'slug' | 'title'>[];
}

export interface DocFull extends DocMeta {
  /** Full markdown body of the `.mdx` file, frontmatter stripped. */
  body: string;
}

export function parseFrontmatter(content: string): Record<string, string> {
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

export function stripFrontmatter(content: string): string {
  return content.replace(/^---\n[\s\S]*?\n---\n*/, '');
}

const COMPONENTS_ROOT = path.resolve(process.cwd(), '../../packages/components/src');
const CHARTS_ROOT = path.resolve(process.cwd(), '../../packages/charts/src');
const DOC_ROOTS = [COMPONENTS_ROOT, CHARTS_ROOT];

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
  const docs: DocMeta[] = [];
  for (const root of DOC_ROOTS) {
    if (!fs.existsSync(root)) continue;
    for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const doc = readComponentDoc(path.join(root, entry.name));
      if (doc) docs.push(doc);
    }
  }
  return docs.sort((a, b) => a.title.localeCompare(b.title));
}

export function getDocFull(slug: string): DocFull | null {
  for (const root of DOC_ROOTS) {
    const doc = readComponentDoc(path.join(root, slug));
    if (!doc) continue;
    return { ...doc, body: stripFrontmatter(fs.readFileSync(doc.mdxPath, 'utf-8')) };
  }
  return null;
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
  fieldset: 'Forms',
  form: 'Forms',
  dialog: 'Overlays',
  'alert-dialog': 'Overlays',
  popover: 'Overlays',
  'preview-card': 'Overlays',
  tooltip: 'Overlays',
  menu: 'Overlays',
  command: 'Overlays',
  tabs: 'Navigation',
  accordion: 'Navigation',
  collapsible: 'Navigation',
  'navigation-menu': 'Navigation',
  'scroll-area': 'Navigation',
  breadcrumb: 'Navigation',
  pagination: 'Navigation',
  sidebar: 'Navigation',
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
  'code-block': 'AI Elements',
  shimmer: 'AI Elements',
  'prompt-input': 'AI Elements',
  suggestion: 'AI Elements',
  trace: 'AI Elements',
  chat: 'AI Elements',
  message: 'AI Elements',
  tool: 'AI Elements',
  confirmation: 'AI Elements',
  reasoning: 'AI Elements',
  sources: 'AI Elements',
  'chain-of-thought': 'AI Elements',
  'inline-citation': 'AI Elements',
  context: 'AI Elements',
  'file-tree': 'AI Elements',
  checkpoint: 'AI Elements',
  subagent: 'AI Elements',
  task: 'AI Elements',
  plan: 'AI Elements',
  queue: 'AI Elements',
  terminal: 'AI Elements',
  'stack-trace': 'AI Elements',
  'test-results': 'AI Elements',
  'line-chart': 'Charts',
  'area-chart': 'Charts',
  'bar-chart': 'Charts',
  sparkline: 'Charts',
  'pie-chart': 'Charts',
  'radial-bar-chart': 'Charts',
  'radar-chart': 'Charts',
  'funnel-chart': 'Charts',
  treemap: 'Charts',
  sankey: 'Charts',
};

const CATEGORY_ORDER = [
  'Foundation',
  'Forms',
  'Overlays',
  'Navigation',
  'Feedback',
  'Display',
  'AI Elements',
  'Charts',
];

/**
 * Pages that belong in a category but are not MDX component docs — they are
 * hand-written routes, so `getAllDocs()` cannot see them.
 */
const EXTRA_PAGES: Record<string, DocMeta[]> = {
  Foundation: [
    {
      slug: 'color',
      title: 'Color',
      description: 'How a ramp is built from one seed, and which step each token uses',
      source: '',
      rsc: false,
      mdxPath: '',
    },
  ],
};

export function getDocsByCategory(): DocCategory[] {
  const docs = getAllDocs();
  const grouped: Map<string, DocMeta[]> = new Map();

  for (const [label, pages] of Object.entries(EXTRA_PAGES)) grouped.set(label, [...pages]);

  for (const doc of docs) {
    const category = CATEGORY_MAP[doc.slug] ?? 'Other';
    if (!grouped.has(category)) grouped.set(category, []);
    grouped.get(category)!.push(doc);
  }

  // getAllDocs() is sorted, but the extras above are prepended, so re-sort each
  // category with the same comparator to keep every menu alphabetical.
  for (const components of grouped.values()) {
    components.sort((a, b) => a.title.localeCompare(b.title));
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

export function getNavCategories(): NavCategory[] {
  return getDocsByCategory().map(({ label, components }) => ({
    label,
    components: components.map(({ slug, title }) => ({ slug, title })),
  }));
}
