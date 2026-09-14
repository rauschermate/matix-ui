import { describe, expect, it } from 'vitest';
import { estimateTextWidth, plotRect } from './layout';

const Y_GAP = 10;

function gutter(yTickLabels: readonly string[]): number {
  return plotRect({ width: 600, height: 280, showXAxis: true, showYAxis: true, yTickLabels }).left;
}

describe('estimateTextWidth', () => {
  it('charges wide glyphs more than the digits beside them', () => {
    expect(estimateTextWidth('%')).toBeGreaterThan(estimateTextWidth('0'));
    expect(estimateTextWidth('W')).toBeGreaterThan(estimateTextWidth('0'));
    expect(estimateTextWidth('i')).toBeLessThan(estimateTextWidth('0'));
  });

  it('covers the width the browser actually renders', () => {
    // Measured at 12px across the sans stacks the library ships with.
    const measured: Record<string, number> = {
      $30k: 29.2,
      '100%': 31.8,
      '1,250': 30.9,
      '-$30.5k': 45.0,
      '30000': 37.8,
    };
    for (const [label, width] of Object.entries(measured)) {
      expect(estimateTextWidth(label)).toBeGreaterThanOrEqual(width);
    }
  });
});

describe('plotRect', () => {
  it('fits the y gutter to the widest label the formatter wrote', () => {
    // Regression: the gutter was sized from character count against a digit
    // width, so '$30k' overflowed the svg and lost its leading glyph.
    expect(gutter(['$0', '$15k', '$30k'])).toBeGreaterThanOrEqual(
      estimateTextWidth('$30k') + Y_GAP,
    );
  });

  it('sizes to the widest label, not the last one', () => {
    expect(gutter(['$30k', '$0'])).toBe(gutter(['$0', '$30k']));
  });

  it('reserves nothing when the y axis is hidden', () => {
    expect(
      plotRect({
        width: 600,
        height: 280,
        showXAxis: true,
        showYAxis: false,
        yTickLabels: ['$30k'],
      }).left,
    ).toBe(0);
  });

  it('keeps a gutter when there are no labels yet', () => {
    expect(gutter([])).toBeGreaterThan(0);
  });
});
