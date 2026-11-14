import { describe, expect, it } from 'vitest';
import { render, screen } from './test-utils';
import { rulesFor, stylexRules } from './test-stylex';
import { AlertBanner } from './alert-banner';
import { Avatar } from './avatar';
import { Calendar } from './calendar';
import { Combobox } from './combobox';
import { DatePicker } from './date-picker';
import { DateRangePicker } from './date-range-picker';
import { Drawer } from './drawer';
import { Kbd } from './kbd';
import { NumberField } from './number-field';
import { Separator } from './separator';
import { Skeleton } from './skeleton';
import { Slider } from './slider';
import { Spinner } from './spinner';
import { ToastProvider } from './toast';
import { VisuallyHidden } from './visually-hidden';

// Attribute pass-through, translatable screen-reader text, and RTL sides.

describe('attribute pass-through', () => {
  it('passes HTML attributes to the display components', () => {
    render(
      <>
        <VisuallyHidden id="hint">Hint</VisuallyHidden>
        <Avatar alt="Ada" lang="en" data-testid="avatar" />
        <Separator data-testid="separator" />
        <Skeleton data-testid="skeleton" aria-describedby="hint" />
        <Spinner id="spinner" />
        <Kbd.Group keys={['K']} data-testid="kbd" />
      </>,
    );
    expect(screen.getByText('Hint')).toHaveAttribute('id', 'hint');
    expect(screen.getByTestId('avatar')).toHaveAttribute('lang', 'en');
    expect(screen.getByTestId('separator')).toHaveAttribute('role', 'none');
    expect(screen.getByTestId('skeleton')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('status')).toHaveAttribute('id', 'spinner');
    expect(screen.getByTestId('kbd')).toBeInTheDocument();
  });

  it('lets AlertBanner take a status role', () => {
    render(<AlertBanner role="status" variant="success" title="Payment received" />);
    expect(screen.getByRole('status')).toHaveTextContent('Payment received');
  });

  it('passes id and aria-describedby to the DatePicker trigger', () => {
    render(
      <>
        <span id="due-hint">Pick a weekday</span>
        <DatePicker id="due" aria-label="Due date" aria-describedby="due-hint" />
      </>,
    );
    const trigger = screen.getByRole('button', { name: /^Due date/ });
    expect(trigger).toHaveAttribute('id', 'due');
    expect(trigger).toHaveAccessibleDescription('Pick a weekday');
  });

  it('keeps the value in a DatePicker name from aria-labelledby', () => {
    render(
      <>
        <span id="due-label">Due date</span>
        <DatePicker aria-labelledby="due-label" defaultValue={new Date(2026, 0, 15)} />
      </>,
    );
    expect(screen.getByRole('button', { name: /^Due date .*2026/ })).toBeInTheDocument();
  });

  it('gives each Slider thumb its own name', () => {
    render(
      <Slider
        defaultValue={[2, 5]}
        getAriaLabel={(index) => (index === 0 ? 'Minimum price' : 'Maximum price')}
        aria-describedby="price-hint"
      />,
    );
    const [min, max] = screen.getAllByRole('slider');
    expect(min).toHaveAccessibleName('Minimum price');
    expect(max).toHaveAccessibleName('Maximum price');
    expect(min).toHaveAttribute('aria-describedby', 'price-hint');
  });

  it('puts NumberField aria-describedby on the input', () => {
    render(<NumberField aria-label="Seats" aria-describedby="seats-hint" />);
    expect(screen.getByRole('textbox', { name: 'Seats' })).toHaveAttribute(
      'aria-describedby',
      'seats-hint',
    );
  });
});

describe('screen-reader text', () => {
  it('makes Spinner decorative with label null', () => {
    const { container } = render(<Spinner label={null} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('reads the AlertBanner srLabel before the title', () => {
    render(<AlertBanner role="status" variant="warning" srLabel="Warning:" title="Quota at 90%" />);
    expect(screen.getByRole('status')).toHaveTextContent(/^Warning: Quota at 90%/);
  });

  it('reads the Kbd.Group label instead of the key symbols', () => {
    render(<Kbd.Group keys={['⌘', 'K']} label="Command K" data-testid="chord" />);
    const chord = screen.getByTestId('chord');
    expect(screen.getByText('Command K')).toBeInTheDocument();
    for (const key of chord.querySelectorAll('kbd')) {
      expect(key.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });
});

describe('translatable labels', () => {
  it('translates the Calendar navigation', () => {
    render(<Calendar labels={{ previousMonth: 'Mois précédent', nextMonth: 'Mois suivant' }} />);
    expect(screen.getByRole('button', { name: 'Mois précédent' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mois suivant' })).toBeInTheDocument();
  });

  it('translates the DatePicker popup, grid and navigation', async () => {
    const { user } = render(
      <DatePicker
        placeholder="Choisir"
        labels={{ popup: 'Choisir une date', grid: 'Calendrier', nextMonth: 'Mois suivant' }}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Choisir' }));
    expect(await screen.findByRole('dialog', { name: 'Choisir une date' })).toBeInTheDocument();
    expect(screen.getByRole('grid', { name: 'Calendrier' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mois suivant' })).toBeInTheDocument();
  });

  it('translates the DateRangePicker navigation', async () => {
    const { user } = render(
      <DateRangePicker placeholder="Choisir" labels={{ previousMonth: 'Mois précédent' }} />,
    );
    await user.click(screen.getByRole('button', { name: 'Choisir' }));
    expect(await screen.findByRole('button', { name: 'Mois précédent' })).toBeInTheDocument();
  });

  it('translates the NumberField buttons and role description', () => {
    render(
      <NumberField
        aria-label="Places"
        labels={{ decrement: 'Moins', increment: 'Plus', roleDescription: 'Champ numérique' }}
      />,
    );
    expect(screen.getByRole('button', { name: 'Moins' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Plus' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Places' })).toHaveAttribute(
      'aria-roledescription',
      'Champ numérique',
    );
  });

  it('translates the Combobox trigger', () => {
    render(
      <Combobox aria-label="Pays" options={[]} labels={{ trigger: 'Afficher les options' }} />,
    );
    expect(screen.getByRole('button', { name: 'Afficher les options' })).toBeInTheDocument();
  });

  it('translates the Toast region', () => {
    render(<ToastProvider labels={{ region: 'Notifications FR' }} />);
    expect(screen.getByRole('region', { name: 'Notifications FR' })).toBeInTheDocument();
  });
});

describe('logical sides', () => {
  it('places a start Drawer with logical properties', async () => {
    const rules = await stylexRules(require.resolve('./drawer/drawer.styles.ts'));
    render(
      <Drawer.Root defaultOpen>
        <Drawer.Portal>
          <Drawer.Popup side="start" aria-label="Filters">
            Filters
          </Drawer.Popup>
        </Drawer.Portal>
      </Drawer.Root>,
    );
    const css = rulesFor(await screen.findByRole('dialog', { name: 'Filters' }), rules);
    expect(css).toContain('inset-inline-start:0}');
    expect(css).toMatch(/\[dir="rtl"\][^{]*\{animation-name/);
  });
});
