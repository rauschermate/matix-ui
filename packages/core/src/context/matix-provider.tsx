import { createContext, useContext, useMemo, type ReactElement, type ReactNode } from 'react';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize } from '@matixui/tokens/typography.stylex';
import { lineHeight } from '@matixui/tokens/typography.stylex';

export type Density = 'compact' | 'regular' | 'comfortable';

interface MatixConfig {
  /**
   * Force animations off regardless of OS preference.
   * Default: undefined (defers to prefers-reduced-motion CSS media query).
   */
  animate?: boolean;
  /**
   * Layout density. Scales spacing, body font sizes, and line heights.
   * - compact: 0.75× spacing, smaller body text — for data-dense UIs
   * - regular: default token values (no override applied)
   * - comfortable: 1.25× spacing, larger body text — for content-focused UIs
   *
   * Default: undefined (uses regular/default token values).
   */
  density?: Density;
}

const MatixContext = createContext<MatixConfig>({});

/** Extract CSS custom property name from a StyleX var reference */
function varName(token: string): string {
  const s = String(token);
  if (s.startsWith('var(')) return s.slice(4, -1);
  return s;
}

const spacingDefaults: Record<string, number> = {
  '0': 0,
  '0.5': 2,
  '1': 4,
  '1.5': 6,
  '2': 8,
  '2.5': 10,
  '3': 12,
  '3.5': 14,
  '4': 16,
  '5': 20,
  '6': 24,
  '7': 28,
  '8': 32,
  '9': 36,
  '10': 40,
  '12': 48,
  '14': 56,
  '16': 64,
  '20': 80,
  '24': 96,
};

const fontSizeDefaults: Record<string, number> = {
  xs: 12,
  sm: 13,
  base: 14,
  md: 15,
  lg: 16,
};

const lineHeightDefaults: Record<string, number> = {
  tight: 1.25,
  snug: 1.375,
  normal: 1.5,
  relaxed: 1.625,
};

function buildDensityStyle(density: 'compact' | 'comfortable'): Record<string, string> {
  const s: Record<string, string> = {};
  const spacingFactor = density === 'compact' ? 0.75 : 1.25;
  const fontFactor = density === 'compact' ? 0.93 : 1.07;
  const lineHeightDelta = density === 'compact' ? -0.05 : 0.1;

  for (const [key, base] of Object.entries(spacingDefaults)) {
    s[varName(spacing[key as keyof typeof spacing] as unknown as string)] =
      `${Math.round(base * spacingFactor)}px`;
  }

  for (const [key, base] of Object.entries(fontSizeDefaults)) {
    s[varName(fontSize[key as keyof typeof fontSize] as unknown as string)] =
      `${Math.round(base * fontFactor)}px`;
  }

  for (const [key, base] of Object.entries(lineHeightDefaults)) {
    s[varName(lineHeight[key as keyof typeof lineHeight] as unknown as string)] = String(
      base + lineHeightDelta,
    );
  }

  return s;
}

// Filled on first use: a module-level call is a side effect that keeps the
// tables and token imports in every bundle that imports useMatixConfig.
const densityStyles: Partial<Record<'compact' | 'comfortable', Record<string, string>>> = {};

function densityStyle(density: 'compact' | 'comfortable'): Record<string, string> {
  return (densityStyles[density] ??= buildDensityStyle(density));
}

export function MatixProvider({
  children,
  animate,
  density,
}: { children: ReactNode } & MatixConfig): ReactElement {
  const config = useMemo(() => ({ animate, density }), [animate, density]);

  const content = <MatixContext.Provider value={config}>{children}</MatixContext.Provider>;

  if (density === 'compact' || density === 'comfortable') {
    return <div style={densityStyle(density)}>{content}</div>;
  }

  return content;
}

export const useMatixConfig = (): MatixConfig => useContext(MatixContext);
