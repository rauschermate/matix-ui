'use client';

import { useState } from 'react';
import { Checkbox } from '@matixui/components/checkbox';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { styles } from './checkbox.styles';

export function CheckboxDefault() {
  return (
    <div {...stylex.props(layout.flex, layout.col, layout.gap3)}>
      <Checkbox defaultChecked label="Accept terms and conditions" />
      <Checkbox label="Send me marketing emails" />
      <Checkbox disabled label="Disabled option" />
    </div>
  );
}
export const CheckboxDefaultCode = `import { Checkbox } from '@matixui/components/checkbox';

<Checkbox defaultChecked label="Accept terms and conditions" />
<Checkbox label="Send me marketing emails" />
<Checkbox disabled label="Disabled option" />`;

export function CheckboxIndeterminate() {
  const [items, setItems] = useState([true, false, true]);
  const checkedCount = items.filter(Boolean).length;
  const allChecked = checkedCount === items.length;
  const indeterminate = checkedCount > 0 && !allChecked;

  return (
    <div {...stylex.props(layout.flex, layout.col, layout.gap2)}>
      <Checkbox
        checked={allChecked}
        indeterminate={indeterminate}
        onCheckedChange={(checked) => setItems(items.map(() => checked === true))}
        label="Select all"
      />
      <div {...stylex.props(layout.flex, layout.col, layout.gap2, styles.indent)}>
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
