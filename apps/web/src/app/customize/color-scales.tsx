'use client';

import { SCALE_STEPS } from '@matix/tokens/derive';
import { Tooltip } from '@matix/components/tooltip';
import type { ThemeDefinition, ThemeControl } from '@matix/tokens/themes/types';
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
const PROBE = '#5eed5eed';

/**
 * Where a derived value sits on the ramp, as 0 (white) to 1 (black).
 *
 * Every step and every derived token is `color-mix(in oklab, seed P%, anchor)`
 * off the same seed, and OKLab lightness is linear in P, so mapping a white
 * anchor to P/2 and a black anchor to 1 - P/2 orders them all on one axis with
 * the seed itself at 0.5. That ordering holds for any seed, which is why this
 * can be computed once rather than per colour the user picks.
 *
 * Returns null for values that are not a mix off the seed at all — `onPrimary`
 * is an `oklch(from …)` contrast flip, so it has no place on the ramp.
 */
function rampPosition(value: string): number | null {
  if (value === PROBE) return 0.5;
  const m = /color-mix\(in oklab, \S+ (\d+)%, (#ffffff|#000000)\)/.exec(value);
  if (!m) return null;
  const pct = Number(m[1]) / 100;
  return m[2] === '#ffffff' ? pct / 2 : 1 - pct / 2;
}

interface StepMatch {
  token: string;
  exact: boolean;
}

/**
 * Assign each named token in a control's derive map to its nearest ramp step.
 * `exact` means the expressions are character-identical, not merely closest.
 */
function mapTokensToSteps(
  derive: Record<string, (v: string, isDark: boolean) => string>,
  isDark: boolean,
): { byStep: Map<number, StepMatch[]>; offRamp: string[] } {
  const stepPos = new Map<number, { pos: number; value: string }>();
  for (const step of SCALE_STEPS) {
    const key = Object.keys(derive).find((k) => k.endsWith(`-${step}`) && SCALE_KEY.test(k));
    if (!key) continue;
    const value = derive[key](PROBE, isDark);
    const pos = rampPosition(value);
    if (pos !== null) stepPos.set(step, { pos, value });
  }

  const byStep = new Map<number, StepMatch[]>();
  const offRamp: string[] = [];
  for (const [token, fn] of Object.entries(derive)) {
    if (SCALE_KEY.test(token)) continue;
    const value = fn(PROBE, isDark);
    const pos = rampPosition(value);
    if (pos === null) {
      offRamp.push(token);
      continue;
    }
    let best: number | null = null;
    let bestDist = Infinity;
    for (const [step, s] of stepPos) {
      const d = Math.abs(s.pos - pos);
      if (d < bestDist) {
        bestDist = d;
        best = step;
      }
    }
    if (best === null) continue;
    const exact = stepPos.get(best)!.value === value;
    const list = byStep.get(best) ?? [];
    list.push({ token, exact });
    byStep.set(best, list);
  }
  return { byStep, offRamp };
}

const shortName = (token: string) =>
  token.startsWith('--') ? token : token.slice(token.indexOf('.') + 1);

function Swatch({
  prefix,
  step,
  matches,
  seedToken,
  offRamp,
}: {
  prefix: string;
  step: number;
  matches: StepMatch[];
  seedToken: string | null;
  offRamp: string[];
}) {
  const name = `${prefix}-${step}`;
  const cssVar = `--mtx-${prefix}-${step}`;
  // The seed sits at 500, and anything off the ramp is defined against it —
  // onPrimary is the text that rides on this exact fill, so it belongs here.
  const seedRows = step === 500 && seedToken ? [seedToken, ...offRamp] : [];

  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        render={<button type="button" className="customize-swatch" aria-label={name} />}
      >
        <span className="customize-swatch-chip" style={{ background: `var(${cssVar})` }} />
        <span className="customize-swatch-name">{name}</span>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side="top" sideOffset={8}>
          <Tooltip.Popup>
            <div className="customize-swatch-card">
              <code className="customize-swatch-card-var">{cssVar}</code>
              {seedRows.length + matches.length === 0 ? (
                <p className="customize-swatch-card-empty">No token maps to this step.</p>
              ) : (
                <ul>
                  {seedRows.map((token) => (
                    <li key={token}>
                      <code>{shortName(token)}</code>
                      {USAGE[token] && <span>{USAGE[token]}</span>}
                    </li>
                  ))}
                  {matches.map(({ token, exact }) => (
                    <li key={token}>
                      <code>
                        {shortName(token)}
                        {!exact && <span className="customize-swatch-card-approx"> ≈</span>}
                      </code>
                      {USAGE[token] && <span>{USAGE[token]}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

function Scale({
  label,
  control,
  isDark,
}: {
  label: string;
  control: ThemeControl;
  isDark: boolean;
}) {
  if (control.type !== 'color') return null;
  const derive = control.derive ?? {};
  const prefix = Object.keys(derive)
    .map((k) => SCALE_KEY.exec(k)?.[1])
    .find(Boolean);
  if (!prefix) return null;

  const { byStep, offRamp } = mapTokensToSteps(derive, isDark);

  return (
    <section className="customize-scale">
      <header className="customize-scale-head">
        <h4>{label}</h4>
        {control.info && <InfoTip label={label} text={control.info} />}
      </header>
      <div className="customize-scale-ramp">
        {SCALE_STEPS.map((step) => (
          <Swatch
            key={step}
            prefix={prefix}
            step={step}
            matches={byStep.get(step) ?? []}
            seedToken={aliasFor(control.token) ? control.token : null}
            offRamp={offRamp}
          />
        ))}
      </div>
    </section>
  );
}

/**
 * The generated palette, shown above the component preview.
 *
 * Driven entirely by each colour control's `derive` map, so a theme that adds
 * or drops a derived token shows the change here without an edit.
 */
export function ColorScales({ theme, isDark }: { theme: ThemeDefinition; isDark: boolean }) {
  const colorControls = theme.controls.filter((c) => c.type === 'color');
  if (colorControls.length === 0) return null;

  return (
    <section className="customize-preview-section customize-scales">
      <h3>Color scales</h3>
      {colorControls.map((control) => (
        <Scale key={control.key} label={control.label} control={control} isDark={isDark} />
      ))}
    </section>
  );
}
