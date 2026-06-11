'use client';

import { useState } from 'react';
import { Checkbox } from '@matix/components/checkbox';

export function CheckboxDefault() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
        <Checkbox defaultChecked /> Accept terms and conditions
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
        <Checkbox /> Send me marketing emails
      </label>
      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 14,
          color: 'var(--fg-muted)',
        }}
      >
        <Checkbox disabled /> Disabled option
      </label>
    </div>
  );
}
export const CheckboxDefaultCode = `import { Checkbox } from '@matix/components/checkbox';

<label>
  <Checkbox defaultChecked /> Accept terms and conditions
</label>
<label>
  <Checkbox /> Send me marketing emails
</label>
<label>
  <Checkbox disabled /> Disabled option
</label>`;

export function CheckboxIndeterminate() {
  const [items, setItems] = useState([true, false, true]);
  const checkedCount = items.filter(Boolean).length;
  const allChecked = checkedCount === items.length;
  const indeterminate = checkedCount > 0 && !allChecked;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <label
        style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 500 }}
      >
        <Checkbox
          checked={allChecked}
          indeterminate={indeterminate}
          onCheckedChange={(checked) => setItems(items.map(() => checked === true))}
        />
        Select all
      </label>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingInlineStart: 24 }}>
        {['Apples', 'Bananas', 'Cherries'].map((label, i) => (
          <label
            key={label}
            style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}
          >
            <Checkbox
              checked={items[i]}
              onCheckedChange={(checked) =>
                setItems(items.map((v, idx) => (idx === i ? checked === true : v)))
              }
            />
            {label}
          </label>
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
/>`;
