import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { Form } from './form';
import { Field } from '../field';
import { Input } from '../input';

describe('Form', () => {
  it('renders without crashing', () => {
    render(
      <Form aria-label="Test form">
        <Field label="Email">
          <Input type="email" />
        </Field>
      </Form>,
    );
    expect(screen.getByRole('form')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(
      <Form aria-label="Contact form">
        <Field label="Email">
          <Input type="email" />
        </Field>
      </Form>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('fires onSubmit', async () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    const { user } = render(
      <Form aria-label="test" onSubmit={onSubmit}>
        <button type="submit">Submit</button>
      </Form>,
    );
    await user.click(screen.getByText('Submit'));
    expect(onSubmit).toHaveBeenCalled();
  });

  it('blocks submit and focuses the first invalid field', async () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    const { user } = render(
      <Form aria-label="test" onSubmit={onSubmit}>
        <Field label="Name">
          <Input name="name" />
        </Field>
        <Field label="Email">
          <Input name="email" required />
        </Field>
        <button type="submit">Submit</button>
      </Form>,
    );
    await user.click(screen.getByText('Submit'));
    const email = screen.getByRole('textbox', { name: 'Email' });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(email).toHaveFocus();
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAccessibleDescription(/.+/);
  });

  it('shows server errors by field name', () => {
    render(
      <Form aria-label="test" errors={{ email: 'This email is taken.' }}>
        <Field label="Email" name="email">
          <Input />
        </Field>
      </Form>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAccessibleDescription(
      'This email is taken.',
    );
  });

  it('has noValidate by default', () => {
    render(<Form aria-label="test" />);
    expect(screen.getByRole('form')).toHaveAttribute('novalidate');
  });

  it('forwards ref', () => {
    let ref: HTMLFormElement | null = null;
    render(
      <Form
        aria-label="test"
        ref={(el) => {
          ref = el;
        }}
      />,
    );
    expect(ref).toBeInstanceOf(HTMLFormElement);
  });
});
