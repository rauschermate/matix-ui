import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { describe, expect, it } from 'vitest';
import { render, screen } from './test-utils';
import { Badge } from './badge';
import { Breadcrumb } from './breadcrumb';
import { Button } from './button';
import { Collapsible } from './collapsible';
import { Field } from './field';
import { Input } from './input';
import { Skeleton } from './skeleton';
import { Tabs } from './tabs';
import { Toggle } from './toggle';

// MATIX-133: a StyleX dynamic style in `sx` is a class plus an inline value.
// Each part must put both on its element.

const probe = stylex.create({
  tone: (color: string) => ({ color }),
  width: (width: string) => ({ width }),
});

const RED = 'rgb(255, 0, 0)';
const BLUE = 'rgb(0, 0, 255)';

function expectDynamic(element: HTMLElement, style: StyleXStyles) {
  const { className, style: inline } = stylex.props(style);
  for (const name of className!.split(' ')) expect(element).toHaveClass(name);
  expect(Object.keys(inline!).length).toBeGreaterThan(0);
  for (const [name, value] of Object.entries(inline!)) {
    expect(element.style.getPropertyValue(name)).toBe(String(value));
  }
}

describe('dynamic sx', () => {
  it('reaches a plain element part (Badge)', () => {
    render(<Badge sx={probe.tone(RED)}>Bug</Badge>);
    expectDynamic(screen.getByText('Bug'), probe.tone(RED));
  });

  it('reaches Button, which builds its classes from the Base UI state', () => {
    render(<Button sx={probe.width('240px')}>Assign</Button>);
    expectDynamic(screen.getByRole('button', { name: 'Assign' }), probe.width('240px'));
  });

  it('reaches parts with a state className function (Toggle, Tabs.Tab)', () => {
    render(
      <>
        <Toggle aria-label="Bold" sx={probe.tone(RED)} />
        <Tabs.Root defaultValue="a">
          <Tabs.List>
            <Tabs.Tab value="a" sx={probe.tone(BLUE)}>
              Overview
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.Root>
      </>,
    );
    expectDynamic(screen.getByRole('button', { name: 'Bold' }), probe.tone(RED));
    expectDynamic(screen.getByRole('tab', { name: 'Overview' }), probe.tone(BLUE));
  });

  it('reaches the element that `render` puts in place of the part', () => {
    render(
      <>
        <Button render={<a href="/docs" />} sx={probe.tone(RED)}>
          Docs
        </Button>
        <Breadcrumb.Link render={<a href="/home" />} sx={probe.tone(BLUE)}>
          Home
        </Breadcrumb.Link>
      </>,
    );
    expectDynamic(screen.getByRole('link', { name: 'Docs' }), probe.tone(RED));
    expectDynamic(screen.getByRole('link', { name: 'Home' }), probe.tone(BLUE));
  });

  it('carries the outer part style through render composition', () => {
    render(
      <Collapsible.Root>
        <Collapsible.Trigger sx={probe.tone(RED)} render={<Button variant="outline" />}>
          Toggle
        </Collapsible.Trigger>
      </Collapsible.Root>,
    );
    expectDynamic(screen.getByRole('button', { name: 'Toggle' }), probe.tone(RED));
  });

  it('merges with a style that the part sets or receives', () => {
    render(
      <>
        <Skeleton data-testid="skeleton" height={12} sx={probe.tone(RED)} />
        <Toggle aria-label="Italic" style={() => ({ marginTop: '3px' })} sx={probe.tone(BLUE)} />
      </>,
    );
    const skeleton = screen.getByTestId('skeleton');
    expectDynamic(skeleton, probe.tone(RED));
    expect(skeleton.style.height).toBe('12px');
    const toggle = screen.getByRole('button', { name: 'Italic' });
    expectDynamic(toggle, probe.tone(BLUE));
    expect(toggle.style.marginTop).toBe('3px');
  });

  it('reaches Input with and without an adornment, and Field part overrides', () => {
    render(
      <>
        <Input aria-label="Plain" sx={probe.width('120px')} />
        <Input aria-label="Search" prefix="@" data-testid="search" sx={probe.width('160px')} />
        <Field label="Name" labelSx={probe.tone(RED)}>
          <Input />
        </Field>
      </>,
    );
    expectDynamic(screen.getByRole('textbox', { name: 'Plain' }), probe.width('120px'));
    const search = screen.getByRole('textbox', { name: 'Search' });
    expectDynamic(search.parentElement!, probe.width('160px'));
    expect(search.style.length).toBe(0);
    expectDynamic(screen.getByText('Name'), probe.tone(RED));
  });
});
