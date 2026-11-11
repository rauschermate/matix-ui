import * as stylex from '@stylexjs/stylex';
import { describe, expect, it } from 'vitest';
import { atomicClass, render, screen } from './test-utils';
import { Button } from './button';
import { Card } from './card';
import { Collapsible } from './collapsible';
import { Dialog } from './dialog';
import { Menu } from './menu';
import { Popover } from './popover';

// Breakathlon 00.2 and 40: a className that reaches a part from outside
// (Base UI render composition, or a stylex.props() spread) must not drop the
// part's own classes.

const probe = stylex.create({
  accent: { outlineColor: 'rebeccapurple' },
});

function classesOf(element: Element): string[] {
  return element.className.split(' ').filter(Boolean);
}

function outlineButtonClasses(): string[] {
  const { unmount } = render(<Button variant="outline">Reference</Button>);
  const classes = classesOf(screen.getByRole('button', { name: 'Reference' }));
  unmount();
  return classes;
}

describe('incoming className', () => {
  it('Collapsible.Trigger rendered as a Button keeps every Button class', () => {
    const button = outlineButtonClasses();
    render(
      <Collapsible.Root>
        <Collapsible.Trigger render={<Button variant="outline" />}>Toggle</Collapsible.Trigger>
        <Collapsible.Panel>Details</Collapsible.Panel>
      </Collapsible.Root>,
    );
    const trigger = screen.getByRole('button', { name: 'Toggle' });
    expect(classesOf(trigger)).toEqual(expect.arrayContaining(button));
    expect(trigger.className).not.toContain('collapsible__styles.trigger');
  });

  it('Collapsible.Trigger without render keeps its own look', () => {
    render(
      <Collapsible.Root>
        <Collapsible.Trigger>Toggle</Collapsible.Trigger>
      </Collapsible.Root>,
    );
    expect(screen.getByRole('button', { name: 'Toggle' }).className).toContain(
      'collapsible__styles.trigger',
    );
  });

  it('overlay triggers rendered as a Button keep every Button class', () => {
    const button = outlineButtonClasses();
    render(
      <>
        <Dialog.Root>
          <Dialog.Trigger render={<Button variant="outline" />}>Dialog</Dialog.Trigger>
        </Dialog.Root>
        <Popover.Root>
          <Popover.Trigger render={<Button variant="outline" />}>Popover</Popover.Trigger>
        </Popover.Root>
        <Menu.Root>
          <Menu.Trigger render={<Button variant="outline" />}>Menu</Menu.Trigger>
        </Menu.Root>
      </>,
    );
    for (const name of ['Dialog', 'Popover', 'Menu']) {
      expect(classesOf(screen.getByRole('button', { name }))).toEqual(
        expect.arrayContaining(button),
      );
    }
  });

  it('a stylex.props() spread on Button adds to the Button classes', () => {
    const button = outlineButtonClasses();
    render(
      <Button variant="outline" {...stylex.props(probe.accent)}>
        Spread
      </Button>,
    );
    const element = screen.getByRole('button', { name: 'Spread' });
    expect(classesOf(element)).toEqual(expect.arrayContaining(button));
    expect(element).toHaveClass(atomicClass(probe.accent));
  });

  it('a plain className on Card adds to the Card classes', () => {
    const cast = { className: 'my-card' } as unknown as Record<string, never>;
    render(
      <Card data-testid="card" {...cast}>
        Body
      </Card>,
    );
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('my-card');
    expect(card.className).toContain('card__styles.root');
  });
});
