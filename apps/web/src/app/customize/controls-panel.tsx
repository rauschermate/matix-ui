'use client';

import { type TokenState, type Density, presets } from './customize-page';

const fontOptions = {
  sans: [
    { label: 'System Default', value: '' },
    { label: 'Inter', value: '"Inter", system-ui, sans-serif' },
    { label: 'Nunito', value: '"Nunito", system-ui, sans-serif' },
    { label: 'Plus Jakarta Sans', value: '"Plus Jakarta Sans", system-ui, sans-serif' },
  ],
  mono: [
    { label: 'System Default', value: '' },
    { label: 'JetBrains Mono', value: '"JetBrains Mono", monospace' },
    { label: 'Fira Code', value: '"Fira Code", monospace' },
    { label: 'Source Code Pro', value: '"Source Code Pro", monospace' },
  ],
};

interface ControlsPanelProps {
  tokens: TokenState;
  onChange: (tokens: TokenState) => void;
  onPreset: (name: string) => void;
  isDark: boolean;
}

export function ControlsPanel({ tokens, onChange, onPreset, isDark }: ControlsPanelProps) {
  function set<K extends keyof TokenState>(key: K, value: TokenState[K]) {
    onChange({ ...tokens, [key]: value });
  }

  function copyCss() {
    const css = `:root {
  --accent: ${tokens.accent};
  --accent-fg: ${tokens.accentFg};
  --bg-base: ${tokens.bgBase};
  --bg-subtle: ${tokens.bgSubtle};
  --fg-base: ${tokens.fgBase};
  --fg-muted: ${tokens.fgMuted};
  --border: ${tokens.border};
  --radius: ${tokens.radius}px;
  --elevation: ${tokens.elevation};
  --density: ${tokens.density};${tokens.fontSans ? `\n  --font-sans: ${tokens.fontSans};` : ''}${tokens.fontMono ? `\n  --font-mono: ${tokens.fontMono};` : ''}
}`;
    navigator.clipboard.writeText(css);
  }

  return (
    <div className="customize-controls">
      <div className="customize-controls-header">
        <h2>Customize</h2>
        <button className="customize-copy-btn" onClick={copyCss} title="Copy CSS variables">
          Copy CSS
        </button>
      </div>

      {/* Presets */}
      <section className="customize-section">
        <h3>Presets</h3>
        <div className="customize-presets">
          {Object.entries(presets).map(([name, preset]) => {
            const colors = isDark ? preset.dark : preset.light;
            return (
              <button
                key={name}
                className="customize-preset-btn"
                onClick={() => {
                  onPreset(name);
                  onChange({ ...colors, radius: preset.radius, fontSans: tokens.fontSans, fontMono: tokens.fontMono, elevation: tokens.elevation, density: tokens.density });
                }}
                title={name.charAt(0).toUpperCase() + name.slice(1)}
              >
                <span
                  className="customize-preset-swatch"
                  style={{ background: colors.accent }}
                />
                <span>{name.charAt(0).toUpperCase() + name.slice(1)}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Colors */}
      <section className="customize-section">
        <h3>Colors</h3>
        <ColorControl label="Primary" value={tokens.accent} onChange={(v) => {
          set('accent', v);
          // Auto-derive hover/active
          set('accentHover', adjustLightness(v, 0.1));
          set('accentActive', adjustLightness(v, 0.2));
        }} />
        <ColorControl label="Primary foreground" value={tokens.accentFg} onChange={(v) => set('accentFg', v)} />
        <ColorControl label="Background" value={tokens.bgBase} onChange={(v) => set('bgBase', v)} />
        <ColorControl label="Subtle background" value={tokens.bgSubtle} onChange={(v) => set('bgSubtle', v)} />
        <ColorControl label="Text" value={tokens.fgBase} onChange={(v) => set('fgBase', v)} />
        <ColorControl label="Muted text" value={tokens.fgMuted} onChange={(v) => set('fgMuted', v)} />
        <ColorControl label="Border" value={tokens.border} onChange={(v) => set('border', v)} />
      </section>

      {/* Density */}
      <section className="customize-section">
        <h3>Density</h3>
        <div className="customize-density-toggle">
          {(['compact', 'regular', 'comfortable'] as const).map((d) => (
            <button
              key={d}
              className={`customize-density-btn${tokens.density === d ? ' active' : ''}`}
              onClick={() => set('density', d)}
            >
              {d.charAt(0).toUpperCase() + d.slice(1)}
            </button>
          ))}
        </div>
      </section>

      {/* Shape */}
      <section className="customize-section">
        <h3>Border Radius</h3>
        <div className="customize-slider-row">
          <input
            type="range"
            min={0}
            max={20}
            step={1}
            value={tokens.radius}
            onChange={(e) => set('radius', Number(e.target.value))}
            className="customize-slider"
          />
          <span className="customize-slider-value">{tokens.radius}px</span>
        </div>
      </section>

      {/* Elevation */}
      <section className="customize-section">
        <h3>Elevation</h3>
        <div className="customize-slider-row">
          <input
            type="range"
            min={0}
            max={3}
            step={0.1}
            value={tokens.elevation}
            onChange={(e) => set('elevation', Number(e.target.value))}
            className="customize-slider"
          />
          <span className="customize-slider-value">
            {tokens.elevation === 0 ? 'None' : tokens.elevation <= 1 ? 'Low' : tokens.elevation <= 2 ? 'Med' : 'High'}
          </span>
        </div>
      </section>

      {/* Typography */}
      <section className="customize-section">
        <h3>Typography</h3>
        <label className="customize-select-label">
          Sans font
          <select
            value={tokens.fontSans}
            onChange={(e) => set('fontSans', e.target.value)}
            className="customize-select"
          >
            {fontOptions.sans.map((o) => (
              <option key={o.label} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
        <label className="customize-select-label">
          Mono font
          <select
            value={tokens.fontMono}
            onChange={(e) => set('fontMono', e.target.value)}
            className="customize-select"
          >
            {fontOptions.mono.map((o) => (
              <option key={o.label} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
      </section>
    </div>
  );
}

// ── Sub-components ───────────────────────────────────────────────────────────

function ColorControl({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="customize-color-row">
      <span>{label}</span>
      <div className="customize-color-input-wrap">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="customize-color-input" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="customize-color-hex"
          spellCheck={false}
        />
      </div>
    </label>
  );
}

// ── Color helpers ────────────────────────────────────────────────────────────

function adjustLightness(hex: string, amount: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const clamp = (v: number) => Math.min(255, Math.max(0, Math.round(v)));
  // Lighten towards white
  return `#${[r, g, b].map((c) => clamp(c + (255 - c) * amount).toString(16).padStart(2, '0')).join('')}`;
}
