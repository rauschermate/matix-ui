'use client';

import { SCALE_STEPS } from '@matix/tokens/derive';
import type { ThemeDefinition } from '@matix/tokens/themes/types';
import { aliasFor } from './token-resolver';
import { InfoTip } from './info-tip';

/**
 * What each derived token actually paints. Grounded in the component styles —
 * `grep colors.<token>` in packages/components/src — not in intent, so the
 * tooltips stay true as components change.
 */
const USAGE: Record<string, string> = {
  'colors.primary': 'Solid button and badge fill, checked checkbox and switch, focus ring, links',
  'colors.onPrimary': 'Text and icons sitting on a solid primary fill',
  'colors.primaryHover': 'Solid button and icon-button background on hover',
  'colors.primaryActive': 'Solid button and icon-button background while pressed',
  'colors.bgBase': 'Page and card background',
  'colors.bgSubtle': 'Recessed fills — inputs, code blocks, accordion rows, soft badges',
  'colors.bgMuted': 'Hover and track fills — ghost buttons, progress, skeleton',
  'colors.bgInverse': 'Inverted surfaces — tooltip and avatar background',
  'colors.fgBase': 'Primary text and headings, outline and ghost button labels',
  'colors.fgSubtle': 'Secondary text — card descriptions, code, kbd, toggle',
  'colors.fgMuted': 'De-emphasised text — placeholders, captions, disabled labels',
  'colors.fgInverse': 'Text on inverted surfaces — tooltip and avatar',
  'colors.border': 'Default borders — inputs, cards, buttons, tables',
  'colors.borderSubtle': 'Separator lines',
  'colors.borderStrong': 'Scrollbar thumb',
  'surface.bg': 'Elevated surface background — dialog, popover, menu, toast',
  'surface.bgSubtle': 'Secondary fill inside an elevated surface',
  'surface.borderColor': 'Elevated surface border',
};

const SCALE_KEY = /^--mtx-([a-z]+)-(\d+)$/;

/** Split a control's derive map into its numbered ramp and its named tokens. */
function partition(derive: Record<string, unknown>) {
  let prefix: string | null = null;
  const named: string[] = [];
  for (const key of Object.keys(derive)) {
    const m = SCALE_KEY.exec(key);
    if (m) prefix = m[1];
    else named.push(key);
  }
  return { prefix, named };
}

/** `var()` reference for a token key, via the readable alias the page emits. */
function cssVar(token: string): string | null {
  if (token.startsWith('--')) return `var(${token})`;
  const alias = aliasFor(token);
  return alias ? `var(${alias})` : null;
}

function Swatch({ name, value }: { name: string; value: string }) {
  return (
    <div className="customize-swatch">
      <div className="customize-swatch-chip" style={{ background: value }} />
      <span className="customize-swatch-name">{name}</span>
    </div>
  );
}

function Scale({
  label,
  control,
}: {
  label: string;
  control: ThemeDefinition['controls'][number];
}) {
  if (control.type !== 'color') return null;
  const derive = control.derive ?? {};
  const { prefix, named } = partition(derive);

  // The seed itself first — it is the value the picker holds, and every row
  // below is derived from it.
  const rows = [control.token, ...named].filter(
    (token, i, all) => all.indexOf(token) === i && cssVar(token) !== null,
  );

  return (
    <section className="customize-scale">
      <header className="customize-scale-head">
        <h4>{label}</h4>
        {control.info && <InfoTip label={label} text={control.info} />}
      </header>

      {prefix && (
        <div className="customize-scale-ramp">
          {SCALE_STEPS.map((step) => (
            <Swatch key={step} name={`${prefix}-${step}`} value={`var(--mtx-${prefix}-${step})`} />
          ))}
        </div>
      )}

      <ul className="customize-scale-uses">
        {rows.map((token) => {
          const short = token.startsWith('--') ? token : token.slice(token.indexOf('.') + 1);
          const usage = USAGE[token];
          return (
            <li key={token} className="customize-scale-use">
              <span
                className="customize-swatch-chip customize-swatch-chip-sm"
                style={{ background: cssVar(token) as string }}
              />
              <code>{short}</code>
              {usage && <InfoTip label={short} text={usage} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * The generated palette, shown above the component preview.
 *
 * Driven entirely by each colour control's `derive` map, so a theme that adds
 * or drops a derived token shows the change here without an edit.
 */
export function ColorScales({ theme }: { theme: ThemeDefinition }) {
  const colorControls = theme.controls.filter((c) => c.type === 'color');
  if (colorControls.length === 0) return null;

  return (
    <section className="customize-preview-section customize-scales">
      <h3>Color scales</h3>
      <div className="customize-scales-grid">
        {colorControls.map((control) => (
          <Scale key={control.key} label={control.label} control={control} />
        ))}
      </div>
    </section>
  );
}
