import type { ChartDatum, ChartSeries, ChartX } from '../core/types';
import type { SankeyLinkInput, SankeyNodeInput } from '../core/sankey';

type MatrixSeries = { id: string; data: readonly (number | null)[] };

const cartesianValidation = new WeakMap<object, number>();
const matrixValidation = new WeakMap<object, WeakSet<object>>();
const categoricalValidation = new WeakSet<object>();
const secondaryValueValidation = new WeakSet<object>();
const sankeyValidation = new WeakMap<object, WeakSet<object>>();

function warn(chart: string, message: string): void {
  if (process.env.NODE_ENV !== 'production') {
    console.warn(`[Matix ${chart}] ${message}`);
  }
}

export function validateCartesianData(
  chart: string,
  series: readonly ChartSeries[],
  aligned: boolean,
  cacheKey: object = series,
): void {
  if (process.env.NODE_ENV === 'production') return;
  const flag = aligned ? 2 : 1;
  const validated = cartesianValidation.get(cacheKey) ?? 0;
  if ((validated & flag) !== 0) return;
  cartesianValidation.set(cacheKey, validated | flag);

  const ids = new Set<string>();
  const firstSeries = series[0];
  let expectedKind: XKind | undefined;
  for (const item of series) {
    if (ids.has(item.id)) warn(chart, `series id "${item.id}" is duplicated.`);
    ids.add(item.id);

    let previousX = -Infinity;
    let seriesKind: XKind | undefined;
    const categories = new Set<string>();
    let warnedKind = false;
    let warnedOrder = false;
    let warnedX = false;
    let warnedY = false;
    for (let index = 0; index < item.data.length; index++) {
      const point = item.data[index];
      const kind = xKind(point.x);
      seriesKind ??= kind;
      expectedKind ??= kind;
      if (!warnedKind && (kind !== seriesKind || kind !== expectedKind)) {
        warn(chart, `series "${item.id}" mixes x-value types at index ${index}.`);
        warnedKind = true;
      }

      if (typeof point.x === 'string') {
        if (categories.has(point.x) && !warnedOrder) {
          warn(chart, `series "${item.id}" repeats the x category "${point.x}" at index ${index}.`);
          warnedOrder = true;
        }
        categories.add(point.x);
      } else {
        const x = point.x instanceof Date ? point.x.getTime() : point.x;
        if (!Number.isFinite(x)) {
          if (!warnedX) warn(chart, `series "${item.id}" has a non-finite x at index ${index}.`);
          warnedX = true;
        } else {
          if (!warnedOrder && x < previousX) {
            warn(chart, `series "${item.id}" is not sorted by ascending x at index ${index}.`);
            warnedOrder = true;
          }
          previousX = x;
        }
      }

      if (point.y != null && !Number.isFinite(point.y) && !warnedY) {
        warn(chart, `series "${item.id}" has a non-finite y at index ${index}; use null for gaps.`);
        warnedY = true;
      }
    }

    if (aligned && firstSeries && item !== firstSeries) {
      if (item.data.length !== firstSeries.data.length) {
        warn(
          chart,
          `series "${item.id}" has ${item.data.length} points; stacked series require ${firstSeries.data.length}.`,
        );
      } else {
        for (let index = 0; index < item.data.length; index++) {
          const expected = comparableX(firstSeries.data[index].x);
          if (comparableX(item.data[index].x) !== expected) {
            warn(chart, `series "${item.id}" is not x-aligned at index ${index}.`);
            break;
          }
        }
      }
    }
  }
}

export function validateMatrixData(
  chart: string,
  categories: readonly string[],
  series: readonly MatrixSeries[],
): void {
  if (process.env.NODE_ENV === 'production') return;
  let categorySets = matrixValidation.get(series);
  if (!categorySets) {
    categorySets = new WeakSet<object>();
    matrixValidation.set(series, categorySets);
  }
  if (categorySets.has(categories)) return;
  categorySets.add(categories);

  const ids = new Set<string>();
  for (const item of series) {
    if (ids.has(item.id)) warn(chart, `series id "${item.id}" is duplicated.`);
    ids.add(item.id);
    if (item.data.length !== categories.length) {
      warn(
        chart,
        `series "${item.id}" has ${item.data.length} values for ${categories.length} categories.`,
      );
    }
    const invalidIndex = item.data.findIndex((value) => value != null && !Number.isFinite(value));
    if (invalidIndex >= 0) {
      warn(chart, `series "${item.id}" has a non-finite value at index ${invalidIndex}.`);
    }
  }
}

export function validateCategoricalData(chart: string, data: readonly ChartDatum[]): void {
  if (process.env.NODE_ENV === 'production') return;
  if (categoricalValidation.has(data)) return;
  categoricalValidation.add(data);

  const ids = new Set<string>();
  for (let index = 0; index < data.length; index++) {
    const datum = data[index];
    if (ids.has(datum.id)) warn(chart, `datum id "${datum.id}" is duplicated.`);
    ids.add(datum.id);
    if (!Number.isFinite(datum.value)) {
      warn(chart, `datum "${datum.id}" has a non-finite value at index ${index}.`);
    }
  }
}

export function validateSecondaryValues(
  chart: string,
  data: readonly { id: string; secondaryValue?: number }[],
): void {
  if (process.env.NODE_ENV === 'production') return;
  if (secondaryValueValidation.has(data)) return;
  secondaryValueValidation.add(data);

  for (let index = 0; index < data.length; index++) {
    const datum = data[index];
    if (datum.secondaryValue != null && !Number.isFinite(datum.secondaryValue)) {
      warn(chart, `datum "${datum.id}" has a non-finite secondary value at index ${index}.`);
    }
  }
}

export function validateSankeyData(
  nodes: readonly SankeyNodeInput[],
  links: readonly SankeyLinkInput[],
): void {
  if (process.env.NODE_ENV === 'production') return;
  let linkSets = sankeyValidation.get(nodes);
  if (!linkSets) {
    linkSets = new WeakSet<object>();
    sankeyValidation.set(nodes, linkSets);
  }
  if (linkSets.has(links)) return;
  linkSets.add(links);

  const ids = new Set<string>();
  for (const node of nodes) {
    if (ids.has(node.id)) warn('Sankey', `node id "${node.id}" is duplicated.`);
    ids.add(node.id);
  }
  for (let index = 0; index < links.length; index++) {
    const link = links[index];
    if (!ids.has(link.source) || !ids.has(link.target)) {
      warn('Sankey', `link at index ${index} references an unknown node.`);
    } else if (link.source === link.target) {
      warn('Sankey', `link at index ${index} is a self-loop and will be skipped.`);
    } else if (!Number.isFinite(link.value)) {
      warn('Sankey', `link at index ${index} has a non-finite value.`);
    }
  }
}

type XKind = 'number' | 'date' | 'category';

function xKind(value: ChartX): XKind {
  if (value instanceof Date) return 'date';
  return typeof value === 'string' ? 'category' : 'number';
}

function comparableX(value: ChartX): number | string {
  return value instanceof Date ? value.getTime() : value;
}
