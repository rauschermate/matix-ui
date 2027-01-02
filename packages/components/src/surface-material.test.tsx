import path from 'node:path';
import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import { rulesFor, stylexRules } from './test-stylex';
import { Calendar } from './calendar';
import { Card } from './card';
import { Dialog } from './dialog';
import { NumberField } from './number-field';
import { Sidebar } from './sidebar';
import { Table } from './table';
import { Toggle } from './toggle';

const load = (file: string) => stylexRules(path.resolve(__dirname, file));
const rules: Record<string, Map<string, string>> = {};

beforeAll(async () => {
  for (const [name, file] of Object.entries({
    calendar: 'calendar/calendar-grid.styles.ts',
    card: 'card/card.styles.ts',
    combobox: 'combobox/combobox.styles.ts',
    dateRange: 'date-range-picker/date-range-picker.styles.ts',
    date: 'date-picker/date-picker.styles.ts',
    number: 'number-field/number-field.styles.ts',
    select: 'select/select.styles.ts',
    sidebar: 'sidebar/sidebar.styles.ts',
    surface: '_utils/surface.styles.ts',
    table: 'table/table.styles.ts',
    toggle: 'toggle/toggle.styles.ts',
  })) {
    rules[name] = await load(file);
  }
});

describe('surface material', () => {
  it('gives a ghost Card no fill, blur, or shadow', () => {
    render(<Card variant="ghost" data-testid="card" />);
    const card = screen.getByTestId('card');
    const css = rulesFor(card, rules.card);
    expect(css).toContain('background-color:transparent');
    expect(css).toContain('background-image:none');
    expect(css).toContain('backdrop-filter:none');
    expect(css).toContain('box-shadow:none');
    expect(css).not.toContain('when');
    expect(card).not.toHaveAttribute('data-surface');
  });

  it('turns off the blur of the content of a surface', () => {
    render(
      <Dialog.Root open>
        <Dialog.Portal>
          <Dialog.Popup>
            <Card data-testid="card" />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>,
    );
    for (const element of [screen.getByRole('dialog'), screen.getByTestId('card')]) {
      expect(element).toHaveAttribute('data-surface');
      const css = rulesFor(element, rules.surface);
      for (const hook of ['btn', 'field', 'panel']) {
        expect(css).toContain(`--mtx-${hook}-backdrop-filter:none`);
      }
      expect(css).toContain('--mtx-panel-bg:var(--mtx-panel-bg-nested)');
    }
    expect(rulesFor(screen.getByTestId('card'), rules.surface)).toMatch(
      /\[data-surface\] \*\)[^{]*\{[^}]*backdrop-filter:none/,
    );
  });

  it('drops the fill and the blur of a contained Table inside a surface', () => {
    render(
      <Table>
        <tbody />
      </Table>,
    );
    const frame = screen.getByRole('table').parentElement!;
    const css = rulesFor(frame, rules.table);
    expect(css).toMatch(
      /\[data-surface\] \*\)[^{]*\{[^}]*background-color:var\(--mtx-panel-bg-nested,/,
    );
    expect(rulesFor(frame, rules.surface)).toMatch(
      /\[data-surface\] \*\)[^{]*\{[^}]*backdrop-filter:none/,
    );
  });

  it('leaves the surface marks off a Table without a frame', () => {
    render(
      <Table contained={false}>
        <tbody />
      </Table>,
    );
    expect(screen.getByRole('table').parentElement).not.toHaveAttribute('data-surface');
  });

  it('paints Sidebar and Calendar with the panel hooks', () => {
    render(<Sidebar.Root data-testid="sidebar" />);
    render(<Calendar />);
    const calendar = screen.getByRole('grid').parentElement!;
    for (const css of [
      rulesFor(screen.getByTestId('sidebar'), rules.sidebar),
      rulesFor(calendar, rules.calendar),
    ]) {
      expect(css).toContain('background-color:var(--mtx-panel-bg,');
      expect(css).toContain('backdrop-filter:var(--mtx-panel-backdrop-filter,none)');
    }
  });

  it('does not turn off the panel hooks on the panels that read them', () => {
    render(<Sidebar.Root data-testid="sidebar" />);
    render(<Calendar />);
    for (const panel of [screen.getByTestId('sidebar'), screen.getByRole('grid').parentElement!]) {
      expect(rulesFor(panel, rules.surface)).not.toContain('--mtx-panel');
    }
  });

  it('drops the fill and the blur of a Calendar inside a Sidebar', () => {
    render(
      <Sidebar.Root data-testid="sidebar">
        <Calendar />
      </Sidebar.Root>,
    );
    expect(screen.getByTestId('sidebar')).toHaveAttribute('data-surface');
    const css = rulesFor(screen.getByRole('grid').parentElement!, rules.calendar);
    expect(css).toMatch(
      /\[data-surface\] \*\)[^{]*\{[^}]*background-color:var\(--mtx-panel-bg-nested,/,
    );
    expect(css).toMatch(/\[data-surface\] \*\)[^{]*\{[^}]*backdrop-filter:none/);
  });

  it.each(['select', 'combobox', 'date', 'dateRange', 'number'])(
    'paints the %s trigger with the field hooks',
    (name) => {
      const css = [...rules[name]!.values()].join('\n');
      expect(css).toContain('background-color:var(--mtx-field-bg,');
      expect(css).toContain('backdrop-filter:var(--mtx-field-backdrop-filter,none)');
    },
  );

  it('uses the field fill on the NumberField group', () => {
    render(<NumberField aria-label="Seats" />);
    const group = screen.getByRole('textbox').parentElement!;
    expect(rulesFor(group, rules.number)).toContain('--mtx-field-bg');
  });

  it('gives Toggle the button radius', () => {
    render(<Toggle>Bold</Toggle>);
    expect(rulesFor(screen.getByRole('button'), rules.toggle)).toContain(
      'border-radius:var(--mtx-btn-radius,',
    );
  });
});
