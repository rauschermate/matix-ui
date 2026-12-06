export const CheckboxDefaultCode = `import { Checkbox } from '@matixui/components/checkbox';

<Checkbox defaultChecked label="Accept terms and conditions" />
<Checkbox label="Send me marketing emails" />
<Checkbox disabled label="Disabled option" />`;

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
