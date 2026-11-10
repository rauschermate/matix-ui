import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  validateCartesianData,
  validateCategoricalData,
  validateMatrixData,
  validateSankeyData,
  validateSecondaryValues,
} from './validation';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('chart data validation', () => {
  it('reports unsorted, mixed, non-finite, and misaligned Cartesian data', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    validateCartesianData(
      'AreaChart',
      [
        {
          id: 'primary',
          data: [
            { x: 2, y: 1 },
            { x: 1, y: Number.NaN },
          ],
        },
        { id: 'secondary', data: [{ x: new Date(0), y: 2 }] },
      ],
      true,
    );

    const messages = warning.mock.calls.flat().join(' ');
    expect(messages).toContain('not sorted');
    expect(messages).toContain('non-finite y');
    expect(messages).toContain('mixes x-value types');
    expect(messages).toContain('stacked series require');
  });

  it('reports matrix length/value errors and duplicate categorical ids', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    validateMatrixData(
      'BarChart',
      ['A', 'B'],
      [{ id: 'values', data: [1, Number.POSITIVE_INFINITY, 3] }],
    );
    validateCategoricalData('PieChart', [
      { id: 'same', value: 1 },
      { id: 'same', value: Number.NaN },
    ]);

    const messages = warning.mock.calls.flat().join(' ');
    expect(messages).toContain('3 values for 2 categories');
    expect(messages).toContain('non-finite value');
    expect(messages).toContain('duplicated');
  });

  it('reports invalid Sankey references and self-loops', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    validateSankeyData(
      [{ id: 'a' }, { id: 'b' }],
      [
        { source: 'a', target: 'missing', value: 1 },
        { source: 'a', target: 'a', value: 1 },
      ],
    );
    const messages = warning.mock.calls.flat().join(' ');
    expect(messages).toContain('unknown node');
    expect(messages).toContain('self-loop');
  });

  it('reports non-finite secondary values', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    validateSecondaryValues('Treemap', [{ id: 'invalid', secondaryValue: Number.NaN }]);
    expect(warning).toHaveBeenCalledWith(expect.stringContaining('non-finite secondary value'));
  });

  it('accepts category x values and reports repeats and mixed kinds', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    validateCartesianData(
      'LineChart',
      [
        {
          id: 'months',
          data: [
            { x: 'Mar', y: 1 },
            { x: 'Jan', y: 2 },
          ],
        },
      ],
      false,
    );
    expect(warning).not.toHaveBeenCalled();

    validateCartesianData(
      'LineChart',
      [
        {
          id: 'repeated',
          data: [
            { x: 'Jan', y: 1 },
            { x: 'Jan', y: 2 },
          ],
        },
        { id: 'numeric', data: [{ x: 0, y: 1 }] },
      ],
      false,
    );
    expect(warning).toHaveBeenCalledWith(
      '[Matix LineChart] series "repeated" repeats the x category "Jan" at index 1.',
    );
    expect(warning).toHaveBeenCalledWith(
      '[Matix LineChart] series "numeric" mixes x-value types at index 0.',
    );
  });
});
