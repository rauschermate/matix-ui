'use client';

import { useEffect, useState } from 'react';

type Mode = 'light' | 'dark';
type Swatch = { name: string; light: string; dark: string; token: string };
type ColorGroup = { title: string; description: string; swatches: Swatch[] };

const palette: ColorGroup[] = [
  {
    title: 'Backgrounds',
    description: 'Surface colors for layering content.',
    swatches: [
      { name: 'Base', light: '#ffffff', dark: '#09090b', token: 'bgBase' },
      { name: 'Subtle', light: '#f4f4f5', dark: '#18181b', token: 'bgSubtle' },
      { name: 'Muted', light: '#e4e4e7', dark: '#27272a', token: 'bgMuted' },
      { name: 'Inverse', light: '#09090b', dark: '#fafafa', token: 'bgInverse' },
    ],
  },
  {
    title: 'Foregrounds',
    description: 'Text and icon colors with accessible contrast.',
    swatches: [
      { name: 'Base', light: '#09090b', dark: '#fafafa', token: 'fgBase' },
      { name: 'Subtle', light: '#3f3f46', dark: '#a1a1aa', token: 'fgSubtle' },
      { name: 'Muted', light: '#71717a', dark: '#a1a1aa', token: 'fgMuted' },
      { name: 'Inverse', light: '#fafafa', dark: '#09090b', token: 'fgInverse' },
    ],
  },
  {
    title: 'Accent',
    description: 'Primary interactive color for buttons, links, and focus rings.',
    swatches: [
      { name: 'Default', light: '#18181b', dark: '#fafafa', token: 'accent' },
      { name: 'Foreground', light: '#fafafa', dark: '#09090b', token: 'accentFg' },
      { name: 'Hover', light: '#27272a', dark: '#e4e4e7', token: 'accentHover' },
      { name: 'Active', light: '#3f3f46', dark: '#d4d4d8', token: 'accentActive' },
    ],
  },
  {
    title: 'Semantic',
    description: 'Communicates status — success, warning, error, and info.',
    swatches: [
      { name: 'Destructive', light: '#c41c1c', dark: '#f87171', token: 'destructive' },
      { name: 'Destructive Bg', light: '#fef2f2', dark: '#2d1a1a', token: 'destructiveBg' },
      { name: 'Success', light: '#166534', dark: '#4ade80', token: 'success' },
      { name: 'Success Bg', light: '#f0fdf4', dark: '#14281e', token: 'successBg' },
      { name: 'Warning', light: '#92400e', dark: '#fbbf24', token: 'warning' },
      { name: 'Warning Bg', light: '#fffbeb', dark: '#29200a', token: 'warningBg' },
      { name: 'Info', light: '#1e40af', dark: '#60a5fa', token: 'info' },
      { name: 'Info Bg', light: '#eff6ff', dark: '#0f1e38', token: 'infoBg' },
    ],
  },
  {
    title: 'Borders',
    description: 'Dividers, outlines, and focus indicators.',
    swatches: [
      { name: 'Default', light: '#e4e4e7', dark: '#27272a', token: 'border' },
      { name: 'Subtle', light: '#f4f4f5', dark: '#18181b', token: 'borderSubtle' },
      { name: 'Strong', light: '#a1a1aa', dark: '#52525b', token: 'borderStrong' },
      { name: 'Focus', light: '#18181b', dark: '#fafafa', token: 'borderFocus' },
    ],
  },
];

function isLightColor(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}

function useGlobalMode(): Mode {
  const [mode, setMode] = useState<Mode>('light');
  useEffect(() => {
    function detect(): Mode {
      const attr = document.documentElement.getAttribute('data-appearance');
      if (attr === 'dark') return 'dark';
      if (attr === 'light') return 'light';
      const stored = localStorage.getItem('appearance');
      if (stored === 'dark') return 'dark';
      if (stored === 'light') return 'light';
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    setMode(detect());
    const observer = new MutationObserver(() => setMode(detect()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-appearance'] });
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystem = () => setMode(detect());
    mql.addEventListener('change', onSystem);
    return () => {
      observer.disconnect();
      mql.removeEventListener('change', onSystem);
    };
  }, []);
  return mode;
}

export function ColorsPage() {
  const mode = useGlobalMode();

  return (
    <div className="colors-page">
      <div className="colors-header">
        <div>
          <h1>Color Palette</h1>
          <p>
            The default zinc-based palette powering matix/ui. All foreground/background pairs
            meet WCAG 2.1 AA contrast requirements.
          </p>
        </div>
      </div>

      <div className="colors-groups">
        {palette.map((group) => (
          <section key={group.title} className="colors-group">
            <div className="colors-group-header">
              <h2>{group.title}</h2>
              <p>{group.description}</p>
            </div>
            <div className="colors-grid">
              {group.swatches.map((swatch) => {
                const hex = mode === 'light' ? swatch.light : swatch.dark;
                const textColor = isLightColor(hex) ? '#09090b' : '#fafafa';
                return (
                  <div key={swatch.token} className="color-card">
                    <div
                      className="color-card-swatch color-card-swatch-single"
                      style={{ background: hex, color: textColor }}
                    >
                      <span className="color-card-hex">{hex}</span>
                    </div>
                    <div className="color-card-info">
                      <span className="color-card-name">{swatch.name}</span>
                      <code className="color-card-token">{swatch.token}</code>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
