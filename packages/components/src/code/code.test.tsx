import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import { Code } from './code';

describe('Code', () => {
  it('renders inline code without crashing', () => {
    render(<Code>const x = 1</Code>);
    expect(screen.getByText('const x = 1')).toBeInTheDocument();
  });

  it('passes axe accessibility audit — inline', async () => {
    const { container } = render(
      <p>
        Use the <Code>useState</Code> hook.
      </p>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe accessibility audit — block', async () => {
    const { container } = render(
      <Code.Block>{`function hello() {\n  return 'world';\n}`}</Code.Block>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders as code element', () => {
    const { container } = render(<Code>test</Code>);
    expect(container.querySelector('code')).toBeInTheDocument();
  });

  it('renders Code.Block as pre > code', () => {
    const { container } = render(<Code.Block>const x = 1</Code.Block>);
    expect(container.querySelector('pre')).toBeInTheDocument();
    expect(container.querySelector('pre > code')).toBeInTheDocument();
  });

  it('renders Code.Block with multiline content', () => {
    const code = `function add(a, b) {\n  return a + b;\n}`;
    render(<Code.Block>{code}</Code.Block>);
    expect(screen.getByText(/function add/)).toBeInTheDocument();
  });
});
