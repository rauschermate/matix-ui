'use client';

import type { ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import { Select } from '@matixui/components/select';
import { Copy, RotateCcw } from 'lucide-react';
import { Button } from '@matixui/components/button';
import { IconButton } from '@matixui/components/icon-button';
import { Input } from '@matixui/components/input';
import { NumberField } from '@matixui/components/number-field';
import { ScrollArea } from '@matixui/components/scroll-area';
import { Switch } from '@matixui/components/switch';
import { toHex } from '@matixui/tokens/derive';
import { InfoTip } from './info-tip';
import { styles } from './controls-panel.styles';
import type { ThemeDefinition, ThemeControl } from '@matixui/tokens/themes/types';
import type { ThemeState } from './customize-page';

const fontOptions = {
  sans: [
    { label: 'System Default', value: '' },
    { label: 'Figtree', value: '"Figtree", system-ui, sans-serif' },
    { label: 'Geist', value: '"Geist", system-ui, sans-serif' },
    { label: 'Inter', value: '"Inter", system-ui, sans-serif' },
    { label: 'Montserrat', value: '"Montserrat", system-ui, sans-serif' },
    { label: 'Nunito', value: '"Nunito", system-ui, sans-serif' },
    { label: 'Open Sans', value: '"Open Sans", system-ui, sans-serif' },
    { label: 'Plus Jakarta Sans', value: '"Plus Jakarta Sans", system-ui, sans-serif' },
    { label: 'Roboto', value: '"Roboto", system-ui, sans-serif' },
  ],
  mono: [
    { label: 'System Default', value: '' },
    { label: 'Commit Mono', value: '"Commit Mono", monospace' },
    { label: 'Fira Code', value: '"Fira Code", monospace' },
    { label: 'Geist Mono', value: '"Geist Mono", monospace' },
    { label: 'IBM Plex Mono', value: '"IBM Plex Mono", monospace' },
    { label: 'JetBrains Mono', value: '"JetBrains Mono", monospace' },
    { label: 'Roboto Mono', value: '"Roboto Mono", monospace' },
    { label: 'Source Code Pro', value: '"Source Code Pro", monospace' },
  ],
};

interface ControlsPanelProps {
  themes: ThemeDefinition[];
  theme: ThemeDefinition;
  state: ThemeState;
  isDark: boolean;
  /** The composed tokens for the current appearance — the chart pickers show them. */
  tokens: Record<string, string>;
  onChange: (state: ThemeState) => void;
  onThemeChange: (themeId: string) => void;
  onCopyCss: () => void;
}

export function ControlsPanel({
  themes,
  theme,
  state,
  isDark,
  tokens,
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
    <aside aria-label="Theme controls" {...stylex.props(styles.dock)}>
      <ScrollArea.Root sx={styles.scroll}>
        <ScrollArea.Viewport sx={styles.viewport}>
          <div {...stylex.props(styles.track)}>
            {themes.length > 1 && (
              <Tile label="Theme" info={theme.description}>
                {(label) => (
                  <Select
                    value={state.themeId}
                    options={themes.map((t) => ({ value: t.id, label: t.name }))}
                    onValueChange={(v) => v != null && onThemeChange(v)}
                    aria-label={label}
                    sx={styles.themeSelect}
                  />
                )}
              </Tile>
            )}

            {theme.presets && Object.keys(theme.presets).length > 0 && (
              <Tile label="Preset">
                {(label) => (
                  <Select
                    value={state.presetId ?? undefined}
                    options={Object.entries(theme.presets!).map(([id, preset]) => ({
                      value: id,
                      label: (
                        <span {...stylex.props(styles.presetLabel)}>
                          <span
                            {...stylex.props(styles.presetSwatch)}
                            style={{ backgroundColor: preset.swatch }}
                          />
                          {preset.label}
                        </span>
                      ),
                    }))}
                    onValueChange={(v) => v != null && setPreset(v)}
                    aria-label={label}
                    sx={styles.presetSelect}
                  />
                )}
              </Tile>
            )}

            {theme.controls.map((control) => (
              <DynamicControl
                key={control.key}
                control={control}
                value={state.values[control.key]}
                onChange={(v) => setValue(control.key, v)}
              />
            ))}

            {/* `options` rather than children so the trigger can resolve a label:
                "System Default" is an intentionally empty value, which would
                otherwise render as a blank trigger. */}
            <Tile label="Sans font">
              {(label) => (
                <Select
                  value={state.fontSans}
                  options={fontOptions.sans}
                  onValueChange={(v) => v != null && onChange({ ...state, fontSans: v })}
                  aria-label={label}
                  sx={styles.fontSelect}
                />
              )}
            </Tile>
            <Tile label="Mono font">
              {(label) => (
                <Select
                  value={state.fontMono}
                  options={fontOptions.mono}
                  onValueChange={(v) => v != null && onChange({ ...state, fontMono: v })}
                  aria-label={label}
                  sx={styles.fontSelect}
                />
              )}
            </Tile>

            <ChartColors state={state} tokens={tokens} onChange={onChange} />
          </div>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar orientation="horizontal">
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
        {/* The sidebar scrolls vertically. Base UI drops the scrollbar that has no overflow. */}
        <ScrollArea.Scrollbar orientation="vertical">
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>

      <div {...stylex.props(styles.actions)}>
        <div {...stylex.props(styles.exportWide)}>
          <Tile label="Export">
            {() => (
              <Button variant="outline" size="sm" onClick={onCopyCss} title="Copy CSS variables">
                Copy CSS
              </Button>
            )}
          </Tile>
        </div>
        <div {...stylex.props(styles.exportNarrow)}>
          <IconButton variant="outline" size="sm" onClick={onCopyCss} aria-label="Copy CSS">
            <Copy size={16} aria-hidden="true" />
          </IconButton>
        </div>
      </div>
    </aside>
  );
}

function Tile({
  label,
  info,
  value,
  action,
  children,
}: {
  label: string;
  info?: string;
  value?: string;
  /** A small control at the end of the label row, such as a reset. */
  action?: ReactNode;
  children: (label: string) => ReactNode;
}) {
  return (
    <div {...stylex.props(styles.tile)}>
      <div {...stylex.props(styles.tileLabel)}>
        <span>{label}</span>
        {info && <InfoTip label={label} text={info} />}
        {value != null && <span {...stylex.props(styles.tileValue)}>{value}</span>}
        {action && <span {...stylex.props(styles.tileAction)}>{action}</span>}
      </div>
      <div {...stylex.props(styles.tileControl)}>{children(label)}</div>
    </div>
  );
}

// Steps like 0.05 would otherwise show float noise such as 0.30000000000000004.
function fractionDigits(step: number) {
  const [, decimals = ''] = String(step).split('.');
  return decimals.length;
}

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
    return (
      <Tile label={control.label} info={control.info}>
        {(label) => (
          <>
            <input
              type="color"
              value={colorValue}
              onChange={(e) => onChange(e.target.value)}
              aria-label={label}
              className="customize-color-input"
            />
            <Input
              size="sm"
              value={colorValue}
              onChange={(e) => onChange(e.target.value)}
              aria-label={`${control.label} hex value`}
              spellCheck={false}
              sx={styles.hexField}
            />
          </>
        )}
      </Tile>
    );
  }

  if (control.type === 'slider') {
    const numValue = typeof value === 'number' ? value : control.defaultValue;
    const displayValue = control.format ? control.format(numValue) : `${numValue}${control.unit}`;
    const digits = fractionDigits(control.step);
    return (
      <Tile label={control.label} value={displayValue}>
        {(label) => (
          <NumberField
            min={control.min}
            max={control.max}
            step={control.step}
            value={numValue}
            format={{ minimumFractionDigits: digits, maximumFractionDigits: digits }}
            onValueChange={(v) => v != null && onChange(v)}
            aria-label={label}
            sx={styles.stepper}
          />
        )}
      </Tile>
    );
  }

  if (control.type === 'toggle') {
    const boolValue = typeof value === 'boolean' ? value : control.defaultValue;
    return (
      <Tile label={control.label}>
        {(label) => <Switch checked={boolValue} onCheckedChange={onChange} aria-label={label} />}
      </Tile>
    );
  }

  if (control.type === 'select') {
    const selectValue = typeof value === 'string' ? value : control.defaultValue;
    return (
      <Tile label={control.label}>
        {(label) => (
          <Select
            value={selectValue}
            options={control.options}
            onValueChange={(v) => v != null && onChange(v)}
            aria-label={label}
            sx={styles.fontSelect}
          />
        )}
      </Tile>
    );
  }

  return null;
}

