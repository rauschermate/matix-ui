import { describe, test } from 'vitest';
import { computeSankey } from './sankey';
import type { SankeyLinkInput, SankeyNodeInput } from './sankey';
import { treemapLayout } from './treemap';

const SANKEY_LAYERS = 8;
const SANKEY_NODES_PER_LAYER = 16;
const sankeyNodes: SankeyNodeInput[] = Array.from(
  { length: SANKEY_LAYERS * SANKEY_NODES_PER_LAYER },
  (_, index) => ({ id: `node-${index}` }),
);
const sankeyLinks: SankeyLinkInput[] = [];
for (let layer = 0; layer < SANKEY_LAYERS - 1; layer++) {
  for (let index = 0; index < SANKEY_NODES_PER_LAYER; index++) {
    const source = layer * SANKEY_NODES_PER_LAYER + index;
    const nextLayer = (layer + 1) * SANKEY_NODES_PER_LAYER;
    sankeyLinks.push({
      source: `node-${source}`,
      target: `node-${nextLayer + index}`,
      value: 5 + ((source * 17) % 23),
    });
    sankeyLinks.push({
      source: `node-${source}`,
      target: `node-${nextLayer + ((index + 3) % SANKEY_NODES_PER_LAYER)}`,
      value: 3 + ((source * 11) % 13),
    });
  }
}

const treemapValues = Array.from({ length: 1_000 }, (_, index) =>
  Math.max(1, Math.round(10_000 / (index + 17)) + ((index * 31) % 19)),
);

describe('Chart layout algorithms', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('lays out a 128-node, 224-link Sankey with six relaxation sweeps', () => {
        computeSankey(sankeyNodes, sankeyLinks, {
          width: 1_200,
          height: 720,
          nodeWidth: 12,
          nodePadding: 8,
          iterations: 6,
        });
      }),
      bench('lays out a 1,000-item treemap', () => {
        treemapLayout(treemapValues, { x: 0, y: 0, width: 1_200, height: 720 });
      }),
    );
  });
});
