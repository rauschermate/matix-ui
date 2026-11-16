/**
 * A unified line diff with three lines of context. The longest-common-
 * subsequence table is quadratic, which is fine for files of a few hundred
 * lines.
 */
export function unifiedDiff(before: string, after: string, label: string, context = 3): string {
  if (before === after) return '';
  const a = before.split('\n');
  const b = after.split('\n');

  const lcs: number[][] = Array.from({ length: a.length + 1 }, () =>
    Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }

  type Line = { kind: ' ' | '-' | '+'; text: string; aLine: number; bLine: number };
  const lines: Line[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      lines.push({ kind: ' ', text: a[i], aLine: i++, bLine: j++ });
    } else if (i < a.length && (j === b.length || lcs[i + 1][j] >= lcs[i][j + 1])) {
      lines.push({ kind: '-', text: a[i], aLine: i++, bLine: j });
    } else {
      lines.push({ kind: '+', text: b[j], aLine: i, bLine: j++ });
    }
  }

  const output = [`--- ${label} (local)`, `+++ ${label} (registry)`];
  let index = 0;
  while (index < lines.length) {
    if (lines[index].kind === ' ') {
      index++;
      continue;
    }
    const start = Math.max(0, index - context);
    let end = index;
    // Extend the hunk while the next change is close enough to share context.
    for (let k = index; k < lines.length; k++) {
      if (lines[k].kind !== ' ') end = k;
      else if (k - end > context * 2) break;
    }
    const stop = Math.min(lines.length, end + context + 1);
    const hunk = lines.slice(start, stop);
    const aCount = hunk.filter((line) => line.kind !== '+').length;
    const bCount = hunk.filter((line) => line.kind !== '-').length;
    output.push(`@@ -${hunk[0].aLine + 1},${aCount} +${hunk[0].bLine + 1},${bCount} @@`);
    for (const line of hunk) output.push(`${line.kind}${line.text}`);
    index = stop;
  }
  return `${output.join('\n')}\n`;
}
