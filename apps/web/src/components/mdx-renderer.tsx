/**
 * Server-side MDX/markdown renderer for component docs and guides.
 *
 * Renders the full markdown body of a component's `.mdx` file, or of a guide's
 * `content.md` file, as static, near-zero-JS HTML (headings, prose, tables,
 * lists, blockquotes, code).
 *
 * Code fences become interactive demo islands (ComponentPreview) in two ways:
 *   1. Explicit (preferred): ```tsx live=<demoName> binds the fence to the
 *      registry demo whose `name` is `<demoName>`. This is exact and silent
 *      relocation is impossible.
 *   2. Fallback (legacy): a fence whose section heading fuzzily matches a
 *      demo title (see `normalizeTitle`). Kept so older docs keep working.
 *
 * A guide passes its demos in the `demos` prop instead of the registry. There, a
 * `live=<name>` fence is the only source of the demo code, and a
 * `<Demo name="<name>" />` line places a demo that has no code tab. A name with
 * no demo, or a demo that no line places, fails the build.
 *
 * Any registered demos that never matched a fence are appended at the end so
 * nothing is dropped — and each such append emits a BUILD-TIME warning so a
 * silent relocation can never slip through unnoticed. Non-matched code fences
 * render as static highlighted code blocks.
 *
 * This is a server component — the only client islands it emits are the
 * ComponentPreview demos and the CopyButton on static code blocks.
 */

import type { ComponentType } from 'react';
import { highlight } from '@/lib/highlight';
import { demoRegistry, type Demo } from '@/demos/registry';
import { Code } from '@matixui/components/code';
import { Separator } from '@matixui/components/separator';
import { Table } from '@matixui/components/table';
import { CodeBlock } from './code-block';
import { ComponentPreview } from './component-preview';
import { CopyButton } from './copy-button';
import { styles as codeBlockStyles } from './code-block.styles';

