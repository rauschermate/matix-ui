import { describe, expect, it } from 'vitest';
import { unifiedDiff } from './diff';

const lines = (count: number) => Array.from({ length: count }, (_, i) => `line ${i + 1}`);

describe('unifiedDiff', () => {
  it('returns an empty string for equal text', () => {
    expect(unifiedDiff('a\nb', 'a\nb', 'x.ts')).toBe('');
  });

  it('shows a changed line with three lines of context', () => {
    const before = lines(10);
    const after = [...before];
    after[4] = 'changed';
    expect(unifiedDiff(before.join('\n'), after.join('\n'), 'x.ts')).toBe(
      [
        '--- x.ts (local)',
        '+++ x.ts (registry)',
        '@@ -2,7 +2,7 @@',
        ' line 2',
        ' line 3',
        ' line 4',
        '-line 5',
        '+changed',
        ' line 6',
        ' line 7',
        ' line 8',
        '',
      ].join('\n'),
    );
  });

  it('splits changes that are far apart into separate hunks', () => {
    const before = lines(30);
    const after = [...before];
    after[1] = 'first';
    after[25] = 'second';
    const patch = unifiedDiff(before.join('\n'), after.join('\n'), 'x.ts');
    expect(patch.match(/^@@/gm)).toHaveLength(2);
  });

  it('shows added and removed lines', () => {
    const patch = unifiedDiff('a\nb\nc', 'a\nc\nd', 'x.ts');
    expect(patch).toContain('-b');
    expect(patch).toContain('+d');
  });
});
