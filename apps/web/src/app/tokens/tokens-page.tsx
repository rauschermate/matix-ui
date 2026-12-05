'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Card } from '@matixui/components/card';
import { Code } from '@matixui/components/code';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { shadows } from '@matixui/tokens/shadows.stylex';
import { surface } from '@matixui/tokens/surface.stylex';
import {
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  fontFamily,
} from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { zIndex } from '@matixui/tokens/z-index.stylex';

function varName(token: string): string {
  const s = String(token);
  return s.startsWith('var(') ? s.slice(4, -1) : s;
}

let canvasContext: CanvasRenderingContext2D | null | undefined;

// A token's declared value can be a formula — color-mix(), oklch(from …) — and
// the computed color is whatever space the browser keeps it in (oklab, rgb).
// Painting one pixel turns any of them into sRGB bytes.
function colorHex(cssRef: string): string {
  const probe = document.createElement('span');
  probe.style.color = cssRef;
  document.body.append(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();

  canvasContext ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!canvasContext) return computed;
  canvasContext.clearRect(0, 0, 1, 1);
  canvasContext.fillStyle = computed;
  canvasContext.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = canvasContext.getImageData(0, 0, 1, 1).data;
  const bytes = a === 255 ? [r, g, b] : [r, g, b, a];
  return '#' + bytes.map((n) => n.toString(16).padStart(2, '0')).join('');
}

function useResolved(cssRef: string, format: 'raw' | 'hex' = 'raw'): string {
  const [value, setValue] = useState('');
  useEffect(() => {
    const name = varName(cssRef);
    const read = () =>
      setValue(
        format === 'hex'
          ? colorHex(cssRef)
          : getComputedStyle(document.documentElement).getPropertyValue(name).trim(),
      );
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-appearance', 'style', 'class'],
    });
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    mql.addEventListener('change', read);
    return () => {
      observer.disconnect();
      mql.removeEventListener('change', read);
    };
  }, [cssRef, format]);
  return value;
}

function isLightColor(value: string): boolean {
  if (!value) return true;
  if (value.startsWith('#')) {
    const hex =
      value.length === 4
        ? '#' + value[1] + value[1] + value[2] + value[2] + value[3] + value[3]
        : value;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 > 150;
  }
  const m = value.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const parts = m[1].split(',').map((p) => parseFloat(p.trim()));
    const [r, g, b] = parts;
    return (r * 299 + g * 587 + b * 114) / 1000 > 150;
  }
  return true;
}

// ─── Color cards ───────────────────────────────────────────────────────────

interface ColorItem {
  name: string;
  ref: string;
  cssVar: string;
}

function ColorSwatch({ item }: { item: ColorItem }) {
  const value = useResolved(item.cssVar, 'hex');
  const text = isLightColor(value) ? '#09090b' : '#fafafa';
  return (
    <Card>
      <div
        className="color-card-swatch color-card-swatch-single"
        style={{ background: item.cssVar, color: text }}
      >
        <span className="color-card-hex">{value || '—'}</span>
      </div>
      <div className="color-card-info">
        <span className="color-card-name">{item.name}</span>
        <span className="color-card-ref">{item.ref}</span>
      </div>
    </Card>
  );
}

interface ColorSubgroup {
  title: string;
  items: ColorItem[];
}

type ColorGroup =
  | { title: string; description: string; items: ColorItem[] }
  | { title: string; description: string; subgroups: ColorSubgroup[] };

