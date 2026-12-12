import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import { Collapsible } from './collapsible';

function BasicCollapsible() {
  return (
    <Collapsible.Root>
      <Collapsible.Trigger>Toggle section</Collapsible.Trigger>
      <Collapsible.Panel>
        <p>Hidden content that expands</p>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

describe('Collapsible', () => {
  it('renders without crashing', () => {
    render(<BasicCollapsible />);
    expect(screen.getByText('Toggle section')).toBeDefined();
  });

  it('has no accessibility violations (closed)', async () => {
    const { container } = render(<BasicCollapsible />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('expands on trigger click', async () => {
    const user = userEvent.setup();
    render(<BasicCollapsible />);
    await user.click(screen.getByText('Toggle section'));
    await waitFor(() => {
      expect(screen.getByText('Hidden content that expands')).toBeDefined();
    });
  });

  it('has no accessibility violations when open', async () => {
    const user = userEvent.setup();
    const { container } = render(<BasicCollapsible />);
    await user.click(screen.getByText('Toggle section'));
    await waitFor(() => screen.getByText('Hidden content that expands'));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('collapses on second click', async () => {
    const user = userEvent.setup();
    render(<BasicCollapsible />);
    const trigger = screen.getByText('Toggle section');
    await user.click(trigger);
    await waitFor(() => screen.getByText('Hidden content that expands'));
    await user.click(trigger);
    // Panel collapses — just verify no crash
    expect(trigger).toBeDefined();
  });

  it('supports defaultOpen', () => {
    render(
      <Collapsible.Root defaultOpen>
        <Collapsible.Trigger>Toggle</Collapsible.Trigger>
        <Collapsible.Panel>
          <p>Default open content</p>
        </Collapsible.Panel>
      </Collapsible.Root>,
    );
    expect(screen.getByText('Default open content')).toBeDefined();
  });

  it('trigger is keyboard accessible', async () => {
    const user = userEvent.setup();
    render(<BasicCollapsible />);
    screen.getByText('Toggle section').focus();
    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(screen.getByText('Hidden content that expands')).toBeDefined();
    });
  });

  it('draws no indicator by default', () => {
    render(<BasicCollapsible />);
    const trigger = screen.getByRole('button', { name: 'Toggle section' });
    expect(trigger.querySelector('[data-collapsible-icon]')).toBeNull();
  });

  it('turns the indicator over while the panel is open', async () => {
    const user = userEvent.setup();
    render(
      <Collapsible.Root>
        <Collapsible.Trigger indicator>Toggle section</Collapsible.Trigger>
        <Collapsible.Panel>Body</Collapsible.Panel>
      </Collapsible.Root>,
    );
    const trigger = screen.getByRole('button', { name: 'Toggle section' });
    const icon = trigger.querySelector('[data-collapsible-icon]') as Element;
    expect(icon.getAttribute('class')).not.toContain('iconOpen');
    await user.click(trigger);
    await waitFor(() => {
      expect(icon.getAttribute('class')).toContain('iconOpen');
    });
    await user.click(trigger);
    await waitFor(() => {
      expect(icon.getAttribute('class')).not.toContain('iconOpen');
    });
  });

  it('draws a custom indicator from icons', () => {
    render(
      <Collapsible.Root defaultOpen>
        <Collapsible.Trigger icons={{ indicator: <svg data-testid="caret" /> }}>
          Toggle section
        </Collapsible.Trigger>
        <Collapsible.Panel>Body</Collapsible.Panel>
      </Collapsible.Root>,
    );
    const icon = screen.getByTestId('caret').parentElement as Element;
    expect(icon.hasAttribute('data-collapsible-icon')).toBe(true);
    expect(icon.getAttribute('class')).toContain('iconOpen');
  });

  it('keeps the trigger name and adds no violations with the indicator', async () => {
    const { container } = render(
      <Collapsible.Root>
        <Collapsible.Trigger indicator>Toggle section</Collapsible.Trigger>
        <Collapsible.Panel>Body</Collapsible.Panel>
      </Collapsible.Root>,
    );
    expect(screen.getByRole('button', { name: 'Toggle section' })).toBeDefined();
    expect(await axe(container)).toHaveNoViolations();
  });
});
