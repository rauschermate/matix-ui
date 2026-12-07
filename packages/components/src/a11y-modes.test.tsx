import { describe, expect, it } from 'vitest';
import { render, screen } from './test-utils';
import { rulesFor, stylexRules } from './test-stylex';
import { Accordion } from './accordion';
import { Avatar } from './avatar';
import { Badge } from './badge';
import { Breadcrumb } from './breadcrumb';
import { Button } from './button';
import { Calendar } from './calendar';
import { Card } from './card';
import { Code } from './code';
import { CodeBlock } from './code-block';
import { Combobox } from './combobox';
import { DatePicker } from './date-picker';
import { IconButton } from './icon-button';
import { Message } from './message';
import { Input } from './input';
import { NavigationMenu } from './navigation-menu';
import { Pagination } from './pagination';
import { Progress } from './progress';
import { Slider } from './slider';
import { Spinner } from './spinner';
import { Switch } from './switch';
import { Textarea } from './textarea';
import { Toggle } from './toggle';

// Breakathlon v1, attempts 00, 13, 20, 28, 34 and 35. jsdom applies no media
// queries, so these tests read the compiled rules for each part.

const HC = '@media (forced-colors: active)';
const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

async function rules(component: string) {
  return stylexRules(require.resolve(`./${component}/${component}.styles.ts`));
}

function part(container: HTMLElement, debugClass: string): Element {
  const el = container.querySelector(`[class~="${debugClass}"]`);
  if (!el) throw new Error(`No element with class ${debugClass}`);
  return el;
}

