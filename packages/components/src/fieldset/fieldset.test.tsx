import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import { Fieldset } from './fieldset';
import { RadioGroup } from '../radio-group';
import { Checkbox } from '../checkbox';
import { Field } from '../field';

const plans = [
  { value: 'free', label: 'Free' },
  { value: 'pro', label: 'Pro' },
];

describe('Fieldset', () => {
  it('names the group with the legend', () => {
    render(
      <Fieldset legend="Plan">
        <RadioGroup options={plans} />
      </Fieldset>,
    );
    expect(screen.getByRole('group', { name: 'Plan' })).toBeInstanceOf(HTMLFieldSetElement);
  });

  it('describes the group with the description and the error', () => {
    render(
      <Fieldset legend="Plan" description="Change it later." error="Choose a plan.">
        <RadioGroup options={plans} />
      </Fieldset>,
    );
    expect(screen.getByRole('group', { name: 'Plan' })).toHaveAccessibleDescription(
      'Change it later. Choose a plan.',
    );
  });

  it('keeps the first option unchecked after a click on the legend', async () => {
    const { user } = render(
      <Fieldset legend="Plan">
        <RadioGroup options={plans} />
      </Fieldset>,
    );
    await user.click(screen.getByText('Plan'));
    expect(screen.getByRole('radio', { name: 'Free' })).not.toBeChecked();
  });

  it('disables the controls inside a Field', () => {
    render(
      <Fieldset legend="Channels" disabled>
        <Field>
          <Checkbox label="Email" />
        </Field>
      </Fieldset>,
    );
    expect(screen.getByRole('checkbox', { name: 'Email' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(
      <Fieldset legend="Plan" description="Change it later." required>
        <RadioGroup options={plans} />
      </Fieldset>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('treats an empty error as no error', () => {
    render(
      <Fieldset legend="Plan" error="">
        <RadioGroup options={plans} />
      </Fieldset>,
    );
    expect(screen.getByRole('group', { name: 'Plan' })).not.toHaveAttribute('aria-describedby');
  });
});