const COLOR_GROUPS: ColorGroup[] = [
  {
    title: 'Backgrounds',
    description: 'Surface colors for layering content.',
    items: [
      { name: 'Base', ref: 'colors.bgBase', cssVar: colors.bgBase as unknown as string },
      { name: 'Subtle', ref: 'colors.bgSubtle', cssVar: colors.bgSubtle as unknown as string },
      { name: 'Muted', ref: 'colors.bgMuted', cssVar: colors.bgMuted as unknown as string },
      { name: 'Inverse', ref: 'colors.bgInverse', cssVar: colors.bgInverse as unknown as string },
    ],
  },
  {
    title: 'Foregrounds',
    description: 'Text and icon colors with accessible contrast.',
    items: [
      { name: 'Base', ref: 'colors.fgBase', cssVar: colors.fgBase as unknown as string },
      { name: 'Subtle', ref: 'colors.fgSubtle', cssVar: colors.fgSubtle as unknown as string },
      { name: 'Muted', ref: 'colors.fgMuted', cssVar: colors.fgMuted as unknown as string },
      { name: 'Inverse', ref: 'colors.fgInverse', cssVar: colors.fgInverse as unknown as string },
    ],
  },
  {
    title: 'Primary',
    description: 'Primary interactive color for buttons, links, and focus rings.',
    items: [
      { name: 'Default', ref: 'colors.primary', cssVar: colors.primary as unknown as string },
      {
        name: 'Foreground',
        ref: 'colors.onPrimary',
        cssVar: colors.onPrimary as unknown as string,
      },
      {
        name: 'Hover',
        ref: 'colors.primaryHover',
        cssVar: colors.primaryHover as unknown as string,
      },
      {
        name: 'Active',
        ref: 'colors.primaryActive',
        cssVar: colors.primaryActive as unknown as string,
      },
    ],
  },
  {
    title: 'Semantic',
    description: 'Communicates status — destructive, success, warning, info.',
    subgroups: [
      {
        title: 'Destructive',
        items: [
          {
            name: 'Default',
            ref: 'colors.destructive',
            cssVar: colors.destructive as unknown as string,
          },
          {
            name: 'Foreground',
            ref: 'colors.onDestructive',
            cssVar: colors.onDestructive as unknown as string,
          },
          {
            name: 'Background',
            ref: 'colors.destructiveBg',
            cssVar: colors.destructiveBg as unknown as string,
          },
        ],
      },
      {
        title: 'Success',
        items: [
          { name: 'Default', ref: 'colors.success', cssVar: colors.success as unknown as string },
          {
            name: 'Background',
            ref: 'colors.successBg',
            cssVar: colors.successBg as unknown as string,
          },
        ],
      },
      {
        title: 'Warning',
        items: [
          { name: 'Default', ref: 'colors.warning', cssVar: colors.warning as unknown as string },
          {
            name: 'Background',
            ref: 'colors.warningBg',
            cssVar: colors.warningBg as unknown as string,
          },
        ],
      },
      {
        title: 'Info',
        items: [
          { name: 'Default', ref: 'colors.info', cssVar: colors.info as unknown as string },
          { name: 'Background', ref: 'colors.infoBg', cssVar: colors.infoBg as unknown as string },
        ],
      },
    ],
  },
  {
    title: 'Borders',
    description: 'Dividers, outlines, and focus indicators.',
    items: [
      { name: 'Default', ref: 'colors.border', cssVar: colors.border as unknown as string },
      {
        name: 'Subtle',
        ref: 'colors.borderSubtle',
        cssVar: colors.borderSubtle as unknown as string,
      },
      {
        name: 'Strong',
        ref: 'colors.borderStrong',
        cssVar: colors.borderStrong as unknown as string,
      },
      { name: 'Focus', ref: 'colors.borderFocus', cssVar: colors.borderFocus as unknown as string },
    ],
  },
  {
    title: 'Overlays',
    description: 'Backdrop scrim used behind modals and drawers.',
    items: [
      { name: 'Overlay', ref: 'colors.overlay', cssVar: colors.overlay as unknown as string },
    ],
  },
];

// ─── Generic token card ────────────────────────────────────────────────────

interface TokenCardProps {
  name: string;
  reference: string;
  cssVar: string;
  visual: ReactNode;
  isColor?: boolean;
}

function TokenCard({ name, reference, cssVar, visual, isColor }: TokenCardProps) {
  const value = useResolved(cssVar, isColor ? 'hex' : 'raw');
  return (
    <Card>
      <div className="token-card-visual">{visual}</div>
      <div className="token-card-info">
        <div className="token-card-meta">
          <span className="token-card-name">{name}</span>
          <Code size="sm">{value || '—'}</Code>
        </div>
        <span className="token-card-ref">{reference}</span>
      </div>
    </Card>
  );
}

