/**
 * Sankey layout — layer assignment, node sizing, and iterative relaxation
 * to reduce link crossings. Follows the algorithm of d3-sankey (ISC,
 * Copyright 2015-2023 Mike Bostock; see THIRD_PARTY_LICENSES.md), reduced to
 * the pieces we need and typed for our flat node/link inputs.
 *
 * Coordinates are screen-space: x flows left→right by layer, y is the
 * vertical band each node/link occupies. Assumes an acyclic graph; cycles
 * are broken defensively by capping the layer-assignment sweep.
 */

export interface SankeyNodeInput {
  id: string;
  label?: string;
  /** Palette slot (0-7). Defaults to input order. */
  colorIndex?: number;
}

export interface SankeyLinkInput {
  /** Source node id. */
  source: string;
  /** Target node id. */
  target: string;
  value: number;
}

export interface SankeyLayoutNode {
  index: number;
  id: string;
  label: string;
  colorIndex?: number;
  /** Column, 0 = left-most. */
  layer: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  /** max(inflow, outflow) — the node's throughput. */
  value: number;
}

export interface SankeyLayoutLink {
  index: number;
  sourceIndex: number;
  targetIndex: number;
  value: number;
  /** Ribbon thickness in px. */
  width: number;
  /** Center y where the ribbon meets the source node's right edge. */
  sourceY: number;
  /** Center y where the ribbon meets the target node's left edge. */
  targetY: number;
}

export interface SankeyLayout {
  nodes: SankeyLayoutNode[];
  links: SankeyLayoutLink[];
}

export interface SankeyLayoutOptions {
  width: number;
  height: number;
  /** Node rectangle thickness. Default 12. */
  nodeWidth?: number;
  /** Vertical gap between nodes in a column. Default 12. */
  nodePadding?: number;
  /** Relaxation sweeps. Default 6. */
  iterations?: number;
}

interface Link {
  sourceIndex: number;
  targetIndex: number;
  value: number;
}

