'use client';

import { useState } from 'react';
import { Checkbox } from '@matix/components/checkbox';

export function CheckboxDefault() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Checkbox defaultChecked label="Accept terms and conditions" />
      <Checkbox label="Send me marketing emails" />
      <Checkbox disabled label="Disabled option" />
    </div>
  );
}
export const CheckboxDefaultCode = `import { Checkbox } from '@matix/components/checkbox';

<Checkbox defaultChecked label="Accept terms and conditions" />
<Checkbox label="Send me marketing emails" />
<Checkbox disabled label="Disabled option" />`;

export function CheckboxIndeterminate() {
  const [items, setItems] = useState([true, false, true]);
  const checkedCount = items.filter(Boolean).length;
  const allChecked = checkedCount === items.length;
  const indeterminate = checkedCount > 0 && !allChecked;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Checkbox
        checked={allChecked}
        indeterminate={indeterminate}
        onCheckedChange={(checked) => setItems(items.map(() => checked === true))}
        label="Select all"
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingInlineStart: 24 }}>
        {['Apples', 'Bananas', 'Cherries'].map((label, i) => (
          <Checkbox
            key={label}
            checked={items[i]}
            onCheckedChange={(checked) =>
              setItems(items.map((v, idx) => (idx === i ? checked === true : v)))
            }
            label={label}
          />
        ))}
      </div>
    </div>
  );
}
export const CheckboxIndeterminateCode = `const [items, setItems] = useState([true, false, true]);
const checkedCount = items.filter(Boolean).length;
const allChecked = checkedCount === items.length;
const indeterminate = checkedCount > 0 && !allChecked;

<Checkbox
  checked={allChecked}
  indeterminate={indeterminate}
  onCheckedChange={(checked) => setItems(items.map(() => checked === true))}
  label="Select all"
/>`;
