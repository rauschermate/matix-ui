'use client';

import { Info } from 'lucide-react';
import { Select } from '@matix/components/select';
import { Tooltip } from '@matix/components/tooltip';
import type { ThemeDefinition, ThemeControl } from '@matix/tokens/themes/types';
import type { ThemeState } from './customize-page';

/**
 * Info icon + tooltip explaining what a seed control drives.
 *
 * The trigger is a real button so it takes focus — Base UI opens the tooltip on
 * focus as well as hover, so this is the whole of keyboard access to the text.
 */
function ControlInfo({ label, text }: { label: string; text: string }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        render={
          <button type="button" aria-label={`About ${label}`} className="customize-control-info" />
        }
      >
        <Info size={13} aria-hidden="true" />
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side="top" sideOffset={6}>
          <Tooltip.Popup>{text}</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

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
  themes: ThemeDefinition[];
  theme: ThemeDefinition;
  state: ThemeState;
  isDark: boolean;
  onChange: (state: ThemeState) => void;
  onThemeChange: (themeId: string) => void;
  onCopyCss: () => void;
}

export function ControlsPanel({
  themes,
  theme,
  state,
  isDark,
  onChange,
  onThemeChange,
  onCopyCss,
}: ControlsPanelProps) {
  function setValue(key: string, value: string | number | boolean) {
    // Moving a control hands its tokens back to it, overriding the preset.
    onChange({
      ...state,
      values: { ...state.values, [key]: value },
      touched: { ...state.touched, [key]: true },
    });
  }

  function setPreset(presetId: string) {
    if (!theme.presets?.[presetId]) return;
    const preset = theme.presets[presetId];
    const presetTokens = isDark ? preset.dark : preset.light;

    // Seed the color pickers so they display the preset's colors. Tokens the
    // preset sets that no control owns — or that a slider owns — are applied
    // by composeTokens, which is why `touched` resets here.
    const newValues = { ...state.values };
    for (const control of theme.controls) {
      if (control.type === 'color' && presetTokens[control.token] !== undefined) {
        newValues[control.key] = presetTokens[control.token];
      }
    }
    onChange({ ...state, presetId, values: newValues, touched: {} });
  }

  return (
    <div className="customize-controls">
      <div className="customize-controls-header">
        <h2>Customize</h2>
        <button className="customize-copy-btn" onClick={onCopyCss} title="Copy CSS variables">
          Copy CSS
        </button>
      </div>

      {/* Theme Selector */}
      <section className="customize-section">
        <h3>Theme</h3>
        <div className="customize-theme-select">
          <Select
            value={state.themeId}
            options={themes.map((t) => ({ value: t.id, label: t.name }))}
            onValueChange={(v) => v != null && onThemeChange(v)}
          />
        </div>
        <p className="customize-theme-desc">{theme.description}</p>
      </section>

      {/* Presets */}
      {theme.presets && Object.keys(theme.presets).length > 0 && (
        <section className="customize-section">
          <h3>Presets</h3>
          <div className="customize-presets">
            {Object.entries(theme.presets).map(([id, preset]) => (
              <button
                key={id}
                className="customize-preset-btn"
                onClick={() => setPreset(id)}
                title={preset.label}
                aria-pressed={state.presetId === id}
              >
                <span className="customize-preset-swatch" style={{ background: preset.swatch }} />
                <span>{preset.label}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Dynamic Controls */}
      {theme.controls.map((control) => (
        <DynamicControl
          key={control.key}
          control={control}
          value={state.values[control.key]}
          onChange={(v) => setValue(control.key, v)}
        />
      ))}

      {/* Typography (shared across all themes) */}
      <section className="customize-section">
        <h3>Typography</h3>
        {/* `options` rather than children so the trigger can resolve a label:
            "System Default" is an intentionally empty value, which would
            otherwise render as a blank trigger. */}
        <div className="customize-select-label">
          <span>Sans font</span>
          <Select
            value={state.fontSans}
            options={fontOptions.sans}
            onValueChange={(v) => v != null && onChange({ ...state, fontSans: v })}
          />
        </div>
        <div className="customize-select-label">
          <span>Mono font</span>
          <Select
            value={state.fontMono}
            options={fontOptions.mono}
            onValueChange={(v) => v != null && onChange({ ...state, fontMono: v })}
          />
        </div>
      </section>
    </div>
  );
}

// ── Dynamic Control Renderer ────────────────────────────────────────────────

function DynamicControl({
  control,
  value,
  onChange,
}: {
  control: ThemeControl;
  value: string | number | boolean | undefined;
  onChange: (v: string | number | boolean) => void;
}) {
  if (control.type === 'color') {
    const colorValue = typeof value === 'string' ? value : '';
    const swatchId = `customize-color-${control.key}`;
    return (
      <section className="customize-section">
        <div className="customize-color-row">
          <span className="customize-control-label">
            <label htmlFor={swatchId}>{control.label}</label>
            {control.info && <ControlInfo label={control.label} text={control.info} />}
          </span>
          <div className="customize-color-input-wrap">
            <input
              id={swatchId}
              type="color"
              value={colorValue}
              onChange={(e) => onChange(e.target.value)}
              className="customize-color-input"
            />
            <input
              type="text"
              value={colorValue}
              onChange={(e) => onChange(e.target.value)}
              className="customize-color-hex"
              aria-label={`${control.label} hex value`}
              spellCheck={false}
            />
          </div>
        </div>
      </section>
    );
  }

  if (control.type === 'slider') {
    const numValue = typeof value === 'number' ? value : control.defaultValue;
    const displayValue = control.format ? control.format(numValue) : `${numValue}${control.unit}`;
    return (
      <section className="customize-section">
        <h3>{control.label}</h3>
        <div className="customize-slider-row">
          <input
            type="range"
            min={control.min}
            max={control.max}
            step={control.step}
            value={numValue}
            onChange={(e) => onChange(Number(e.target.value))}
            className="customize-slider"
          />
          <span className="customize-slider-value">{displayValue}</span>
        </div>
      </section>
    );
  }

  if (control.type === 'toggle') {
    const boolValue = typeof value === 'boolean' ? value : control.defaultValue;
    return (
      <section className="customize-section">
        <label className="customize-toggle-row">
          <span>{control.label}</span>
          <input type="checkbox" checked={boolValue} onChange={(e) => onChange(e.target.checked)} />
        </label>
      </section>
    );
  }

  if (control.type === 'select') {
    const selectValue = typeof value === 'string' ? value : control.defaultValue;
    return (
      <section className="customize-section">
        <div className="customize-select-label">
          <span>{control.label}</span>
          <Select
            value={selectValue}
            options={control.options}
            onValueChange={(v) => v != null && onChange(v)}
          />
        </div>
      </section>
    );
  }

  return null;
}