export function computeSankey(
  nodesIn: readonly SankeyNodeInput[],
  linksIn: readonly SankeyLinkInput[],
  options: SankeyLayoutOptions,
): SankeyLayout {
  const { width, height } = options;
  const nodeWidth = options.nodeWidth ?? 12;
  const nodePadding = options.nodePadding ?? 12;
  const iterations = options.iterations ?? 6;
  const n = nodesIn.length;
  if (n === 0 || width <= 0 || height <= 0) return { nodes: [], links: [] };

  const idToIndex = new Map<string, number>();
  nodesIn.forEach((node, i) => idToIndex.set(node.id, i));

  // Keep only links between distinct, known nodes with a positive value.
  const links: Link[] = [];
  for (const l of linksIn) {
    const s = idToIndex.get(l.source);
    const t = idToIndex.get(l.target);
    if (s === undefined || t === undefined || s === t) continue;
    if (!Number.isFinite(l.value) || l.value <= 0) continue;
    links.push({ sourceIndex: s, targetIndex: t, value: l.value });
  }

  const outLinks: number[][] = nodesIn.map(() => []);
  const inLinks: number[][] = nodesIn.map(() => []);
  links.forEach((l, li) => {
    outLinks[l.sourceIndex].push(li);
    inLinks[l.targetIndex].push(li);
  });

  // Node throughput = max(total in, total out).
  const value = Array.from({ length: n }, () => 0);
  for (let i = 0; i < n; i++) {
    let inSum = 0;
    let outSum = 0;
    for (const li of inLinks[i]) inSum += links[li].value;
    for (const li of outLinks[i]) outSum += links[li].value;
    value[i] = Math.max(inSum, outSum);
  }

  // Layer = longest path from any source. Relax target = max(source + 1),
  // capped at n sweeps so a stray cycle can't loop forever.
  const layer = Array.from({ length: n }, () => 0);
  for (let k = 0; k < n; k++) {
    let changed = false;
    for (const l of links) {
      if (layer[l.targetIndex] < layer[l.sourceIndex] + 1) {
        layer[l.targetIndex] = layer[l.sourceIndex] + 1;
        changed = true;
      }
    }
    if (!changed) break;
  }
  let maxLayer = 0;
  for (let i = 0; i < n; i++) if (layer[i] > maxLayer) maxLayer = layer[i];
  // Pull pure sinks to the last column so flows end flush on the right.
  if (maxLayer > 0) {
    for (let i = 0; i < n; i++) if (outLinks[i].length === 0) layer[i] = maxLayer;
  }

  const columnX = maxLayer > 0 ? (width - nodeWidth) / maxLayer : 0;
  const x0 = Array.from({ length: n }, () => 0);
  const x1 = Array.from({ length: n }, () => 0);
  for (let i = 0; i < n; i++) {
    x0[i] = layer[i] * columnX;
    x1[i] = x0[i] + nodeWidth;
  }

  const columns: number[][] = [];
  for (let i = 0; i < n; i++) (columns[layer[i]] ??= []).push(i);

  // Vertical scale: fit the fullest column, so the tallest stack of nodes +
  // padding exactly spans the height.
  let ky = Infinity;
  for (const col of columns) {
    if (!col) continue;
    let sum = 0;
    for (const i of col) sum += value[i];
    const avail = height - (col.length - 1) * nodePadding;
    if (sum > 0) ky = Math.min(ky, avail / sum);
  }
  if (!Number.isFinite(ky) || ky <= 0) ky = 1;

  const nodeHeight = value.map((v) => Math.max(v * ky, 0));
  const y0 = Array.from({ length: n }, () => 0);
  const y1 = Array.from({ length: n }, () => 0);

  // Seed each column top-to-bottom in input order, then center it.
  for (const col of columns) {
    if (!col) continue;
    let y = 0;
    for (const i of col) {
      y0[i] = y;
      y1[i] = y + nodeHeight[i];
      y += nodeHeight[i] + nodePadding;
    }
    const used = y - nodePadding;
    const offset = (height - used) / 2;
    for (const i of col) {
      y0[i] += offset;
      y1[i] += offset;
    }
  }

  const center = (i: number) => (y0[i] + y1[i]) / 2;

  const resolveCollisions = (col: number[]) => {
    col.sort((a, b) => center(a) - center(b));
    let last = 0;
    for (const i of col) {
      if (y0[i] < last) {
        const d = last - y0[i];
        y0[i] += d;
        y1[i] += d;
      }
      last = y1[i] + nodePadding;
    }
    // Overflowed the bottom — push the tail back up.
    if (last - nodePadding > height) {
      let bottom = height;
      for (let k = col.length - 1; k >= 0; k--) {
        const i = col[k];
        if (y1[i] > bottom) {
          const d = y1[i] - bottom;
          y0[i] -= d;
          y1[i] -= d;
        }
        bottom = y0[i] - nodePadding;
      }
    }
  };

  // Relaxation: nudge each node toward the flow-weighted center of its
  // neighbours, alternating sweep direction, resolving overlaps each pass.
  for (let it = 0; it < iterations; it++) {
    const alpha = 0.9 * 0.99 ** it;
    for (let li = 1; li < columns.length; li++) {
      const col = columns[li];
      if (!col) continue;
      for (const i of col) {
        if (inLinks[i].length === 0) continue;
        let wsum = 0;
        let sum = 0;
        for (const l of inLinks[i]) {
          wsum += links[l].value;
          sum += center(links[l].sourceIndex) * links[l].value;
        }
        if (wsum > 0) {
          const dy = (sum / wsum - center(i)) * alpha;
          y0[i] += dy;
          y1[i] += dy;
        }
      }
      resolveCollisions(col);
    }
    for (let li = columns.length - 2; li >= 0; li--) {
      const col = columns[li];
      if (!col) continue;
      for (const i of col) {
        if (outLinks[i].length === 0) continue;
        let wsum = 0;
        let sum = 0;
        for (const l of outLinks[i]) {
          wsum += links[l].value;
          sum += center(links[l].targetIndex) * links[l].value;
        }
        if (wsum > 0) {
          const dy = (sum / wsum - center(i)) * alpha;
          y0[i] += dy;
          y1[i] += dy;
        }
      }
      resolveCollisions(col);
    }
  }

  // Stack ribbons on each node edge, ordered by the opposite end's center so
  // ribbons fan out without needless crossings.
  const linkWidth = links.map((l) => l.value * ky);
  const sourceY = Array.from({ length: links.length }, () => 0);
  const targetY = Array.from({ length: links.length }, () => 0);
  for (let i = 0; i < n; i++) {
    const outs = outLinks[i]
      .slice()
      .sort((a, b) => center(links[a].targetIndex) - center(links[b].targetIndex));
    let y = y0[i];
    for (const l of outs) {
      sourceY[l] = y + linkWidth[l] / 2;
      y += linkWidth[l];
    }
    const ins = inLinks[i]
      .slice()
      .sort((a, b) => center(links[a].sourceIndex) - center(links[b].sourceIndex));
    y = y0[i];
    for (const l of ins) {
      targetY[l] = y + linkWidth[l] / 2;
      y += linkWidth[l];
    }
  }

  const nodes: SankeyLayoutNode[] = nodesIn.map((node, i) => ({
    index: i,
    id: node.id,
    label: node.label ?? node.id,
    colorIndex: node.colorIndex,
    layer: layer[i],
    x0: x0[i],
    x1: x1[i],
    y0: y0[i],
    y1: y1[i],
    value: value[i],
  }));

  const outLinksResult: SankeyLayoutLink[] = links.map((l, li) => ({
    index: li,
    sourceIndex: l.sourceIndex,
    targetIndex: l.targetIndex,
    value: l.value,
    width: linkWidth[li],
    sourceY: sourceY[li],
    targetY: targetY[li],
  }));

  return { nodes, links: outLinksResult };
}
