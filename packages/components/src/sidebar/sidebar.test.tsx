import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { useState } from 'react';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, fireEvent, render, screen } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { Sidebar, type SidebarRootProps, type SidebarWidth } from './sidebar';

const testSx = stylex.create({ custom: { color: 'red' } });
const styleFile = require.resolve('./sidebar.styles.ts');

function Nav(props: SidebarRootProps) {
  return (
    <Sidebar.Root data-testid="root" {...props}>
      <Sidebar.Header>
        <Sidebar.Item icon={<svg />}>Acme</Sidebar.Item>
      </Sidebar.Header>
      <Sidebar.Content aria-label="Main">
        <Sidebar.Item href="/inbox" icon={<svg />} count={4}>
          Inbox
        </Sidebar.Item>
        <Sidebar.Section label="Your teams">
          <Sidebar.Item href="/engineering">Engineering</Sidebar.Item>
          <Sidebar.Group aria-label="Engineering">
            <Sidebar.Item href="/engineering/issues" aria-current="page">
              Issues
            </Sidebar.Item>
          </Sidebar.Group>
        </Sidebar.Section>
      </Sidebar.Content>
      <Sidebar.Footer>
        <Sidebar.Item>Help</Sidebar.Item>
      </Sidebar.Footer>
    </Sidebar.Root>
  );
}

const root = () => screen.getByTestId('root');
const handle = () => screen.getByRole('separator', { name: 'Resize sidebar' });

