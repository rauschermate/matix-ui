'use client';

import { Checkbox } from '@matixui/components/checkbox';
import { Field } from '@matixui/components/field';
import { Input } from '@matixui/components/input';
import { Select } from '@matixui/components/select';
import { Slider } from '@matixui/components/slider';
import type { ControlSpec, ControlValue, ControlValues } from './types';

interface ControlsProps {
  controls: ControlSpec[];
  values: ControlValues;
  onChange: (prop: string, value: ControlValue) => void;
}

export function Controls({ controls, values, onChange }: ControlsProps) {
  return (
    <div className="playground-controls">
      {controls.map((control) => (
        <div key={control.prop} className="playground-control-row">
          <Control
            control={control}
            value={values[control.prop]}
            values={values}
            onChange={(value) => onChange(control.prop, value)}
          />
        </div>
      ))}
    </div>
  );
}

function Control({
  control,
  value,
  values,
  onChange,
}: {
  control: ControlSpec;
  value: ControlValue;
  values: ControlValues;
  onChange: (value: ControlValue) => void;
}) {
  switch (control.type) {
    case 'select':
      return (
        <Field label={control.label}>
          <Select
            value={value as string}
            onValueChange={(next) => {
              if (next != null) onChange(next);
            }}
            options={control.options.map((option) => ({ value: option, label: option }))}
          />
        </Field>
      );
    case 'boolean':
      return (
        <Checkbox
          label={control.label}
          checked={value as boolean}
          onCheckedChange={(checked) => onChange(checked)}
        />
      );
    case 'number':
      return (
        <Field label={`${control.label} (${value})`}>
          <Slider
            value={value as number}
            onValueChange={(next) => onChange(Array.isArray(next) ? next[0] : (next as number))}
            min={control.min}
            max={control.max}
            step={control.step}
          />
        </Field>
      );
    case 'string':
      return (
        <Field label={control.getLabel ? control.getLabel(values) : control.label}>
          <Input
            value={value as string}
            placeholder={control.placeholder}
            onChange={(event) => onChange(event.target.value)}
          />
        </Field>
      );
  }
}