// ── Inline + block helpers ──────────────────────────────────────────────────

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseInline(text: string): string {
  // Escape first so inline code like `<li>` and stray `<` render literally.
  return (
    escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      // A double-backtick span holds code that has a backtick, as in Markdown.
      .replace(
        /``\s?(.+?)\s?``|`([^`]+)`|(?<!\w)_([^_\s](?:[^_]*[^_\s])?)_(?!\w)/g,
        (_m, double: string | undefined, single: string | undefined, em: string | undefined) =>
          em ? `<em>${em}</em>` : `<code class="md-inline-code">${double ?? single}</code>`,
      )
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label: string, href: string) =>
        // Reject unsafe URL schemes; fall back to plain text (strip the href).
        // Control chars are stripped before the test — browsers ignore them when
        // parsing schemes, so `java\tscript:` would otherwise slip through.
        // oxlint-disable-next-line no-control-regex -- matching control chars is the point
        /^\s*(?:javascript|data|vbscript):/i.test(href.replace(/[\x00-\x1f\x7f]/g, ''))
          ? label
          : `<a href="${href}">${label}</a>`,
      )
  );
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Normalize a heading/demo title so "With Icons" ≈ "With icon", "Groups" ≈ "With Groups". */
function normalizeTitle(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/^with(?=.)/, '');
  return base.replace(/s$/, '');
}

/** Split a GFM table row on `|` without splitting escaped `\|` inside cells. */
function splitTableRow(line: string): string[] {
  const placeholder = '';
  return line
    .replace(/\\\|/g, placeholder)
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim().replaceAll(placeholder, '|'));
}

function isTableSeparator(line: string | undefined): boolean {
  const t = (line ?? '').trim();
  return /^\|?[\s-:|]+\|?$/.test(t) && t.includes('-');
}

// ── Block model ─────────────────────────────────────────────────────────────

type Block =
  | { kind: 'html'; html: string }
  | { kind: 'hr' }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'code'; code: string; lang: string }
  | { kind: 'demo'; Component: ComponentType; code?: string };

interface ParsedBlocks {
  blocks: Block[];
  /** Registry demos that never matched a fence — appended, and warned about. */
  appended: Demo[];
  /** `live=<key>` annotations that pointed at a non-existent demo. */
  unknownKeys: string[];
}

export function parseBlocks(
  source: string,
  slug: string,
  guideDemos?: Record<string, ComponentType>,
): ParsedBlocks {
  const lines = source.split('\n');
  const blocks: Block[] = [];

  // Demos not yet placed inline; matched ones are spliced out as we go.
  const remaining: Demo[] = guideDemos ? [] : [...(demoRegistry[slug] ?? [])];
  const placed = new Set<string>();
  const guideDemo = (name: string): ComponentType => {
    const Component = guideDemos?.[name];
    if (!Component) throw new Error(`[mdx:${slug}] unknown demo "${name}"`);
    placed.add(name);
    return Component;
  };
  const consumedHeadings = new Set<string>();
  const unknownKeys: string[] = [];
  let currentHeading = '';

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === '') {
      i++;
      continue;
    }

    // Fenced code block ─ may become an interactive demo.
    if (line.trim().startsWith('```')) {
      const info = line.trim().slice(3).trim();
      const lang = info.split(/\s+/)[0] || 'tsx';
      // Explicit binding: ```tsx live=<demoName> (exact, non-fuzzy). A bare
      // `live` is only a hint — matching still falls through to the heading.
      const explicitKey = info.match(/\blive=([\w-]+)/)?.[1];
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // closing ```
      const code = codeLines.join('\n');

      let matched: Demo | undefined;
      if (explicitKey && guideDemos) {
        blocks.push({ kind: 'demo', Component: guideDemo(explicitKey), code });
        continue;
      } else if (explicitKey) {
        // Primary mechanism: bind by demo `name`. No fuzziness, no silence.
        const idx = remaining.findIndex((d) => d.name === explicitKey);
        if (idx !== -1) matched = remaining.splice(idx, 1)[0];
        else unknownKeys.push(explicitKey);
      } else if (currentHeading && !consumedHeadings.has(currentHeading)) {
        // Fallback: first fence under a heading that fuzzily matches a demo.
        const target = normalizeTitle(currentHeading);
        const idx = remaining.findIndex((d) => normalizeTitle(d.title) === target);
        if (idx !== -1) {
          matched = remaining.splice(idx, 1)[0];
          consumedHeadings.add(currentHeading);
        }
      }

      if (matched) {
        blocks.push({ kind: 'demo', Component: matched.component, code: matched.code });
      } else {
        blocks.push({ kind: 'code', code, lang });
      }
      continue;
    }

    const demoName = line.match(/^<Demo name="([\w-]+)" \/>$/)?.[1];
    if (demoName) {
      blocks.push({ kind: 'demo', Component: guideDemo(demoName) });
      i++;
      continue;
    }

    // Headings (h1–h4), with an optional `{#id}`. Track h2/h3 for demo matching.
    const heading = line.match(/^(#{1,4})\s+(.+?)(?:\s+\{#([\w-]+)\})?$/);
    if (heading) {
      // The page template renders the only <h1>.
      const level = Math.max(heading[1].length, 2);
      const text = heading[2].trim();
      if (level === 2 || level === 3) currentHeading = text;
      const id = heading[3] ?? slugify(text);
      blocks.push({
        kind: 'html',
        html: `<h${level} id="${id}" class="md-h${level}">${parseInline(text)}</h${level}>`,
      });
      i++;
      continue;
    }

    // Horizontal rule.
    if (/^---+$/.test(line.trim())) {
      blocks.push({ kind: 'hr' });
      i++;
      continue;
    }

    // Blockquote.
    if (line.trim().startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({
        kind: 'html',
        html: `<blockquote class="md-blockquote">${parseInline(quoteLines.join(' '))}</blockquote>`,
      });
      continue;
    }

    // Table.
    if (line.includes('|') && isTableSeparator(lines[i + 1])) {
      const headerCells = splitTableRow(line);
      i += 2; // header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push({
        kind: 'table',
        head: headerCells.map(parseInline),
        rows: rows.map((row) => row.map(parseInline)),
      });
      continue;
    }

    // Unordered list.
    //
    // Flat lists only — nested / indented sub-lists are NOT supported. Because
    // each line is trimmed before matching, an indented sub-item is treated as
    // a top-level item, so nesting is flattened into a single flat list rather
    // than rendered as a hierarchy. This degrades to readable flat text, never
    // to broken markup. (Same applies to the ordered-list branch below.)
    if (/^[-*]\s/.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s/.test(lines[i].trim())) {
        items.push(`<li class="md-li">${parseInline(lines[i].trim().slice(2))}</li>`);
        i++;
      }
      blocks.push({ kind: 'html', html: `<ul class="md-ul">${items.join('')}</ul>` });
      continue;
    }

    // Ordered list.
    if (/^\d+\.\s/.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        items.push(
          `<li class="md-li">${parseInline(lines[i].trim().replace(/^\d+\.\s/, ''))}</li>`,
        );
        i++;
      }
      blocks.push({ kind: 'html', html: `<ol class="md-ol">${items.join('')}</ol>` });
      continue;
    }

    // Paragraph — consume consecutive plain lines.
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('>') &&
      !/^---+$/.test(lines[i].trim()) &&
      !/^[-*]\s/.test(lines[i].trim()) &&
      !/^\d+\.\s/.test(lines[i].trim()) &&
      !(lines[i].includes('|') && isTableSeparator(lines[i + 1]))
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({
        kind: 'html',
        html: `<p class="md-p">${parseInline(paraLines.join(' '))}</p>`,
      });
    }
  }

  const unplaced = Object.keys(guideDemos ?? {}).filter((name) => !placed.has(name));
  if (unplaced.length > 0) throw new Error(`[mdx:${slug}] unused demos: ${unplaced.join(', ')}`);

  return { blocks, appended: remaining, unknownKeys };
}