describe('Sidebar', () => {
  it('starts full and puts the items in a nav landmark', () => {
    render(<Nav />);
    expect(root()).toHaveAttribute('data-width', 'full');
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Inbox 4' })).toHaveAttribute('href', '/inbox');
  });

  it('renders an item without href as a button', () => {
    render(<Nav />);
    expect(screen.getByRole('button', { name: 'Help' })).toHaveAttribute('type', 'button');
  });

  it('renders an item through `render`', () => {
    render(
      <Sidebar.Root>
        <Sidebar.Item render={<a href="/docs" data-router="" />} aria-current="page">
          Docs
        </Sidebar.Item>
      </Sidebar.Root>,
    );
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('data-router');
    expect(link).toHaveAttribute('aria-current', 'page');
  });

  it('disables a button item, and marks a link item with aria-disabled', () => {
    render(
      <Sidebar.Root>
        <Sidebar.Item disabled>Archive</Sidebar.Item>
        <Sidebar.Item href="/trash" disabled>
          Trash
        </Sidebar.Item>
      </Sidebar.Root>,
    );
    expect(screen.getByRole('button', { name: 'Archive' })).toBeDisabled();
    expect(screen.getByRole('link', { name: 'Trash' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('hides the icon from assistive technology', () => {
    render(<Nav />);
    const icon = screen.getByRole('link', { name: 'Inbox 4' }).querySelector('svg')!;
    expect(icon.parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('opens and closes a section from its label', async () => {
    const { user } = render(<Nav />);
    const trigger = screen.getByRole('button', { name: 'Your teams' });
    const group = screen.getByRole('group', { name: 'Your teams' });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(group).toHaveAttribute('hidden');
    // The rail and the compact width still show the items of a closed section.
    expect(screen.getByText('Engineering')).toBeInTheDocument();
  });

  it('starts a section closed with defaultOpen={false}', () => {
    render(
      <Sidebar.Root>
        <Sidebar.Section label="Archive" defaultOpen={false}>
          <Sidebar.Item>Old</Sidebar.Item>
        </Sidebar.Section>
      </Sidebar.Root>,
    );
    expect(screen.getByRole('button', { name: 'Archive' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('renders a plain heading when the section is not collapsible', () => {
    render(
      <Sidebar.Root>
        <Sidebar.Section label="Overview" collapsible={false}>
          <Sidebar.Item>Dashboard</Sidebar.Item>
        </Sidebar.Section>
      </Sidebar.Root>,
    );
    expect(screen.queryByRole('button', { name: 'Overview' })).toBeNull();
    expect(screen.getByRole('group', { name: 'Overview' })).toContainElement(
      screen.getByRole('button', { name: 'Dashboard' }),
    );
  });

  it('describes the handle as a vertical separator with three values', () => {
    render(<Nav defaultWidth="compact" />);
    const separator = handle();
    expect(separator).toHaveAttribute('tabindex', '0');
    expect(separator).toHaveAttribute('aria-orientation', 'vertical');
    expect(separator).toHaveAttribute('aria-controls', root().id);
    expect(separator).toHaveAttribute('aria-valuenow', '1');
    expect(separator).toHaveAttribute('aria-valuetext', 'Icons and labels');
  });

  it('steps through the widths with the arrow keys, Home, and End', () => {
    const onWidthChange = vi.fn();
    render(<Nav onWidthChange={onWidthChange} />);
    fireEvent.keyDown(handle(), { key: 'ArrowLeft' });
    expect(root()).toHaveAttribute('data-width', 'compact');
    fireEvent.keyDown(handle(), { key: 'ArrowLeft' });
    expect(root()).toHaveAttribute('data-width', 'rail');
    expect(handle()).toHaveAttribute('aria-valuetext', 'Icons only');
    fireEvent.keyDown(handle(), { key: 'ArrowLeft' });
    expect(root()).toHaveAttribute('data-width', 'rail');
    fireEvent.keyDown(handle(), { key: 'End' });
    expect(root()).toHaveAttribute('data-width', 'full');
    fireEvent.keyDown(handle(), { key: 'Home' });
    expect(root()).toHaveAttribute('data-width', 'rail');
    expect(onWidthChange.mock.calls.map(([width]) => width)).toEqual([
      'compact',
      'rail',
      'full',
      'rail',
    ]);
  });

  it('toggles the rail with Enter and comes back to the last open width', () => {
    render(<Nav defaultWidth="compact" />);
    fireEvent.keyDown(handle(), { key: 'Enter' });
    expect(root()).toHaveAttribute('data-width', 'rail');
    fireEvent.keyDown(handle(), { key: 'Enter' });
    expect(root()).toHaveAttribute('data-width', 'compact');
  });

  it('snaps a drag to the nearest width', () => {
    const onWidthChange = vi.fn();
    render(<Nav onWidthChange={onWidthChange} />);
    root().getBoundingClientRect = () => ({ left: 0, right: 264, width: 264 }) as DOMRect;
    fireEvent.pointerDown(handle(), { button: 0, clientX: 264, pointerId: 1 });
    fireEvent.pointerMove(handle(), { clientX: 150, pointerId: 1 });
    expect(root()).toHaveAttribute('data-resizing');
    expect(root()).toHaveAttribute('data-width', 'compact');
    expect(root().style.getPropertyValue('--mtx-sidebar-drag')).toBe('150px');
    expect(onWidthChange).not.toHaveBeenCalled();
    fireEvent.pointerUp(handle(), { clientX: 150, pointerId: 1 });
    expect(root()).not.toHaveAttribute('data-resizing');
    expect(root().style.getPropertyValue('--mtx-sidebar-drag')).toBe('');
    expect(root()).toHaveAttribute('data-width', 'compact');
    expect(onWidthChange).toHaveBeenCalledWith('compact');
  });

  it('toggles the rail on a click of the handle', () => {
    render(<Nav />);
    fireEvent.pointerDown(handle(), { button: 0, clientX: 264, pointerId: 1 });
    fireEvent.pointerUp(handle(), { clientX: 265, pointerId: 1 });
    expect(root()).toHaveAttribute('data-width', 'rail');
  });

  it('follows the width prop in controlled mode', () => {
    function Controlled({ accept }: { accept: boolean }) {
      const [width, setWidth] = useState<SidebarWidth>('full');
      return <Nav width={width} onWidthChange={(next) => accept && setWidth(next)} />;
    }
    const { unmount } = render(<Controlled accept />);
    fireEvent.keyDown(handle(), { key: 'Home' });
    expect(root()).toHaveAttribute('data-width', 'rail');
    unmount();

    render(<Controlled accept={false} />);
    fireEvent.keyDown(handle(), { key: 'Home' });
    expect(root()).toHaveAttribute('data-width', 'full');
    expect(handle()).toHaveAttribute('aria-valuetext', 'Full');
  });

  it('leaves the handle out with resizable={false}', () => {
    render(<Nav resizable={false} />);
    expect(screen.queryByRole('separator')).toBeNull();
  });

  it('translates the handle text through labels', () => {
    render(<Nav labels={{ handle: 'Seitenleiste', full: 'Voll' }} />);
    expect(screen.getByRole('separator', { name: 'Seitenleiste' })).toHaveAttribute(
      'aria-valuetext',
      'Voll',
    );
  });

  it('truncates a long label with an ellipsis', async () => {
    const rules = await stylexRules(styleFile);
    render(<Nav />);
    const label = screen.getByText('Engineering');
    expect(rulesFor(label, rules)).toContain('text-overflow:ellipsis');
    expect(rulesFor(label, rules)).toContain('min-width:0');
  });

  it('turns off the width transition for reduced motion and during a drag', async () => {
    const rules = await stylexRules(styleFile);
    render(<Nav />);
    const css = rulesFor(root(), rules);
    expect(css).toMatch(/prefers-reduced-motion: reduce[^\n]*transition-duration:0s/);
    expect(css).toMatch(/\[data-resizing\][^\n]*transition-duration:0s/);
  });

  it('applies sx to every part', () => {
    render(
      <Sidebar.Root sx={testSx.custom} data-testid="root">
        <Sidebar.Header sx={testSx.custom} data-testid="header" />
        <Sidebar.Content sx={testSx.custom} data-testid="content">
          <Sidebar.Section sx={testSx.custom} data-testid="section" label="A">
            <Sidebar.Item sx={testSx.custom}>Item</Sidebar.Item>
          </Sidebar.Section>
          <Sidebar.Group sx={testSx.custom} data-testid="group" />
        </Sidebar.Content>
        <Sidebar.Footer sx={testSx.custom} data-testid="footer" />
      </Sidebar.Root>,
    );
    const custom = atomicClass(testSx.custom);
    for (const id of ['root', 'header', 'content', 'section', 'group', 'footer']) {
      expect(screen.getByTestId(id).className).toContain(custom);
    }
    expect(screen.getByRole('button', { name: 'Item' }).className).toContain(custom);
  });

  it('has no axe violations', async () => {
    const { container } = render(<Nav />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
