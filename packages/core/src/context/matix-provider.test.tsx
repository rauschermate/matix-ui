import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, lineHeight } from '@matixui/tokens/typography.stylex';
import { MatixProvider, useMatixConfig, type Density } from './matix-provider';

function cssVar(token: unknown): string {
  return String(token).replace(/^var\((.*)\)$/, '$1');
}

function Probe() {
  const { density } = useMatixConfig();
  return <span data-density={density ?? 'none'} />;
}

function renderWith(density: Density | undefined) {
  return render(
    <MatixProvider density={density}>
      <Probe />
    </MatixProvider>,
  ).container;
}

function inlineVars(el: HTMLElement): [string, string][] {
  const out: [string, string][] = [];
  for (let i = 0; i < el.style.length; i++) {
    const name = el.style.item(i);
    out.push([name, el.style.getPropertyValue(name)]);
  }
  return out;
}

// Object.entries order (integer keys first) is the order of the style attribute.
function expectedVars(
  spacingPx: Record<string, number>,
  fontPx: Record<'xs' | 'sm' | 'base' | 'md' | 'lg', number>,
  leading: Record<'tight' | 'snug' | 'normal' | 'relaxed', string>,
): [string, string][] {
  return [
    ...Object.entries(spacingPx).map(([key, px]): [string, string] => [
      cssVar(spacing[key as keyof typeof spacing]),
      `${px}px`,
    ]),
    ...Object.entries(fontPx).map(([key, px]): [string, string] => [
      cssVar(fontSize[key as keyof typeof fontSize]),
      `${px}px`,
    ]),
    ...Object.entries(leading).map(([key, value]): [string, string] => [
      cssVar(lineHeight[key as keyof typeof lineHeight]),
      value,
    ]),
  ];
}

describe('MatixProvider density', () => {
  it('renders no wrapper for regular and undefined', () => {
    for (const density of ['regular', undefined] as const) {
      const container = renderWith(density);
      expect(container.innerHTML).toBe(`<span data-density="${density ?? 'none'}"></span>`);
    }
  });

  it('sets the compact values on a wrapper div', () => {
    const wrapper = renderWith('compact').firstElementChild as HTMLElement;
    expect(wrapper.tagName).toBe('DIV');
    expect(wrapper.innerHTML).toBe('<span data-density="compact"></span>');
    const vars = inlineVars(wrapper);
    expect(new Set(vars.map(([name]) => name)).size).toBe(29);
    expect(vars).toEqual(
      expectedVars(
        {
          '0': 0,
          '0.5': 2,
          '1': 3,
          '1.5': 5,
          '2': 6,
          '2.5': 8,
          '3': 9,
          '3.5': 11,
          '4': 12,
          '5': 15,
          '6': 18,
          '7': 21,
          '8': 24,
          '9': 27,
          '10': 30,
          '12': 36,
          '14': 42,
          '16': 48,
          '20': 60,
          '24': 72,
        },
        { xs: 11, sm: 12, base: 13, md: 14, lg: 15 },
        { tight: '1.2', snug: '1.325', normal: '1.45', relaxed: '1.575' },
      ),
    );
  });

  it('sets the comfortable values on a wrapper div', () => {
    const wrapper = renderWith('comfortable').firstElementChild as HTMLElement;
    expect(wrapper.tagName).toBe('DIV');
    expect(wrapper.innerHTML).toBe('<span data-density="comfortable"></span>');
    const vars = inlineVars(wrapper);
    expect(new Set(vars.map(([name]) => name)).size).toBe(29);
    expect(vars).toEqual(
      expectedVars(
        {
          '0': 0,
          '0.5': 3,
          '1': 5,
          '1.5': 8,
          '2': 10,
          '2.5': 13,
          '3': 15,
          '3.5': 18,
          '4': 20,
          '5': 25,
          '6': 30,
          '7': 35,
          '8': 40,
          '9': 45,
          '10': 50,
          '12': 60,
          '14': 70,
          '16': 80,
          '20': 100,
          '24': 120,
        },
        { xs: 13, sm: 14, base: 15, md: 16, lg: 17 },
        { tight: '1.35', snug: '1.475', normal: '1.6', relaxed: '1.725' },
      ),
    );
  });

  it('keeps the style attribute identical across renders', () => {
    for (const density of ['compact', 'comfortable'] as const) {
      const first = renderWith(density).innerHTML;
      expect(renderWith(density).innerHTML).toBe(first);
    }
  });
});
