import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import * as stylex from '@stylexjs/stylex';
import { Field } from './field';
import { Form } from '../form';
import { rulesFor, stylexRules } from '../test-stylex';
import { atomicClass } from '../test-utils';

const partSx = stylex.create({
  label: { fontSize: '14px' },
  description: { fontSize: '13px' },
  error: { fontWeight: 700 },
});
import { Input } from '../input';
import { Textarea } from '../textarea';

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

  it('shows the required mark when the control is required', async () => {
    const rules = await stylexRules(require.resolve('./field.styles.ts'));
    const { container } = render(
      <Field label="Email">
        <Input required />
      </Field>,
    );
    const root = rulesFor(container.firstElementChild!, rules);
    expect(root).toMatch(/:has\(:required\)[^{]*\{--mtx-field-required-mark:" \*"/);
    expect(rulesFor(screen.getByText('Email'), rules)).toContain(
      'content:var(--mtx-field-required-mark, none)',
    );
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

  it('wires Textarea to the Field label', () => {
    render(
      <Field label="Notes">
        <Textarea />
      </Field>,
    );
    expect(screen.getByRole('textbox', { name: 'Notes' })).toBeInTheDocument();
  });

  it('marks Textarea invalid when Field has an error', () => {
    render(
      <Field label="Notes" error="Required">
        <Textarea />
      </Field>,
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('keeps a consumer invalid prop when there is no error', () => {
    render(
      <Field label="Email" invalid>
        <Input type="email" />
      </Field>,
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('applies part sx to the label, description, and error', () => {
    render(
      <Field
        label="Email"
        description="Work address"
        error="Required"
        labelSx={partSx.label}
        descriptionSx={partSx.description}
        errorSx={partSx.error}
      >
        <Input />
      </Field>,
    );
    expect(screen.getByText('Email')).toHaveClass(atomicClass(partSx.label));
    expect(screen.getByText('Work address')).toHaveClass(atomicClass(partSx.description));
    expect(screen.getByText('Required')).toHaveClass(atomicClass(partSx.error));
  });

  it.each([
    ['an empty string', ''],
    ['false', false],
    ['null', null],
  ])('treats %s as no error', (_, error) => {
    render(
      <Field label="Email" error={error}>
        <Input type="email" />
      </Field>,
    );
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
  });

  it('does not block the form when the error is an empty string', async () => {
    const onFormSubmit = vi.fn();
    render(
      <Form onFormSubmit={onFormSubmit}>
        <Field label="Email" name="email" error="">
          <Input defaultValue="a@b.co" />
        </Field>
        <button type="submit">Save</button>
      </Form>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onFormSubmit).toHaveBeenCalledOnce();
  });
});