// ── Components ───────────────────────────────────────────────────────────────

function DemoBlock({ Component, code }: { Component: ComponentType; code?: string }) {
  if (code === undefined) return <Component />;
  return (
    <ComponentPreview code={code}>
      <Component />
    </ComponentPreview>
  );
}

function CopyableCode({ children: code, lang }: { children: string; lang?: string }) {
  const html = highlight(code, lang);
  return (
    <div className="md-code-block">
      <Code.Block sx={[codeBlockStyles.block, codeBlockStyles.copyable]} tabIndex={0}>
        <span dangerouslySetInnerHTML={{ __html: html }} />
      </Code.Block>
      <CopyButton text={code} />
    </div>
  );
}

interface MdxContentProps {
  source: string;
  slug: string;
  /** Demos of a guide, by name. Component docs use the demo registry. */
  demos?: Record<string, ComponentType>;
  /** Show a copy button on each static code block. */
  copyableCode?: boolean;
}

function MdTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="md-table-wrap">
      <Table>
        <Table.Head>
          <Table.Row>
            {head.map((html, i) => (
              <Table.Header key={i} dangerouslySetInnerHTML={{ __html: html }} />
            ))}
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {rows.map((row, r) => (
            <Table.Row key={r}>
              {row.map((html, c) => (
                <Table.Cell key={c} dangerouslySetInnerHTML={{ __html: html }} />
              ))}
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  );
}

export function MdxContent({ source, slug, demos, copyableCode = true }: MdxContentProps) {
  const { blocks, appended, unknownKeys } = parseBlocks(source, slug, demos);
  const CodeView = copyableCode ? CopyableCode : CodeBlock;

  // Build-time visibility: surface anything that was placed non-inline (or a
  // dangling `live=<key>`) so a demo can never be silently relocated to the
  // page bottom. Runs during static generation → shows in `next build` output.
  for (const key of unknownKeys) {
    console.warn(
      `[mdx:${slug}] fence \`live=${key}\` references an unknown demo — rendered as static code.`,
    );
  }
  for (const demo of appended) {
    console.warn(
      `[mdx:${slug}] registry demo "${demo.name}" (title: "${demo.title}") matched no fence — ` +
        `appended at page end. Add a \`\`\`tsx live=${demo.name} fence to place it inline.`,
    );
  }

  return (
    <div className="md-content">
      {blocks.map((block, i) => {
        if (block.kind === 'demo')
          return <DemoBlock key={i} Component={block.Component} code={block.code} />;
        if (block.kind === 'code')
          return (
            <CodeView key={i} lang={block.lang}>
              {block.code}
            </CodeView>
          );
        if (block.kind === 'hr') return <Separator key={i} spacing="xl" />;
        if (block.kind === 'table') return <MdTable key={i} head={block.head} rows={block.rows} />;
        return <div key={i} dangerouslySetInnerHTML={{ __html: block.html }} />;
      })}

      {appended.map((demo) => (
        <section key={demo.name} className="docs-section">
          <h2 className="docs-section-title" id={slugify(demo.title)}>
            {demo.title}
          </h2>
          {demo.description && <p className="docs-section-description">{demo.description}</p>}
          <DemoBlock Component={demo.component} code={demo.code} />
        </section>
      ))}
    </div>
  );
}
