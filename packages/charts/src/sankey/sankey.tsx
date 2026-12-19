'use client';

import { useMemo } from 'react';
import type { ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { formatChartCategory, formatChartValue } from '../core/format';
import { computeSankey } from '../core/sankey';
import type {
  SankeyLayoutLink,
  SankeyLayoutNode,
  SankeyLinkInput,
  SankeyNodeInput,
} from '../core/sankey';
import type {
  ChartAccessibilityProps,
  ChartFormatters,
  ChartFormattingProps,
  ChartLabels,
  ResponsiveChartSizeProps,
} from '../core/types';
import { chartLabels, rowsAccessibleData, useChartAccessibility } from '../internal/accessibility';
import { fillSlot, resolveColorSlot, strokeSlot, styles } from '../internal/chart.styles';
import { PlotFrame } from '../internal/plot-frame';
import { Tooltip } from '../internal/tooltip';
import { useHoverTarget } from '../internal/use-hover-index';
import { useMeasuredWidth } from '../internal/use-measure';
import { paletteTheme } from '../internal/palette.styles';
import type { ChartPaletteProps } from '../internal/palette.styles';
import { validateSankeyData } from '../internal/validation';
import { styles as localStyles } from './sankey.styles';

// ── Types ──────────────────────────────────────────────────────────

export interface SankeyProps
  extends
    ChartAccessibilityProps,
    ChartFormattingProps,
    ChartPaletteProps,
    ResponsiveChartSizeProps {
  /** Graph nodes. Colors follow node order unless a node sets `colorIndex`. */
  nodes: readonly SankeyNodeInput[];
  /** Directed, weighted flows. Links to unknown nodes / self-loops / non-positive values are dropped. */
  links: readonly SankeyLinkInput[];
  /** SVG height in px. Width is measured from the container. Default 320. */
  height?: number;
  /** Node rectangle thickness in px. Default 12. */
  nodeWidth?: number;
  /** Vertical gap between nodes in a column, px. Default 12. */
  nodePadding?: number;
  /** Node labels beside each rect. Default true. */
  showLabels?: boolean;
  showTooltip?: boolean;
  /** Diagram fades in on mount. Default true. */
  animate?: boolean;
  /** Accessible name. Defaults to the joined node labels. */
  label?: string;
  /** Render `label` as a visible title above the plot. Default false. */
  showLabel?: boolean;
  /** StyleX style override — always wins over internal styles. */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

function sankeyAccessibleData(
  nodes: readonly SankeyNodeInput[],
  links: readonly SankeyLinkInput[],
  caption: string,
  formatters?: ChartFormatters,
  labels?: ChartLabels,
): ReactNode {
  const nodeLabels = new Map(nodes.map((node) => [node.id, node.label ?? node.id]));
  const text = chartLabels(labels);
  return rowsAccessibleData({
    caption,
    columns: [text.source, text.target, text.value],
    labels,
    rows: links
      .filter(
        (link) =>
          nodeLabels.has(link.source) &&
          nodeLabels.has(link.target) &&
          link.source !== link.target &&
          Number.isFinite(link.value) &&
          link.value > 0,
      )
      .map((link, index) => [
        `${formatChartCategory(nodeLabels.get(link.source) ?? link.source, formatters, {
          location: 'accessibility',
          seriesId: link.source,
          index,
        })}:`,
        `${formatChartCategory(nodeLabels.get(link.target) ?? link.target, formatters, {
          location: 'accessibility',
          seriesId: link.target,
          index,
        })}.`,
        `${formatChartValue(link.value, formatters, {
          location: 'accessibility',
          seriesId: link.source,
          index,
        })}.`,
      ]),
  });
}

/**
 * Sankey flow diagram: nodes as thin rects in layered columns, links as
 * value-weighted ribbons. Width is measured from the container; the layout
 * relaxes to reduce crossings. Nodes and ribbons are colored by the source
 * node's series slot.
 */
export function Sankey({
  nodes,
  links,
  width: controlledWidth,
  initialWidth,
  height = 320,
  nodeWidth = 12,
  nodePadding = 12,
  showLabels = true,
  showTooltip = true,
  animate = true,
  label,
  showLabel = false,
  description,
  'aria-describedby': describedBy,
  accessibleData,
  formatters,
  labels,
  palette,
  sx,
}: SankeyProps) {
  validateSankeyData(nodes, links);
  const [ref, width] = useMeasuredWidth<HTMLDivElement>({ width: controlledWidth, initialWidth });
  const fallbackLabel = sankeyAriaLabel(undefined, nodes);
  const accessibility = useChartAccessibility({
    label,
    fallbackLabel,
    showLabel,
    description,
    describedBy,
    accessibleData,
    generatedData: [sankeyAccessibleData, nodes, links, label ?? fallbackLabel, formatters, labels],
  });

  return (
    <div
      ref={ref}
      {...stylex.props(
        styles.container,
        styles.containerHeight(height),
        paletteTheme(palette, nodes.length),
        sx,
      )}
    >
      {accessibility.hasVisibleTitle && (
        <div id={accessibility.titleId} {...stylex.props(styles.title)}>
          {label}
        </div>
      )}
      {width > 0 && (
        <SankeyInner
          width={width}
          height={height}
          nodes={nodes}
          links={links}
          nodeWidth={nodeWidth}
          nodePadding={nodePadding}
          showLabels={showLabels}
          showTooltip={showTooltip}
          animate={animate}
          ariaLabel={accessibility.ariaLabel}
          labelledById={accessibility.labelledById}
          describedById={accessibility.describedById}
          formatters={formatters}
        />
      )}
      {accessibility.content}
    </div>
  );
}

function sankeyAriaLabel(label: string | undefined, nodes: readonly SankeyNodeInput[]): string {
  return label ?? nodes.map((node) => node.label ?? node.id).join(', ');
}

interface SankeyInnerProps {
  width: number;
  height: number;
  nodes: readonly SankeyNodeInput[];
  links: readonly SankeyLinkInput[];
  nodeWidth: number;
  nodePadding: number;
  showLabels: boolean;
  showTooltip: boolean;
  animate: boolean;
  ariaLabel?: string;
  labelledById?: string;
  describedById?: string;
  formatters?: ChartFormatters;
}

/** Horizontal-S cubic ribbon between two node edges. */
function ribbonPath(x0: number, y0: number, x1: number, y1: number): string {
  const xc = (x0 + x1) / 2;
  return `M${r(x0)},${r(y0)}C${r(xc)},${r(y0)},${r(xc)},${r(y1)},${r(x1)},${r(y1)}`;
}

function r(v: number): number {
  return Math.round(v * 100) / 100;
}

function SankeyInner({
  width,
  height,
  nodes,
  links,
  nodeWidth,
  nodePadding,
  showLabels,
  showTooltip,
  animate,
  ariaLabel,
  labelledById,
  describedById,
  formatters,
}: SankeyInnerProps) {
  const layout = useMemo(
    () => computeSankey(nodes, links, { width, height, nodeWidth, nodePadding }),
    [nodes, links, width, height, nodeWidth, nodePadding],
  );

  // Two independent hover targets — a node highlights its rect, a link
  // highlights one ribbon; both drive the tooltip. Encoded as flat ints so
  // useHoverTarget stays a plain number setter: nodes are `i`, links are
  // `NODE_BIAS + i`.
  const NODE_BIAS = 1_000_000;
  const [hover, setHover] = useHoverTarget();

  const nodeByIndex = layout.nodes;
  const hoveredNode = hover != null && hover < NODE_BIAS ? nodeByIndex[hover] : undefined;
  const hoveredLink =
    hover != null && hover >= NODE_BIAS ? layout.links[hover - NODE_BIAS] : undefined;

  return (
    <PlotFrame>
      <svg
        role="img"
        aria-label={ariaLabel}
        aria-labelledby={labelledById}
        aria-describedby={describedById}
        viewBox={`0 0 ${width} ${height}`}
        height={height}
        {...stylex.props(styles.svg)}
        {...(showTooltip ? { onPointerLeave: () => setHover(null) } : {})}
      >
        <g aria-hidden="true" {...stylex.props(animate && styles.fadeEnter)}>
          <g>
            {layout.links.map((link) => {
              const source = nodeByIndex[link.sourceIndex];
              const target = nodeByIndex[link.targetIndex];
              return (
                <path
                  key={link.index}
                  d={ribbonPath(source.x1, link.sourceY, target.x0, link.targetY)}
                  {...(showTooltip
                    ? { onPointerMove: () => setHover(NODE_BIAS + link.index) }
                    : {})}
                  {...stylex.props(
                    localStyles.link,
                    strokeSlot(resolveColorSlot(source, source.index)),
                    localStyles.linkWidth(link.width),
                    hoveredLink?.index === link.index && localStyles.linkActive,
                  )}
                />
              );
            })}
          </g>
          <g>
            {layout.nodes.map((node) => (
              <rect
                key={node.id}
                x={node.x0}
                y={node.y0}
                width={node.x1 - node.x0}
                height={Math.max(0, node.y1 - node.y0)}
                rx={2}
                {...(showTooltip ? { onPointerMove: () => setHover(node.index) } : {})}
                {...stylex.props(localStyles.node, fillSlot(resolveColorSlot(node, node.index)))}
              />
            ))}
          </g>
          {showLabels && (
            <g>
              {layout.nodes.map((node) => {
                const rightHalf = (node.x0 + node.x1) / 2 > width / 2;
                return (
                  <text
                    key={node.id}
                    x={rightHalf ? node.x0 - 6 : node.x1 + 6}
                    y={(node.y0 + node.y1) / 2}
                    dy="0.32em"
                    textAnchor={rightHalf ? 'end' : 'start'}
                    {...stylex.props(localStyles.nodeLabel)}
                  >
                    {formatChartCategory(node.label, formatters, {
                      location: 'label',
                      seriesId: node.id,
                      index: node.index,
                    })}
                  </text>
                );
              })}
            </g>
          )}
        </g>
      </svg>
      {showTooltip && hoveredNode && (
        <Tooltip
          x={(hoveredNode.x0 + hoveredNode.x1) / 2}
          y={(hoveredNode.y0 + hoveredNode.y1) / 2}
          containerWidth={width}
          rows={[
            {
              seriesIndex: hoveredNode.index,
              colorIndex: resolveColorSlot(hoveredNode, hoveredNode.index),
              label: formatChartCategory(hoveredNode.label, formatters, {
                location: 'tooltip',
                seriesId: hoveredNode.id,
                index: hoveredNode.index,
              }),
              value: formatChartValue(hoveredNode.value, formatters, {
                location: 'tooltip',
                seriesId: hoveredNode.id,
                index: hoveredNode.index,
              }),
            },
          ]}
        />
      )}
      {showTooltip && hoveredLink && (
        <LinkTooltip link={hoveredLink} nodes={nodeByIndex} width={width} formatters={formatters} />
      )}
    </PlotFrame>
  );
}

function LinkTooltip({
  link,
  nodes,
  width,
  formatters,
}: {
  link: SankeyLayoutLink;
  nodes: readonly SankeyLayoutNode[];
  width: number;
  formatters?: ChartFormatters;
}) {
  const source = nodes[link.sourceIndex];
  const target = nodes[link.targetIndex];
  return (
    <Tooltip
      x={(source.x1 + target.x0) / 2}
      y={(link.sourceY + link.targetY) / 2}
      containerWidth={width}
      rows={[
        {
          seriesIndex: link.sourceIndex,
          colorIndex: resolveColorSlot(source, source.index),
          label: `${formatChartCategory(source.label, formatters, {
            location: 'tooltip',
            seriesId: source.id,
            index: source.index,
          })} → ${formatChartCategory(target.label, formatters, {
            location: 'tooltip',
            seriesId: target.id,
            index: target.index,
          })}`,
          value: formatChartValue(link.value, formatters, {
            location: 'tooltip',
            seriesId: source.id,
            index: link.index,
          }),
        },
      ]}
    />
  );
}
