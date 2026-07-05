import { describe, expect, it } from 'vitest';
import { computeSankey } from './sankey';
import type { SankeyLinkInput, SankeyNodeInput } from './sankey';

const OPTS = { width: 600, height: 300, nodeWidth: 12, nodePadding: 12 };

describe('computeSankey', () => {
  it('assigns layers by longest path from sources', () => {
    const nodes: SankeyNodeInput[] = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    const links: SankeyLinkInput[] = [
      { source: 'a', target: 'b', value: 10 },
      { source: 'b', target: 'c', value: 10 },
    ];
    const { nodes: out } = computeSankey(nodes, links, OPTS);
    expect(out[0].layer).toBe(0);
    expect(out[1].layer).toBe(1);
    expect(out[2].layer).toBe(2);
    // Left-most at x 0, right-most flush to width - nodeWidth.
    expect(out[0].x0).toBeCloseTo(0);
    expect(out[2].x1).toBeCloseTo(600);
  });

  it('sets node value to max of inflow and outflow', () => {
    const nodes = [{ id: 'a' }, { id: 'b' }, { id: 'hub' }, { id: 'c' }];
    const links = [
      { source: 'a', target: 'hub', value: 3 },
      { source: 'b', target: 'hub', value: 5 },
      { source: 'hub', target: 'c', value: 8 },
    ];
    const { nodes: out } = computeSankey(nodes, links, OPTS);
    const hub = out.find((nd) => nd.id === 'hub')!;
    // in = 3+5 = 8, out = 8 → 8.
    expect(hub.value).toBe(8);
  });

  it('sizes link ribbons proportionally to value', () => {
    const nodes = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    const links = [
      { source: 'a', target: 'b', value: 30 },
      { source: 'a', target: 'c', value: 10 },
    ];
    const { links: out } = computeSankey(nodes, links, OPTS);
    const ab = out.find((l) => l.targetIndex === 1)!;
    const ac = out.find((l) => l.targetIndex === 2)!;
    expect(ab.width / ac.width).toBeCloseTo(3, 1);
  });

  it('keeps nodes in a column non-overlapping and within bounds', () => {
    const nodes = [{ id: 'src' }, { id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
    const links = [
      { source: 'src', target: 'a', value: 5 },
      { source: 'src', target: 'b', value: 5 },
      { source: 'src', target: 'c', value: 5 },
      { source: 'src', target: 'd', value: 5 },
    ];
    const { nodes: out } = computeSankey(nodes, links, OPTS);
    const col = out.filter((nd) => nd.layer === 1).sort((a, b) => a.y0 - b.y0);
    for (const nd of out) {
      expect(nd.y0).toBeGreaterThanOrEqual(-0.01);
      expect(nd.y1).toBeLessThanOrEqual(300.01);
    }
    for (let i = 1; i < col.length; i++) {
      // Next node starts at or below the previous node's bottom.
      expect(col[i].y0).toBeGreaterThanOrEqual(col[i - 1].y1 - 0.01);
    }
  });

  it('right-aligns pure sinks to the last column', () => {
    // a → b, a → c(long path via b). c is a sink; ensure it's at max layer.
    const nodes = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    const links = [
      { source: 'a', target: 'b', value: 4 },
      { source: 'a', target: 'c', value: 4 },
      { source: 'b', target: 'c', value: 4 },
    ];
    const { nodes: out } = computeSankey(nodes, links, OPTS);
    const maxLayer = Math.max(...out.map((nd) => nd.layer));
    expect(out.find((nd) => nd.id === 'c')!.layer).toBe(maxLayer);
  });

  it('skips invalid links (unknown endpoints, self-loops, non-positive)', () => {
    const nodes = [{ id: 'a' }, { id: 'b' }];
    const links = [
      { source: 'a', target: 'b', value: 10 },
      { source: 'a', target: 'ghost', value: 5 },
      { source: 'a', target: 'a', value: 5 },
      { source: 'a', target: 'b', value: 0 },
      { source: 'a', target: 'b', value: -3 },
    ];
    const { links: out } = computeSankey(nodes, links, OPTS);
    expect(out).toHaveLength(1);
    expect(out[0].value).toBe(10);
  });

  it('ribbon endpoints stay within their nodes vertical span', () => {
    const nodes = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    const links = [
      { source: 'a', target: 'b', value: 6 },
      { source: 'a', target: 'c', value: 4 },
    ];
    const { nodes: out, links: outLinks } = computeSankey(nodes, links, OPTS);
    const a = out[0];
    for (const l of outLinks) {
      // Ribbon center ± half width sits inside node a's [y0, y1].
      expect(l.sourceY - l.width / 2).toBeGreaterThanOrEqual(a.y0 - 0.5);
      expect(l.sourceY + l.width / 2).toBeLessThanOrEqual(a.y1 + 0.5);
    }
  });

  it('returns empty layout for no nodes or degenerate size', () => {
    expect(computeSankey([], [], OPTS).nodes).toEqual([]);
    expect(computeSankey([{ id: 'a' }], [], { width: 0, height: 300 }).nodes).toEqual([]);
  });

  it('handles a node graph with no links (single column, no throughput)', () => {
    const { nodes: out } = computeSankey([{ id: 'a' }, { id: 'b' }], [], OPTS);
    expect(out).toHaveLength(2);
    for (const nd of out) expect(nd.value).toBe(0);
  });
});
