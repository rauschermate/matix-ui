/**
 * Squarified treemap layout (Bruls, Huizing & van Wijk 2000) — the same
 * algorithm behind d3-hierarchy's squarify tiling (ISC, Copyright 2010-2023
 * Mike Bostock; see THIRD_PARTY_LICENSES.md). Greedily fills rows along the
 * shorter side of the remaining rectangle, closing a row as soon as adding
 * the next item would worsen its worst aspect ratio.
 */

export interface TreemapRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Item {
  /** Screen area assigned to this value. */
  area: number;
  /** Position in the caller's `values` array. */
  index: number;
}

/** Worst (furthest from 1) aspect ratio a row would have at strip side `side`. */
function worstRatio(row: readonly Item[], side: number): number {
  let sum = 0;
  let min = Infinity;
  let max = 0;
  for (const item of row) {
    sum += item.area;
    if (item.area < min) min = item.area;
    if (item.area > max) max = item.area;
  }
  const s2 = sum * sum;
  const side2 = side * side;
  return Math.max((side2 * max) / s2, s2 / (side2 * min));
}

/**
 * Lay `values` out inside `bounds`. Returns one rect per input value, in
 * input order; non-positive / non-finite values get a zero rect. Values are
 * placed in descending size order internally (the canonical squarified
 * look), but colors and identity stay with the caller's indices.
 */
export function treemapLayout(values: readonly number[], bounds: TreemapRect): TreemapRect[] {
  const result: TreemapRect[] = values.map(() => ({ x: 0, y: 0, width: 0, height: 0 }));

  const positive: Array<{ value: number; index: number }> = [];
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (Number.isFinite(v) && v > 0) positive.push({ value: v, index: i });
  }
  const total = positive.reduce((sum, d) => sum + d.value, 0);
  if (total <= 0 || bounds.width <= 0 || bounds.height <= 0) return result;

  const scale = (bounds.width * bounds.height) / total;
  const items: Item[] = positive
    .slice()
    .sort((a, b) => b.value - a.value)
    .map((d) => ({ area: d.value * scale, index: d.index }));

  let { x, y, width, height } = bounds;
  let row: Item[] = [];

  const placeRow = () => {
    let rowArea = 0;
    for (const item of row) rowArea += item.area;
    if (rowArea <= 0) return;
    if (width >= height) {
      // Wide remainder → the row is a vertical strip on the left.
      const stripWidth = rowArea / height;
      let cy = y;
      for (const item of row) {
        const h = item.area / stripWidth;
        result[item.index] = { x, y: cy, width: stripWidth, height: h };
        cy += h;
      }
      x += stripWidth;
      width -= stripWidth;
    } else {
      // Tall remainder → the row is a horizontal strip on top.
      const stripHeight = rowArea / width;
      let cx = x;
      for (const item of row) {
        const w = item.area / stripHeight;
        result[item.index] = { x: cx, y, width: w, height: stripHeight };
        cx += w;
      }
      y += stripHeight;
      height -= stripHeight;
    }
  };

  for (const item of items) {
    const side = Math.min(width, height);
    if (row.length === 0 || worstRatio([...row, item], side) <= worstRatio(row, side)) {
      row.push(item);
    } else {
      placeRow();
      row = [item];
    }
  }
  placeRow();

  return result;
}
