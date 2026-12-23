import 'server-only';
import { pageMarkdown as installationMarkdown } from '@/app/docs/installation/page.content';
import { pageMarkdown as migrateMarkdown } from '@/app/docs/migrate/page.content';
import { parseBlocks } from '@/components/mdx-renderer';
import { getAllDocs, getDocFull, getDocsByCategory, type DocFull } from './get-docs';
import { getGuide, getGuideSlugs } from './guides';
import { STATIC_ENTRIES, type SearchEntry } from './search-index';
import { REPO_URL, SITE_URL } from './site';

/** Pages whose Markdown is written by hand, in `page.content.ts`. */
const PAGE_MARKDOWN: Record<string, string> = {
  installation: installationMarkdown,
  migrate: migrateMarkdown,
};

/** Every slug that has a Markdown page at `/docs/<slug>.md`. */
export function getMarkdownSlugs(): string[] {
  return [...Object.keys(PAGE_MARKDOWN), ...getAllDocs().map((doc) => doc.slug)];
}

/** The Markdown URL of a page. `path` is the path of the HTML page, such as `/docs/button`. */
export function markdownUrl(path: string): string {
  return `${SITE_URL}${path}.md`;
}

function getMarkdownPaths(): Set<string> {
  return new Set([
    ...getMarkdownSlugs().map((slug) => `/docs/${slug}`),
    ...getGuideSlugs().map((slug) => `/guides/${slug}`),
  ]);
}

function absoluteLinks(markdown: string): string {
  const paths = getMarkdownPaths();
  return markdown.replace(/\]\((\/[^)\s]*)\)/g, (_match, href: string) => {
    const [path, hash] = href.split('#');
    if (!paths.has(path)) return `](${SITE_URL}${href})`;
    return `](${markdownUrl(path)}${hash ? `#${hash}` : ''})`;
  });
}

/** oxfmt pads table cells to equal widths, which costs an agent tokens. */
function compactTables(markdown: string): string {
  return markdown.replace(/^\|.*\|$/gm, (row) =>
    /^[|\s:-]+$/.test(row) ? row.replace(/-{3,}/g, '---') : row.replace(/ {2,}/g, ' '),
  );
}

/** Drops the `live` hints, which only the docs site reads. */
function bodyMarkdown(body: string): string {
  return compactTables(absoluteLinks(body.replace(/^(\s*```\w+) live\b.*$/gm, '$1').trim()));
}

function componentMarkdown(doc: DocFull): string {
  const pkg = doc.source.startsWith('packages/charts') ? 'charts' : 'components';
  // The page appends these demos after the body, so the Markdown does too.
  const extraDemos = parseBlocks(doc.body, doc.slug).appended.flatMap((demo) => [
    `## ${demo.title}`,
    ...(demo.description ? [demo.description] : []),
    `\`\`\`tsx\n${demo.code.trim()}\n\`\`\``,
  ]);

  return [
    `# ${doc.title}`,
    `> ${doc.description}`,
    [
      `- Import from: \`@matixui/${pkg}/${doc.slug}\``,
      `- Source: ${REPO_URL}/tree/master/${doc.source}`,
      `- All components: ${SITE_URL}/llms.txt`,
    ].join('\n'),
    bodyMarkdown(doc.body),
    ...extraDemos,
  ].join('\n\n');
}

export function getDocMarkdown(slug: string): string | null {
  const page = PAGE_MARKDOWN[slug];
  if (page) return page;
  const doc = getDocFull(slug);
  return doc && `${componentMarkdown(doc)}\n`;
}

export function getGuideMarkdown(slug: string): string {
  const { title, description, body } = getGuide(slug);
  const content = body
    .replace(/^(#+ .*) \{#[\w-]+\}$/gm, '$1')
    .replace(/^<Demo name="[\w-]+" \/>$/gm, `Live demo: ${SITE_URL}/guides/${slug}`);
  return `${[
    `# ${title}`,
    `> ${description}`,
    `- All pages: ${SITE_URL}/llms.txt`,
    bodyMarkdown(content),
  ].join('\n\n')}\n`;
}

function indexLine({ title, description, url }: SearchEntry): string {
  const href = getMarkdownPaths().has(url) ? markdownUrl(url) : `${SITE_URL}${url}`;
  return `- [${title}](${href}): ${description}`;
}

export function getLlmsTxt(): string {
  const pages = STATIC_ENTRIES.filter((entry) => !entry.url.includes('#'));
  const section = (label: string) =>
    [
      `## ${label}`,
      pages
        .filter((e) => e.section === label)
        .map(indexLine)
        .join('\n'),
    ].join('\n\n');
  const components = getDocsByCategory().map(({ label, components: docs }) => {
    const lines = docs
      .filter((doc) => doc.mdxPath)
      .map((doc) => `- [${doc.title}](${markdownUrl(`/docs/${doc.slug}`)}): ${doc.description}`);
    return [`## ${label}`, lines.join('\n')].join('\n\n');
  });

  return `${[
    '# matix/ui',
    '> A React component library built on Base UI and StyleX. The packages ship compiled JavaScript and precompiled CSS.',
    [
      'Each component page has the import path, the props, examples, and accessibility notes. Read the pages of the components you use, not all of them.',
      `To set up matix/ui in a project, install the agent skills: \`bunx skills add rauschermate/matix-ui --skill matix matix-migrate -y\`. Then follow the \`matix\` skill. Source: ${REPO_URL}/tree/master/skills`,
    ].join('\n\n'),
    section('Getting Started'),
    ...components,
    section('Guides'),
    section('Reference'),
    section('Blocks'),
  ].join('\n\n')}\n`;
}