describe('forced colors', () => {
  it('solid fills opt out of the text backplate', async () => {
    const button = await rules('button');
    render(
      <>
        <Button>Save</Button>
        <Button variant="destructive">Delete</Button>
      </>,
    );
    expect(rulesFor(screen.getByRole('button', { name: 'Save' }), button)).toContain(
      'forced-color-adjust:none',
    );
    expect(rulesFor(screen.getByRole('button', { name: 'Delete' }), button)).toContain(
      'forced-color-adjust:none',
    );

    const badge = await rules('badge');
    render(<Badge variant="solid">New</Badge>);
    expect(rulesFor(screen.getByText('New'), badge)).toContain('forced-color-adjust:none');

    const iconButton = await rules('icon-button');
    render(
      <IconButton aria-label="Inbox" count={3}>
        <svg />
      </IconButton>,
    );
    expect(rulesFor(screen.getByText('3'), iconButton)).toContain('forced-color-adjust:none');
  });

  it('avatar, tracks, and the elevated card get an edge', async () => {
    const avatar = await rules('avatar');
    const { container } = render(<Avatar fallback="GH" />);
    expect(rulesFor(container.firstElementChild!, avatar)).toContain(`${HC}{`);
    expect(rulesFor(container.firstElementChild!, avatar)).toContain('outline:1px solid');

    const progress = await rules('progress');
    const p = render(<Progress value={40} aria-label="Upload" />);
    expect(rulesFor(part(p.container, 'progress__styles.track'), progress)).toContain(
      'outline:1px solid',
    );

    const slider = await rules('slider');
    const s = render(<Slider defaultValue={40} aria-label="Volume" />);
    expect(rulesFor(part(s.container, 'slider__styles.track'), slider)).toContain(
      'outline:1px solid',
    );

    const card = await rules('card');
    const c = render(<Card variant="elevated">Team</Card>);
    expect(rulesFor(c.container.firstElementChild!, card)).toMatch(
      /forced-colors: active\)\{[^}]*border-width:1px/,
    );
  });

  it('focus rings have a transparent outline that forced colors paints', async () => {
    const button = await rules('button');
    render(<Button>Save</Button>);
    expect(rulesFor(screen.getByRole('button'), button)).toMatch(
      /:focus-visible[^{]*\{outline:2px solid transparent/,
    );
  });

  it('text fields and calendar days keep a focus ring in forced colors', async () => {
    const ring = /:focus-visible[^{]*\{outline:2px solid transparent/;
    render(
      <>
        <Input aria-label="Name" />
        <Textarea aria-label="Bio" />
        <Calendar />
      </>,
    );
    expect(rulesFor(screen.getByRole('textbox', { name: 'Name' }), await rules('input'))).toMatch(
      ring,
    );
    expect(rulesFor(screen.getByRole('textbox', { name: 'Bio' }), await rules('textarea'))).toMatch(
      ring,
    );
    const day = screen.getAllByRole('gridcell')[10];
    const grid = await stylexRules(require.resolve('./calendar/calendar-grid.styles.ts'));
    expect(rulesFor(day, grid)).toMatch(ring);
  });

  it('a pressed Toggle takes Highlight', async () => {
    const toggle = await rules('toggle');
    render(
      <Toggle defaultPressed aria-label="Bold">
        B
      </Toggle>,
    );
    expect(rulesFor(screen.getByRole('button', { name: 'Bold' }), toggle)).toContain(
      'forced-color-adjust:none',
    );
  });
});

describe('slider focus', () => {
  it('rings the thumb when its input has keyboard focus', async () => {
    const slider = await rules('slider');
    const { container } = render(<Slider defaultValue={40} aria-label="Volume" />);
    const thumbRules = rulesFor(part(container, 'slider__styles.thumb'), slider);
    expect(thumbRules).toMatch(/:has\(:focus-visible\)[^{]*\{box-shadow:0 0 0 2px/);
  });
});

describe('reduced motion', () => {
  it('slows the spinner instead of stopping it', async () => {
    const spinner = await rules('spinner');
    const { container } = render(<Spinner label="Loading" />);
    const svgRules = rulesFor(container.querySelector('svg')!, spinner);
    expect(svgRules).toContain(`${NO_MOTION}{`);
    expect(svgRules).toMatch(/reduce\)\{[^}]*animation-duration:1\.5s/);
    expect(svgRules).not.toContain('animation-name:none');
  });

  it('fills the indeterminate bar and pulses it', async () => {
    const progress = await rules('progress');
    const { container } = render(<Progress aria-label="Loading" />);
    const indicator = rulesFor(
      part(container, 'progress__styles.indicatorIndeterminate'),
      progress,
    );
    expect(indicator).toMatch(/reduce\)\{[^}]*width:100%/);
    expect(indicator).not.toContain('indeterminateProgress');
  });
});

describe('RTL', () => {
  it('moves the checked Switch thumb toward the inline end', async () => {
    const sw = await rules('switch');
    const { container } = render(<Switch aria-label="Alerts" defaultChecked />);
    const thumb = rulesFor(part(container, 'switch__styles.thumbChecked'), sw);
    expect(thumb).toContain('margin-inline-start:18px');
    expect(thumb).not.toContain('translateX');
  });

  it('flips the Pagination and Breadcrumb chevrons', async () => {
    const pagination = await rules('pagination');
    const p = render(
      <Pagination>
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous href="#" />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Next href="#" />
          </Pagination.Item>
        </Pagination.List>
      </Pagination>,
    );
    for (const svg of p.container.querySelectorAll('svg')) {
      // The flip sits on the wrapper, so an icon from the `icons` prop flips too.
      expect(rulesFor(svg.parentElement as Element, pagination)).toMatch(
        /\[dir="rtl"\] \*\)[^{]*\{transform:scaleX\(-1\)/,
      );
    }

    const breadcrumb = await rules('breadcrumb');
    const b = render(
      <Breadcrumb>
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#">Home</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item>
            <Breadcrumb.Page>Docs</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb>,
    );
    expect(rulesFor(b.container.querySelector('svg')!, breadcrumb)).toMatch(
      /\[dir="rtl"\] \*\)[^{]*\{transform:scaleX\(-1\)/,
    );
  });

  it('renders code left to right', () => {
    const { container } = render(
      <>
        <Code>bun add</Code>
        <Code.Block>{'import { Button } from "x";'}</Code.Block>
      </>,
    );
    expect(container.querySelector('pre')).toHaveAttribute('dir', 'ltr');
    expect(screen.getByText('bun add')).toHaveAttribute('dir', 'ltr');
  });

  it('renders CodeBlock content left to right in an RTL page', () => {
    render(
      <div dir="rtl">
        <CodeBlock.Root>
          <CodeBlock.Content>{'import { Button } from "x";'}</CodeBlock.Content>
        </CodeBlock.Root>
      </div>,
    );
    expect(screen.getByRole('region', { name: 'Code' })).toHaveAttribute('dir', 'ltr');
  });

  it('puts the Message bubble and avatar on the inline end through logical properties', async () => {
    const message = await rules('message');
    const { container } = render(
      <div dir="rtl">
        <Message.Root from="user">
          <Message.Avatar fallback="M" />
          <Message.Content>Text</Message.Content>
        </Message.Root>
      </div>,
    );
    const root = rulesFor(container.querySelector('[data-message]')!, message);
    const avatar = rulesFor(container.querySelector('[data-message-avatar]')!, message);
    const content = rulesFor(container.querySelector('[data-message-content]')!, message);
    expect(root).toContain('padding-inline-end:calc(');
    expect(avatar).toMatch(/\[data-from="user"\][^{]*\{inset-inline-end:0/);
    expect(content).toMatch(/\[data-from="user"\][^{]*\{align-self:flex-end/);
    for (const css of [root, avatar, content])
      expect(css).not.toMatch(
        /[{;](left|right|margin-left|margin-right|padding-left|padding-right):/,
      );
  });
});

describe('native font', () => {
  it('native button parts inherit the page font', async () => {
    const accordion = await rules('accordion');
    render(
      <Accordion.Root>
        <Accordion.Item value="a">
          <Accordion.Header>
            <Accordion.Trigger>Question</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel>Answer</Accordion.Panel>
        </Accordion.Item>
      </Accordion.Root>,
    );
    expect(rulesFor(screen.getByRole('button', { name: 'Question' }), accordion)).toContain(
      'font-family:inherit',
    );

    const nav = await rules('navigation-menu');
    render(
      <NavigationMenu.Root>
        <NavigationMenu.List>
          <NavigationMenu.Item>
            <NavigationMenu.Trigger>Products</NavigationMenu.Trigger>
          </NavigationMenu.Item>
        </NavigationMenu.List>
      </NavigationMenu.Root>,
    );
    expect(rulesFor(screen.getByRole('button', { name: /Products/ }), nav)).toContain(
      'font-family:inherit',
    );

    const datePicker = await rules('date-picker');
    render(<DatePicker aria-label="Start date" />);
    expect(rulesFor(screen.getByRole('button', { name: /Start date/ }), datePicker)).toContain(
      'font-family:inherit',
    );

    const combobox = await rules('combobox');
    render(<Combobox options={[{ value: 'a', label: 'A' }]} aria-label="Country" />);
    expect(
      rulesFor(screen.getByRole('button', { name: 'Show options', hidden: true }), combobox),
    ).toContain('font-family:inherit');
  });
});

describe('content-site list rules', () => {
  it('Pagination wraps and list items reset their margins', async () => {
    const pagination = await rules('pagination');
    const { container } = render(
      <Pagination>
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Link href="#">1</Pagination.Link>
          </Pagination.Item>
        </Pagination.List>
      </Pagination>,
    );
    expect(rulesFor(container.querySelector('ul')!, pagination)).toContain('flex-wrap:wrap');
    expect(rulesFor(container.querySelector('li')!, pagination)).toContain('{margin:0}');

    const breadcrumb = await rules('breadcrumb');
    const b = render(
      <Breadcrumb>
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#">Home</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator />
        </Breadcrumb.List>
      </Breadcrumb>,
    );
    for (const li of b.container.querySelectorAll('li')) {
      expect(rulesFor(li, breadcrumb)).toContain('{margin:0}');
    }
  });
});
