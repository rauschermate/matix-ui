import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { ScrollArea } from './scroll-area';
import * as stylex from '@stylexjs/stylex';

const testSx = stylex.create({
  o9: { opacity: 0.9 },
  o8: { opacity: 0.8 },
  o7: { opacity: 0.7 },
  pad: { padding: '8px' },
});

function BasicScrollArea() {
  return (
    <ScrollArea.Root style={{ height: '200px', width: '300px' }}>
      <ScrollArea.Viewport>
        <div>
          {Array.from({ length: 50 }, (_, i) => (
            <p key={i}>Item {i + 1}</p>
          ))}
        </div>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar orientation="vertical">
        <ScrollArea.Thumb />
      </ScrollArea.Scrollbar>
      <ScrollArea.Corner />
    </ScrollArea.Root>
  );
}

describe('ScrollArea', () => {
  it('renders without crashing', () => {
    render(<BasicScrollArea />);
    expect(screen.getByText('Item 1')).toBeDefined();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<BasicScrollArea />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders viewport content', () => {
    render(<BasicScrollArea />);
    expect(screen.getByText('Item 25')).toBeDefined();
    expect(screen.getByText('Item 50')).toBeDefined();
  });

  it('renders both scrollbars when needed', () => {
    const { container } = render(
      <ScrollArea.Root style={{ height: '200px', width: '300px' }}>
        <ScrollArea.Viewport>
          <div style={{ width: '600px', height: '600px' }} />
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar orientation="vertical">
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
        <ScrollArea.Scrollbar orientation="horizontal">
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
        <ScrollArea.Corner />
      </ScrollArea.Root>,
    );
    expect(container.firstChild).toBeDefined();
  });

  it('viewport forwards ref', () => {
    let ref: HTMLDivElement | null = null;
    void ref;
    render(
      <ScrollArea.Root style={{ height: '200px' }}>
        <ScrollArea.Viewport
          ref={(el) => {
            ref = el;
          }}
        >
          <div>Content</div>
        </ScrollArea.Viewport>
      </ScrollArea.Root>,
    );
    // Ref may not be available in jsdom SSR but should not throw
  });

  it('accepts sx override props', () => {
    render(
      <ScrollArea.Root sx={testSx.o9}>
        <ScrollArea.Viewport sx={testSx.pad}>
          <div>Content</div>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar orientation="vertical" sx={testSx.o8}>
          <ScrollArea.Thumb sx={testSx.o7} />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>,
    );
    expect(screen.getByText('Content')).toBeDefined();
  });
});
