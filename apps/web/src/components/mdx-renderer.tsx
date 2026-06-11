/**
 * Lightweight markdown → HTML renderer.
 * No external dependencies — parses the subset of markdown used in component docs
 * (headings, paragraphs, code blocks, inline code, tables, lists, bold, links).
 * Rendered as a server component with static HTML.
 */

import { highlight } from '@/lib/highlight';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseInline(text: string): string {
  return (
    text
      // bold
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      // inline code
      .replace(/`([^`]+)`/g, '<code class="md-inline-code">$1</code>')
      // links
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
  );
}

function markdownToHtml(source: string): string {
  const lines = source.split('\n');
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line — skip
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).split(/\s/)[0] || '';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      const highlighted = highlight(codeLines.join('\n'), lang || 'tsx');
      out.push(
        `<pre class="md-pre"><code${lang ? ` class="language-${lang}"` : ''}>${highlighted}</code></pre>`,
      );
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      out.push(`<h${level} class="md-h${level}">${parseInline(headingMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      out.push('<hr class="md-hr" />');
      i++;
      continue;
    }

    // Table
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      /^\|?[\s-:|]+\|?$/.test(lines[i + 1].trim())
    ) {
      const headerCells = line
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(
          lines[i]
            .split('|')
            .map((c) => c.trim())
            .filter(Boolean),
        );
        i++;
      }
      out.push('<div class="md-table-wrap"><table class="md-table">');
      out.push('<thead><tr>');
      for (const cell of headerCells) {
        out.push(`<th class="md-th">${parseInline(cell)}</th>`);
      }
      out.push('</tr></thead><tbody>');
      for (const row of rows) {
        out.push('<tr>');
        for (const cell of row) {
          out.push(`<td class="md-td">${parseInline(cell)}</td>`);
        }
        out.push('</tr>');
      }
      out.push('</tbody></table></div>');
      continue;
    }

    // Unordered list
    if (/^[-*]\s/.test(line.trim())) {
      out.push('<ul class="md-ul">');
      while (i < lines.length && /^[-*]\s/.test(lines[i].trim())) {
        out.push(`<li class="md-li">${parseInline(lines[i].trim().slice(2))}</li>`);
        i++;
      }
      out.push('</ul>');
      continue;
    }

    // Ordered list
    if (/^\d+\.\s/.test(line.trim())) {
      out.push('<ol class="md-ol">');
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        out.push(`<li class="md-li">${parseInline(lines[i].trim().replace(/^\d+\.\s/, ''))}</li>`);
        i++;
      }
      out.push('</ol>');
      continue;
    }

    // Paragraph — collect consecutive non-empty, non-special lines
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('---') &&
      !/^[-*]\s/.test(lines[i].trim()) &&
      !/^\d+\.\s/.test(lines[i].trim()) &&
      !(
        lines[i].includes('|') &&
        i + 1 < lines.length &&
        /^\|?[\s-:|]+\|?$/.test(lines[i + 1]?.trim() ?? '')
      )
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length > 0) {
      out.push(`<p class="md-p">${parseInline(paraLines.join(' '))}</p>`);
    }
  }

  return out.join('\n');
}

interface MdRendererProps {
  source: string;
}

export function MdxRenderer({ source }: MdRendererProps) {
  const html = markdownToHtml(source);

  return <div className="md-content" dangerouslySetInnerHTML={{ __html: html }} />;
}
