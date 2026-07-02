/**
 * Server-side MDX/markdown renderer for component docs.
 *
 * Renders the full markdown body of a component's `.mdx` file as static,
 * near-zero-JS HTML (headings, prose, tables, lists, blockquotes, code).
 * Code fences whose section heading matches a registered demo are replaced
 * with an interactive demo island (ComponentPreview). Any registered demos
 * that were not matched to a heading are appended at the end so nothing is
 * dropped. Non-matched code fences render as static highlighted code blocks.
 *
 * This is a server component — the only client islands it emits are the
 * ComponentPreview demos and the CopyButton on static code blocks.
 */

import { highlight } from '@/lib/highlight';
import { demoRegistry, type Demo } from '@/demos/registry';
import { ComponentPreview } from './component-preview';
import { CopyButton } from './copy-button';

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
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code class="md-inline-code">$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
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
    .split('|')
    .map((c) => c.trim().replaceAll(placeholder, '|'))
    .filter((c) => c.length > 0);
}

function isTableSeparator(line: string | undefined): boolean {
  const t = (line ?? '').trim();
  return /^\|?[\s-:|]+\|?$/.test(t) && t.includes('-');
}

// ── Block model ─────────────────────────────────────────────────────────────

type Block =
  | { kind: 'html'; html: string }
  | { kind: 'code'; code: string; lang: string }
  | { kind: 'demo'; demo: Demo };

function parseBlocks(source: string, slug: string): { blocks: Block[]; appended: Demo[] } {
  const lines = source.split('\n');
  const blocks: Block[] = [];

  // Demos not yet placed inline; matched ones are spliced out as we go.
  const remaining: Demo[] = [...(demoRegistry[slug] ?? [])];
  const consumedHeadings = new Set<string>();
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
      const lang = line.trim().slice(3).split(/\s/)[0] || 'tsx';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // closing ```
      const code = codeLines.join('\n');

      // First fence under a heading that matches an unused demo → demo island.
      let matched: Demo | undefined;
      if (currentHeading && !consumedHeadings.has(currentHeading)) {
        const target = normalizeTitle(currentHeading);
        const idx = remaining.findIndex((d) => normalizeTitle(d.title) === target);
        if (idx !== -1) {
          matched = remaining.splice(idx, 1)[0];
          consumedHeadings.add(currentHeading);
        }
      }

      if (matched) {
        blocks.push({ kind: 'demo', demo: matched });
      } else {
        blocks.push({ kind: 'code', code, lang });
      }
      continue;
    }

    // Headings (h1–h4). Track h2/h3 for demo matching.
    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      if (level === 2 || level === 3) currentHeading = text;
      const id = slugify(text);
      blocks.push({
        kind: 'html',
        html: `<h${level} id="${id}" class="md-h${level}">${parseInline(text)}</h${level}>`,
      });
      i++;
      continue;
    }

    // Horizontal rule.
    if (/^---+$/.test(line.trim())) {
      blocks.push({ kind: 'html', html: '<hr class="md-hr" />' });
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
      const head = headerCells.map((c) => `<th class="md-th">${parseInline(c)}</th>`).join('');
      const body = rows
        .map(
          (row) =>
            `<tr>${row.map((c) => `<td class="md-td">${parseInline(c)}</td>`).join('')}</tr>`,
        )
        .join('');
      blocks.push({
        kind: 'html',
        html: `<div class="md-table-wrap"><table class="md-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`,
      });
      continue;
    }

    // Unordered list.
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

  return { blocks, appended: remaining };
}

// ── Components ───────────────────────────────────────────────────────────────

function DemoBlock({ demo }: { demo: Demo }) {
  const Component = demo.component;
  return (
    <ComponentPreview code={demo.code}>
      <Component />
    </ComponentPreview>
  );
}

function StaticCode({ code, lang }: { code: string; lang: string }) {
  const html = highlight(code, lang);
  return (
    <div className="md-code-block">
      <pre className="md-pre">
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
      <CopyButton text={code} />
    </div>
  );
}

interface MdxContentProps {
  source: string;
  slug: string;
}

export function MdxContent({ source, slug }: MdxContentProps) {
  const { blocks, appended } = parseBlocks(source, slug);

  return (
    <div className="md-content">
      {blocks.map((block, i) => {
        if (block.kind === 'demo') return <DemoBlock key={i} demo={block.demo} />;
        if (block.kind === 'code')
          return <StaticCode key={i} code={block.code} lang={block.lang} />;
        return <div key={i} dangerouslySetInnerHTML={{ __html: block.html }} />;
      })}

      {appended.map((demo) => (
        <section key={demo.name} className="docs-section">
          <h2 className="docs-section-title" id={slugify(demo.title)}>
            {demo.title}
          </h2>
          {demo.description && <p className="docs-section-description">{demo.description}</p>}
          <DemoBlock demo={demo} />
        </section>
      ))}
    </div>
  );
}
