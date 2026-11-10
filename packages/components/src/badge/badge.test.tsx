import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Badge } from './badge';
import { styles } from './badge.styles';
import * as stylex from '@stylexjs/stylex';

const testSx = stylex.create({ custom: { opacity: 0.8 } });

describe('Badge', () => {
  it('renders without crashing', () => {
    render(<Badge>New</Badge>);
    expect(screen.getByText('New')).toBeDefined();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Badge>Beta</Badge>);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders all variants without accessibility violations', async () => {
    const variants = [
      'solid',
      'outline',
      'soft',
      'success',
      'warning',
      'info',
      'destructive',
    ] as const;
    for (const variant of variants) {
      const { container } = render(<Badge variant={variant}>Badge</Badge>);
      expect(await axe(container)).toHaveNoViolations();
    }
  });

  it('renders all sizes', () => {
    const sizes = ['sm', 'md', 'lg'] as const;
    for (const size of sizes) {
      const { unmount } = render(<Badge size={size}>Badge {size}</Badge>);
      expect(screen.getByText(`Badge ${size}`)).toBeDefined();
      unmount();
    }
  });

  it('renders as a span element', () => {
    const { container } = render(<Badge>Label</Badge>);
    expect(container.querySelector('span')).toBeDefined();
  });

  it('accepts sx override prop', () => {
    render(<Badge sx={testSx.custom}>Custom</Badge>);
    expect(screen.getByText('Custom')).toBeDefined();
  });

  it('applies the warning variant styles', () => {
    render(<Badge variant="warning">Pending</Badge>);
    const badge = screen.getByText('Pending');
    for (const className of stylex.props(styles.warning).className?.split(/\s+/) ?? []) {
      expect(badge.classList).toContain(className);
    }
  });

  it('forwards HTML attributes to the span', () => {
    render(
      <Badge aria-hidden="true" data-testid="count" id="unread" title="Unread">
        3
      </Badge>,
    );
    const badge = screen.getByTestId('count');
    expect(badge.getAttribute('aria-hidden')).toBe('true');
    expect(badge.id).toBe('unread');
    expect(badge.title).toBe('Unread');
  });
});
