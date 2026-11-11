import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Tabs } from './tabs';
import { listMarker, styles } from './tabs.styles';
import { rulesFor, stylexRules } from '../test-stylex';

function BasicTabs() {
  return (
    <Tabs.Root defaultValue="tab1">
      <Tabs.List>
        <Tabs.Tab value="tab1">Tab 1</Tabs.Tab>
        <Tabs.Tab value="tab2">Tab 2</Tabs.Tab>
        <Tabs.Tab value="tab3">Tab 3</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="tab1">Panel 1 content</Tabs.Panel>
      <Tabs.Panel value="tab2">Panel 2 content</Tabs.Panel>
      <Tabs.Panel value="tab3">Panel 3 content</Tabs.Panel>
    </Tabs.Root>
  );
}

describe('Tabs', () => {
  it('renders without crashing', () => {
    render(<BasicTabs />);
    expect(screen.getByRole('tablist')).toBeDefined();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<BasicTabs />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders all tabs', () => {
    render(<BasicTabs />);
    expect(screen.getByRole('tab', { name: 'Tab 1' })).toBeDefined();
    expect(screen.getByRole('tab', { name: 'Tab 2' })).toBeDefined();
    expect(screen.getByRole('tab', { name: 'Tab 3' })).toBeDefined();
  });

  it('shows first tab panel by default', () => {
    render(<BasicTabs />);
    expect(screen.getByText('Panel 1 content')).toBeDefined();
  });

  it('switches panels on tab click', async () => {
    const user = userEvent.setup();
    render(<BasicTabs />);
    await user.click(screen.getByRole('tab', { name: 'Tab 2' }));
    expect(screen.getByText('Panel 2 content')).toBeDefined();
  });

  it('marks active tab as selected', async () => {
    const user = userEvent.setup();
    render(<BasicTabs />);
    const tab1 = screen.getByRole('tab', { name: 'Tab 1' });
    expect(tab1.getAttribute('aria-selected')).toBe('true');
    await user.click(screen.getByRole('tab', { name: 'Tab 2' }));
    expect(screen.getByRole('tab', { name: 'Tab 2' }).getAttribute('aria-selected')).toBe('true');
    expect(tab1.getAttribute('aria-selected')).toBe('false');
  });

  it('supports keyboard navigation with arrow keys', async () => {
    const user = userEvent.setup();
    render(<BasicTabs />);
    screen.getByRole('tab', { name: 'Tab 1' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Tab 2' }));
  });

  it('supports disabled tabs', async () => {
    render(
      <Tabs.Root defaultValue="tab1">
        <Tabs.List>
          <Tabs.Tab value="tab1">Tab 1</Tabs.Tab>
          <Tabs.Tab value="tab2" disabled>
            Tab 2
          </Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="tab1">Panel 1</Tabs.Panel>
        <Tabs.Panel value="tab2">Panel 2</Tabs.Panel>
      </Tabs.Root>,
    );
    const tab2 = screen.getByRole('tab', { name: 'Tab 2' });
    expect(tab2.getAttribute('aria-disabled')).toBe('true');
  });
});

describe('Tabs orientation', () => {
  it('renders vertical orientation', () => {
    render(
      <Tabs.Root defaultValue="one" orientation="vertical">
        <Tabs.List>
          <Tabs.Tab value="one">One</Tabs.Tab>
          <Tabs.Tab value="two">Two</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="one">Panel one</Tabs.Panel>
        <Tabs.Panel value="two">Panel two</Tabs.Panel>
      </Tabs.Root>,
    );
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('styles every part for the vertical layout', () => {
    const parts = (orientation: 'horizontal' | 'vertical') => {
      const { container, unmount } = render(
        <Tabs.Root defaultValue="one" orientation={orientation}>
          <Tabs.List>
            <Tabs.Tab value="one">One</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="one">Panel one</Tabs.Panel>
        </Tabs.Root>,
      );
      const root = container.firstElementChild as HTMLElement;
      const classes = [
        root.className,
        screen.getByRole('tablist').className,
        screen.getByRole('tab').className,
        screen.getByRole('tabpanel').className,
      ];
      unmount();
      return classes;
    };
    const horizontal = parts('horizontal');
    parts('vertical').forEach((className, i) => expect(className).not.toBe(horizontal[i]));
  });
});

describe('Tabs activation', () => {
  it('selects a tab when an arrow key moves focus to it', async () => {
    const user = userEvent.setup();
    render(<BasicTabs />);
    await user.click(screen.getByRole('tab', { name: 'Tab 1' }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Panel 2 content')).toBeDefined();
  });

  it('only moves focus when activateOnFocus is false', async () => {
    const user = userEvent.setup();
    render(
      <Tabs.Root defaultValue="tab1">
        <Tabs.List activateOnFocus={false}>
          <Tabs.Tab value="tab1">Tab 1</Tabs.Tab>
          <Tabs.Tab value="tab2">Tab 2</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="tab1">Panel 1</Tabs.Panel>
        <Tabs.Panel value="tab2">Panel 2</Tabs.Panel>
      </Tabs.Root>,
    );
    await user.click(screen.getByRole('tab', { name: 'Tab 1' }));
    await user.keyboard('{ArrowRight}');
    const tab2 = screen.getByRole('tab', { name: 'Tab 2' });
    expect(document.activeElement).toBe(tab2);
    expect(tab2).toHaveAttribute('aria-selected', 'false');
  });
});

describe('Tabs variant', () => {
  function classesOf(...list: StyleXStyles[]) {
    return stylex.props(...list).className?.split(/\s+/) ?? [];
  }

  function PillTabs({ override }: { override?: 'line' | 'pill' }) {
    return (
      <Tabs.Root defaultValue="one">
        <Tabs.List variant="pill">
          <Tabs.Tab value="one" variant={override}>
            One
          </Tabs.Tab>
          <Tabs.Tab value="two">Two</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="one">Panel one</Tabs.Panel>
        <Tabs.Panel value="two">Panel two</Tabs.Panel>
      </Tabs.Root>
    );
  }

  it('marks the List with its variant for the Tabs to read', () => {
    render(<PillTabs />);
    const list = screen.getByRole('tablist');
    expect(list).toHaveAttribute('data-variant', 'pill');
    for (const className of classesOf(listMarker)) {
      expect(list.classList).toContain(className);
    }
  });

  it('styles a Tab with no variant from the List', () => {
    render(<PillTabs />);
    const tab = screen.getByRole('tab', { name: 'One' });
    for (const className of classesOf(styles.tab, styles.tabSelectedInherited)) {
      expect(tab.classList).toContain(className);
    }
    for (const className of classesOf(styles.tabPill)) {
      expect(tab.classList).not.toContain(className);
    }
  });

  it('lets the Tab variant override the List', () => {
    render(<PillTabs override="line" />);
    const tab = screen.getByRole('tab', { name: 'One' });
    for (const className of classesOf(styles.tabLine, styles.tabSelected)) {
      expect(tab.classList).toContain(className);
    }
  });

  it('scrolls a long list and keeps an inset focus ring', async () => {
    const rules = await stylexRules(require.resolve('./tabs.styles.ts'));
    render(<BasicTabs />);
    const list = rulesFor(screen.getByRole('tablist'), rules);
    expect(list).toContain('overflow-x:auto');
    expect(list).toContain('max-width:100%');
    const tab = rulesFor(screen.getByRole('tab', { name: 'Tab 1' }), rules);
    expect(tab).toMatch(/:focus-visible[^{]*\{outline:2px solid/);
    expect(tab).toContain('outline-offset:-4px');
    expect(tab).toContain('font-family:inherit');
    expect(tab).toContain('text-decoration:none');
  });
});