// ─── Spacing ───────────────────────────────────────────────────────────────

const SPACING_KEYS = [
  '0',
  '0.5',
  '1',
  '1.5',
  '2',
  '2.5',
  '3',
  '3.5',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '12',
  '14',
  '16',
  '20',
  '24',
] as const;

function SpacingVisual({ cssVar }: { cssVar: string }) {
  return (
    <div className="token-spacing-gauge">
      <span className="token-spacing-line" />
      <span className="token-spacing-stripes" style={{ width: cssVar }} />
      <span className="token-spacing-line" />
    </div>
  );
}

// ─── Radii ─────────────────────────────────────────────────────────────────

const RADII_KEYS = ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', 'full'] as const;

function RadiiVisual({ cssVar }: { cssVar: string }) {
  return <div className="token-radii-corner" style={{ borderTopLeftRadius: cssVar }} />;
}

// ─── Typography ────────────────────────────────────────────────────────────

const FONT_SIZE_KEYS = ['xs', 'sm', 'base', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'] as const;

function FontSizeVisual({ cssVar }: { cssVar: string }) {
  return (
    <span className="token-fontsize-sample" style={{ fontSize: cssVar }}>
      Aa
    </span>
  );
}

const FONT_WEIGHT_KEYS = ['normal', 'medium', 'semibold', 'bold'] as const;

function FontWeightVisual({ cssVar }: { cssVar: string }) {
  return (
    <span className="token-fontweight-sample" style={{ fontWeight: cssVar }}>
      Aa
    </span>
  );
}

const LINE_HEIGHT_KEYS = ['none', 'tight', 'snug', 'normal', 'relaxed'] as const;

function LineHeightVisual({ cssVar }: { cssVar: string }) {
  return (
    <p className="token-lineheight-sample" style={{ lineHeight: cssVar }}>
      The quick brown fox jumps over the lazy dog
    </p>
  );
}

const LETTER_SPACING_KEYS = ['tight', 'normal', 'wide'] as const;

function LetterSpacingVisual({ cssVar }: { cssVar: string }) {
  return (
    <span className="token-letterspacing-sample" style={{ letterSpacing: cssVar }}>
      TRACKING
    </span>
  );
}

const FONT_FAMILY_KEYS = ['sans', 'mono'] as const;

function FontFamilyVisual({ cssVar }: { cssVar: string }) {
  return (
    <span className="token-fontfamily-sample" style={{ fontFamily: cssVar }}>
      Aa Bb 1234
    </span>
  );
}

// ─── Shadows ───────────────────────────────────────────────────────────────

const SHADOW_KEYS = ['xs', 'sm', 'md', 'lg', 'xl', 'ring', 'ringDestructive'] as const;

function ShadowVisual({ cssVar }: { cssVar: string }) {
  return <div className="token-shadow-box" style={{ boxShadow: cssVar }} />;
}

// ─── Motion ────────────────────────────────────────────────────────────────

const DURATION_KEYS = [
  'durationInstant',
  'durationFast',
  'durationNormal',
  'durationModerate',
  'durationSlow',
  'durationLazy',
] as const;

function DurationVisual({ cssVar }: { cssVar: string }) {
  return (
    <div className="token-motion-track">
      <div className="token-motion-dot" style={{ animationDuration: cssVar }} />
    </div>
  );
}

const EASING_KEYS = [
  'easingEnter',
  'easingExit',
  'easingDefault',
  'easingSpring',
  'easingIOS',
] as const;

function EasingVisual({ cssVar }: { cssVar: string }) {
  return (
    <div className="token-motion-track">
      <div
        className="token-motion-dot"
        style={{ animationTimingFunction: cssVar, animationDuration: '1200ms' }}
      />
    </div>
  );
}

// ─── Surface ───────────────────────────────────────────────────────────────

function SurfaceColorVisual({ cssVar }: { cssVar: string }) {
  return <div className="token-surface-color" style={{ backgroundColor: cssVar }} />;
}

function SurfaceBlurVisual({ cssVar }: { cssVar: string }) {
  return (
    <div className="token-surface-blur">
      <div className="token-surface-blur-bg" />
      <div
        className="token-surface-blur-overlay"
        style={{ backdropFilter: cssVar, WebkitBackdropFilter: cssVar }}
      />
    </div>
  );
}

function SurfaceBorderWidthVisual({ cssVar }: { cssVar: string }) {
  return <div className="token-surface-borderwidth" style={{ borderWidth: cssVar }} />;
}

function SurfaceShadowVisual({ cssVar }: { cssVar: string }) {
  return <div className="token-surface-shadow" style={{ boxShadow: cssVar }} />;
}

// ─── Z-index ───────────────────────────────────────────────────────────────

const ZINDEX_KEYS = [
  'base',
  'raised',
  'dropdown',
  'sticky',
  'overlay',
  'modal',
  'popover',
  'tooltip',
  'toast',
] as const;

function ZIndexVisual({ cssVar }: { cssVar: string }) {
  const value = useResolved(cssVar);
  return (
    <div className="token-zindex-stack">
      <span className="token-zindex-card token-zindex-card-back" />
      <span className="token-zindex-card token-zindex-card-mid" />
      <span className="token-zindex-card token-zindex-card-front">{value || '—'}</span>
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────

export function TokensPage() {
  return (
    <main id="main" className="tokens-page">
      <header className="tokens-header">
        <h1>Design Tokens</h1>
        <p>
          Every token in matix/ui — resolved live for the active theme. Switch the theme or
          appearance from the top bar to see values update.
        </p>
      </header>

      <div className="tokens-supersections">
        {/* ── Colors ────────────────────────────────────────────────────── */}
        <section className="tokens-supersection">
          <header className="tokens-supersection-header">
            <h2>Colors</h2>
            <p>Backgrounds, foregrounds, primary, semantic states, borders, and overlays.</p>
          </header>
          <div className="tokens-sections">
            {COLOR_GROUPS.map((group) => (
              <section key={group.title} className="tokens-section">
                <div className="tokens-section-header">
                  <h3>{group.title}</h3>
                  <p>{group.description}</p>
                </div>
                {'subgroups' in group ? (
                  <div className="colors-subgroups">
                    {group.subgroups.map((sub) => (
                      <div key={sub.title} className="colors-subgroup">
                        <h4 className="colors-subgroup-label">{sub.title}</h4>
                        <div className="colors-grid">
                          {sub.items.map((item) => (
                            <ColorSwatch key={item.ref} item={item} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="colors-grid">
                    {group.items.map((item) => (
                      <ColorSwatch key={item.ref} item={item} />
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        </section>

        {/* ── Layout ────────────────────────────────────────────────────── */}
        <section className="tokens-supersection">
          <header className="tokens-supersection-header">
            <h2>Layout</h2>
            <p>Spatial primitives — spacing scale and corner radii.</p>
          </header>
          <div className="tokens-sections">
            <section className="tokens-section">
              <div className="tokens-section-header">
                <h3>Spacing</h3>
                <p>Padding, gap, and margin scale used by every component.</p>
              </div>
              <div className="tokens-grid">
                {SPACING_KEYS.map((k) => (
                  <TokenCard
                    key={k}
                    name={k}
                    reference={`spacing.${k}`}
                    cssVar={spacing[k] as unknown as string}
                    visual={<SpacingVisual cssVar={spacing[k] as unknown as string} />}
                  />
                ))}
              </div>
            </section>

            <section className="tokens-section">
              <div className="tokens-section-header">
                <h3>Radii</h3>
                <p>Border-radius scale — sm/md for controls, lg+ for surfaces.</p>
              </div>
              <div className="tokens-grid">
                {RADII_KEYS.map((k) => (
                  <TokenCard
                    key={k}
                    name={k}
                    reference={`radii.${k}`}
                    cssVar={radii[k] as unknown as string}
                    visual={<RadiiVisual cssVar={radii[k] as unknown as string} />}
                  />
                ))}
              </div>
            </section>
          </div>
        </section>

        {/* ── Typography ────────────────────────────────────────────────── */}
        <section className="tokens-supersection">
          <header className="tokens-supersection-header">
            <h2>Typography</h2>
            <p>Type scale, weights, leading, tracking, and font stacks.</p>
          </header>
          <div className="tokens-sections">
            <section className="tokens-section">
              <div className="tokens-section-header">
                <h3>Font size</h3>
                <p>Type scale — base 14px (compact UI), grows to 36px display.</p>
              </div>
              <div className="tokens-grid">
                {FONT_SIZE_KEYS.map((k) => (
                  <TokenCard
                    key={k}
                    name={k}
                    reference={`fontSize.${k}`}
                    cssVar={fontSize[k] as unknown as string}
                    visual={<FontSizeVisual cssVar={fontSize[k] as unknown as string} />}
                  />
                ))}
              </div>
            </section>

            <section className="tokens-section">
              <div className="tokens-section-header">
                <h3>Font weight</h3>
                <p>Four-step weight scale — prefer weight over size for emphasis.</p>
              </div>
              <div className="tokens-grid">
                {FONT_WEIGHT_KEYS.map((k) => (
                  <TokenCard
                    key={k}
                    name={k}
                    reference={`fontWeight.${k}`}
                    cssVar={fontWeight[k] as unknown as string}
                    visual={<FontWeightVisual cssVar={fontWeight[k] as unknown as string} />}
                  />
                ))}
              </div>
            </section>

            <section className="tokens-section">
              <div className="tokens-section-header">
                <h3>Line height</h3>
                <p>Leading scale — tight for headings, relaxed for long-form.</p>
              </div>
              <div className="tokens-grid">
                {LINE_HEIGHT_KEYS.map((k) => (
                  <TokenCard
                    key={k}
                    name={k}
                    reference={`lineHeight.${k}`}
                    cssVar={lineHeight[k] as unknown as string}
                    visual={<LineHeightVisual cssVar={lineHeight[k] as unknown as string} />}
                  />
                ))}
              </div>
            </section>

            <section className="tokens-section">
              <div className="tokens-section-header">
                <h3>Letter spacing</h3>
                <p>Tracking — tighten large headings, loosen all-caps labels.</p>
              </div>
              <div className="tokens-grid">
                {LETTER_SPACING_KEYS.map((k) => (
                  <TokenCard
                    key={k}
                    name={k}
                    reference={`letterSpacing.${k}`}
                    cssVar={letterSpacing[k] as unknown as string}
                    visual={<LetterSpacingVisual cssVar={letterSpacing[k] as unknown as string} />}
                  />
                ))}
              </div>
            </section>

            <section className="tokens-section">
              <div className="tokens-section-header">
                <h3>Font family</h3>
                <p>System UI stacks — zero font download, native OS feel.</p>
              </div>
              <div className="tokens-grid">
                {FONT_FAMILY_KEYS.map((k) => (
                  <TokenCard
                    key={k}
                    name={k}
                    reference={`fontFamily.${k}`}
                    cssVar={fontFamily[k] as unknown as string}
                    visual={<FontFamilyVisual cssVar={fontFamily[k] as unknown as string} />}
                  />
                ))}
              </div>
            </section>
          </div>
        </section>

        {/* ── Elevation ─────────────────────────────────────────────────── */}
        <section className="tokens-supersection">
          <header className="tokens-supersection-header">
            <h2>Elevation</h2>
            <p>
              Visual depth — surfaces, shadows, and stacking order. Surface tokens drive elevated
              panels (Card, Dialog, Popover, Menu, Toast) and are the primary theming hook for
              Liquid Glass and Claymorphic looks.
            </p>
          </header>
          <div className="tokens-sections">
            <section className="tokens-section">
              <div className="tokens-section-header">
                <h3>Surface</h3>
                <p>Background, blur, border, and inner glow for elevated surface components.</p>
              </div>
              <div className="tokens-grid">
                <TokenCard
                  name="bg"
                  reference="surface.bg"
                  cssVar={surface.bg as unknown as string}
                  isColor
                  visual={<SurfaceColorVisual cssVar={surface.bg as unknown as string} />}
                />
                <TokenCard
                  name="bgSubtle"
                  reference="surface.bgSubtle"
                  cssVar={surface.bgSubtle as unknown as string}
                  isColor
                  visual={<SurfaceColorVisual cssVar={surface.bgSubtle as unknown as string} />}
                />
                <TokenCard
                  name="blur"
                  reference="surface.blur"
                  cssVar={surface.blur as unknown as string}
                  visual={<SurfaceBlurVisual cssVar={surface.blur as unknown as string} />}
                />
                <TokenCard
                  name="borderColor"
                  reference="surface.borderColor"
                  cssVar={surface.borderColor as unknown as string}
                  visual={<SurfaceColorVisual cssVar={surface.borderColor as unknown as string} />}
                />
                <TokenCard
                  name="borderWidth"
                  reference="surface.borderWidth"
                  cssVar={surface.borderWidth as unknown as string}
                  visual={
                    <SurfaceBorderWidthVisual cssVar={surface.borderWidth as unknown as string} />
                  }
                />
                <TokenCard
                  name="shadow"
                  reference="surface.shadow"
                  cssVar={surface.shadow as unknown as string}
                  visual={<SurfaceShadowVisual cssVar={surface.shadow as unknown as string} />}
                />
                <TokenCard
                  name="innerGlow"
                  reference="surface.innerGlow"
                  cssVar={surface.innerGlow as unknown as string}
                  visual={<SurfaceShadowVisual cssVar={surface.innerGlow as unknown as string} />}
                />
              </div>
            </section>

            <section className="tokens-section">
              <div className="tokens-section-header">
                <h3>Shadows</h3>
                <p>Elevation scale — xs for cards, xl for modals. Plus focus rings.</p>
              </div>
              <div className="tokens-grid">
                {SHADOW_KEYS.map((k) => (
                  <TokenCard
                    key={k}
                    name={k}
                    reference={`shadows.${k}`}
                    cssVar={shadows[k] as unknown as string}
                    visual={<ShadowVisual cssVar={shadows[k] as unknown as string} />}
                  />
                ))}
              </div>
            </section>

            <section className="tokens-section">
              <div className="tokens-section-header">
                <h3>Z-index</h3>
                <p>Stacking layers — gap of 100 between each for safe customisation.</p>
              </div>
              <div className="tokens-grid">
                {ZINDEX_KEYS.map((k) => (
                  <TokenCard
                    key={k}
                    name={k}
                    reference={`zIndex.${k}`}
                    cssVar={zIndex[k] as unknown as string}
                    visual={<ZIndexVisual cssVar={zIndex[k] as unknown as string} />}
                  />
                ))}
              </div>
            </section>
          </div>
        </section>

        {/* ── Animation ─────────────────────────────────────────────────── */}
        <section className="tokens-supersection">
          <header className="tokens-supersection-header">
            <h2>Animation</h2>
            <p>Motion timing — durations and easing curves.</p>
          </header>
          <div className="tokens-sections">
            <section className="tokens-section">
              <div className="tokens-section-header">
                <h3>Duration</h3>
                <p>Animation durations — exits faster than enters.</p>
              </div>
              <div className="tokens-grid">
                {DURATION_KEYS.map((k) => (
                  <TokenCard
                    key={k}
                    name={k.replace(/^duration/, '').toLowerCase()}
                    reference={`motion.${k}`}
                    cssVar={motion[k] as unknown as string}
                    visual={<DurationVisual cssVar={motion[k] as unknown as string} />}
                  />
                ))}
              </div>
            </section>

            <section className="tokens-section">
              <div className="tokens-section-header">
                <h3>Easing</h3>
                <p>Timing functions — enter, exit, spring, iOS-style drawer.</p>
              </div>
              <div className="tokens-grid">
                {EASING_KEYS.map((k) => (
                  <TokenCard
                    key={k}
                    name={k.replace(/^easing/, '')}
                    reference={`motion.${k}`}
                    cssVar={motion[k] as unknown as string}
                    visual={<EasingVisual cssVar={motion[k] as unknown as string} />}
                  />
                ))}
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
