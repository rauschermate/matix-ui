'use client';

import { useEffect, useRef, useState } from 'react';

import { SCALE_STEPS } from '@matix/tokens/derive';
import { Popover } from '@matix/components/popover';
import type { ThemeDefinition, ThemeControl } from '@matix/tokens/themes/types';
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
  '--mtx-base': 'The neutral seed every background, text and border derives from',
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

/** Assign each named token in a control's derive map to its nearest ramp step. */
function mapTokensToSteps(
  derive: Record<string, (v: string, isDark: boolean) => string>,
  isDark: boolean,
): { byStep: Map<number, string[]>; offRamp: string[] } {
  const stepPos = new Map<number, number>();
  for (const step of SCALE_STEPS) {
    const key = Object.keys(derive).find((k) => k.endsWith(`-${step}`) && SCALE_KEY.test(k));
    if (!key) continue;
    const value = derive[key](PROBE, isDark);
    const pos = rampPosition(value);
    if (pos !== null) stepPos.set(step, pos);
  }

  const byStep = new Map<number, string[]>();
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
    for (const [step, stepAt] of stepPos) {
      const d = Math.abs(stepAt - pos);
      if (d < bestDist) {
        bestDist = d;
        best = step;
      }
    }
    if (best === null) continue;
    byStep.set(best, [...(byStep.get(best) ?? []), token]);
  }
  return { byStep, offRamp };
}

const shortName = (token: string) =>
  token.startsWith('--') || !token.startsWith('colors.')
    ? token
    : token.slice(token.indexOf('.') + 1);

function Swatch({
  prefix,
  step,
  matches,
  seedToken,
  offRamp,
}: {
  prefix: string;
  step: number;
  matches: string[];
  seedToken: string | null;
  offRamp: string[];
}) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const show = () => {
    cancelClose();
    setOpen(true);
  };
  // A grace period so the pointer can cross the gap into the card without it
  // closing — that is what keeps the variable names selectable.
  const hide = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 140);
  };
  useEffect(() => cancelClose, []);

  const name = `${prefix}-${step}`;
  const cssVar = `--mtx-${prefix}-${step}`;
  // The seed sits at 500, and anything off the ramp is defined against it —
  // onPrimary is the text that rides on this exact fill, so it belongs here.
  const rows = step === 500 && seedToken ? [seedToken, ...offRamp, ...matches] : matches;

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        render={
          <button
            type="button"
            className="customize-swatch"
            aria-label={name}
            onMouseEnter={show}
            onMouseLeave={hide}
            onFocus={show}
            onBlur={hide}
          />
        }
      >
        <span className="customize-swatch-chip" style={{ background: `var(${cssVar})` }} />
        <span className="customize-swatch-name">{name}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="top" sideOffset={8}>
          {/* Opened by hover, so it must not pull focus off the swatch. */}
          <Popover.Popup initialFocus={false} onMouseEnter={show} onMouseLeave={hide}>
            <div className="customize-swatch-card">
              <code className="customize-swatch-card-var">{cssVar}</code>
              {rows.length === 0 ? (
                <p className="customize-swatch-card-empty">No token maps to this step.</p>
              ) : (
                <ul>
                  {rows.map((token) => (
                    <li key={token}>
                      <code>{shortName(token)}</code>
                      {/* Always rendered, empty or not: the two columns are one
                          grid, so a missing cell would knock the rows out of line. */}
                      <span>{USAGE[token] ?? ''}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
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
            seedToken={control.token}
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
