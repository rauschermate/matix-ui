import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { render, runAxe } from '../test-utils';
import { Sparkline } from './sparkline';
import type { ChartPoint } from '../core/types';

const trend: ChartPoint[] = [
  { x: 0, y: 1 },
  { x: 1, y: 3 },
  { x: 2, y: 2 },
  { x: 3, y: 5 },
  { x: 4, y: 4 },
];

const withGap: ChartPoint[] = [
  { x: 0, y: 1 },
  { x: 1, y: null },
  { x: 2, y: 4 },
];

describe('Sparkline', () => {
  it('renders a path for the line variant', () => {
    const { container } = render(<Sparkline data={trend} />);
    const paths = container.querySelectorAll('path');
    expect(paths.length).toBe(1);
    expect(paths[0].getAttribute('d')).toMatch(/^M/);
  });

  it('renders two paths for the area variant (fill + stroke)', () => {
    const { container } = render(<Sparkline data={trend} variant="area" />);
    const paths = container.querySelectorAll('path');
    expect(paths.length).toBe(2);
  });

  it('splits the path at a null-y gap', () => {
    const { container } = render(<Sparkline data={withGap} />);
    const d = container.querySelector('path')?.getAttribute('d') ?? '';
    const moveCommands = d.match(/M/g) ?? [];
    expect(moveCommands.length).toBe(2);
  });

  it('renders the svg shell without paths for empty data', () => {
    const { container } = render(<Sparkline data={[]} />);
    expect(container.querySelector('svg')).toBeTruthy();
    expect(container.querySelectorAll('path').length).toBe(0);
  });

  it('renders the svg shell without paths for all-null data', () => {
    const allNull: ChartPoint[] = [
      { x: 0, y: null },
      { x: 1, y: null },
    ];
    const { container } = render(<Sparkline data={allNull} />);
    expect(container.querySelector('svg')).toBeTruthy();
    expect(container.querySelectorAll('path').length).toBe(0);
  });

  it('sets fixed width/height attrs on the svg', () => {
    const { container } = render(<Sparkline data={trend} width={200} height={48} />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('width')).toBe('200');
    expect(svg?.getAttribute('height')).toBe('48');
    expect(svg?.getAttribute('viewBox')).toBe('0 0 200 48');
  });

  it('uses role="img" with aria-label when label is provided', () => {
    const { container } = render(<Sparkline data={trend} label="Revenue trend, last 30 days" />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('role')).toBe('img');
    expect(svg?.getAttribute('aria-label')).toBe('Revenue trend, last 30 days');
  });

  it('is aria-hidden when no label is provided', () => {
    const { container } = render(<Sparkline data={trend} />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.hasAttribute('role')).toBe(false);
  });

  it('downsamples large datasets to a bounded path length', () => {
    const big: ChartPoint[] = Array.from({ length: 10_000 }, (_, i) => ({
      x: i,
      y: Math.sin(i / 50) * 10 + Math.random(),
    }));
    const { container } = render(<Sparkline data={big} width={120} />);
    const d = container.querySelector('path')?.getAttribute('d') ?? '';
    // width 120 → downsampled to at most ~240 points; each command is a
    // handful of bytes, so the d string should be well under raw-data size.
    expect(d.length).toBeLessThan(10_000);
  });

  it('adds pathLength when animate is true', () => {
    const { container } = render(<Sparkline data={trend} animate />);
    const path = container.querySelector('path');
    expect(path?.getAttribute('pathLength')).toBe('1');
  });

  it('omits pathLength when animate is false', () => {
    const { container } = render(<Sparkline data={trend} />);
    const path = container.querySelector('path');
    expect(path?.hasAttribute('pathLength')).toBe(false);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Sparkline data={trend} label="Weekly signups" />);
    expect(await runAxe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations without a label', async () => {
    const { container } = render(<Sparkline data={trend} />);
    expect(await runAxe(container)).toHaveNoViolations();
  });
});

describe('Sparkline server-component guard', () => {
  it('is not marked "use client" and imports no React hooks', () => {
    const source = readFileSync(join(__dirname, 'sparkline.tsx'), 'utf-8');
    const firstStatement = source.trimStart().split('\n')[0];
    // The directive form is `'use client';` (or `"use client";`) as the
    // literal first line — distinct from a comment that merely mentions it.
    expect(firstStatement).not.toMatch(/^['"]use client['"];?$/);

    const hookNames = ['useState', 'useEffect', 'useMemo', 'useRef', 'useCallback', 'useContext'];
    for (const hook of hookNames) {
      expect(source).not.toContain(hook);
    }
  });
});