const SERIES_KEYS = Array.from({ length: 8 }, (_, i) => `charts.series${i + 1}`);

function ChartColors({
  state,
  tokens,
  onChange,
}: {
  state: ThemeState;
  tokens: Record<string, string>;
  onChange: (state: ThemeState) => void;
}) {
  const primary = toHex(tokens['colors.primary'] ?? '') ?? '#000000';
  // The hex field can hold a half-typed value, which a color input rejects.
  const sequential = toHex(state.chartSequential ?? '') ?? primary;
  const customSeries = Object.keys(state.chartSeries).length > 0;

  return (
    <>
      <div {...stylex.props(styles.sectionLabel)}>Chart colors</div>
      <Tile
        label="Sequential"
        info="One color in steps, for ordered series. It follows the primary color until you pick one."
        action={
          state.chartSequential != null && (
            <ResetButton
              label="Reset sequential color to primary"
              onClick={() => onChange({ ...state, chartSequential: null })}
            />
          )
        }
      >
        {(label) => (
          <>
            <input
              type="color"
              value={sequential}
              onChange={(e) => onChange({ ...state, chartSequential: e.target.value })}
              aria-label={label}
              className="customize-color-input"
            />
            <Input
              size="sm"
              value={state.chartSequential ?? ''}
              placeholder="Primary"
              onChange={(e) => onChange({ ...state, chartSequential: e.target.value || null })}
              aria-label="Sequential hex value"
              spellCheck={false}
              sx={styles.hexField}
            />
          </>
        )}
      </Tile>
      <Tile
        label="Categorical"
        info="Eight distinct colors, for series with no order. The chart uses them in this order. A picked color applies in light and dark."
        action={
          customSeries && (
            <ResetButton
              label="Reset categorical colors"
              onClick={() => onChange({ ...state, chartSeries: {} })}
            />
          )
        }
      >
        {() => (
          <div {...stylex.props(styles.swatchRow)}>
            {SERIES_KEYS.map((key, i) => (
              <input
                key={key}
                type="color"
                value={state.chartSeries[key] ?? toHex(tokens[key] ?? '') ?? '#000000'}
                onChange={(e) =>
                  onChange({
                    ...state,
                    chartSeries: { ...state.chartSeries, [key]: e.target.value },
                  })
                }
                aria-label={`Series ${i + 1}`}
                className={`customize-color-input ${stylex.props(styles.seriesSwatch).className}`}
              />
            ))}
          </div>
        )}
      </Tile>
    </>
  );
}

function ResetButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <IconButton variant="ghost" size="xs" onClick={onClick} aria-label={label} title="Reset">
      <RotateCcw size={12} aria-hidden="true" />
    </IconButton>
  );
}
