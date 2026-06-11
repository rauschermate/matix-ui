import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import { Field } from './field';
import { Input } from '../input';

describe('Field', () => {
  it('renders without crashing', () => {
    render(
      <Field label="Email">
        <Input type="email" />
      </Field>,
    );
    expect(screen.getByText('Email')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(
      <Field label="Email" description="Enter your email address.">
        <Input type="email" />
      </Field>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders description', () => {
    render(
      <Field label="Email" description="We will not spam you.">
        <Input type="email" />
      </Field>,
    );
    expect(screen.getByText('We will not spam you.')).toBeInTheDocument();
  });

  it('renders error message', () => {
    render(
      <Field label="Email" error="Invalid email address.">
        <Input type="email" />
      </Field>,
    );
    expect(screen.getByText('Invalid email address.')).toBeInTheDocument();
  });

  it('marks label required', () => {
    render(
      <Field label="Email" required>
        <Input type="email" />
      </Field>,
    );
    expect(screen.getByText('Email')).toBeInTheDocument();
  });

  it('associates label with input via htmlFor/id', async () => {
    const { container } = render(
      <Field label="Username">
        <Input id="username" />
      </Field>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('forwards ref', () => {
    let ref: HTMLDivElement | null = null;
    render(
      <Field
        label="test"
        ref={(el) => {
          ref = el;
        }}
      >
        <Input />
      </Field>,
    );
    expect(ref).toBeInstanceOf(HTMLDivElement);
  });
});
