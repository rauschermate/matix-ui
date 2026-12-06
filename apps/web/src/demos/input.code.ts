export const InputDefaultCode = `import { Input } from '@matixui/components/input';

<Input aria-label="Email" placeholder="Enter your email..." type="email" />`;

export const InputSizesCode = `<Input size="sm" aria-label="Small" placeholder="Small" />
<Input size="md" aria-label="Medium" placeholder="Medium (default)" />
<Input size="lg" aria-label="Large" placeholder="Large" />`;

export const InputAdornmentsCode = `<Input aria-label="Amount" prefix={<span>$</span>} suffix={<span>USD</span>} placeholder="0.00" />
<Input prefix="northwind.app/" placeholder="workspace" aria-label="Workspace URL" />`;

export const InputDisabledCode = `<Input disabled aria-label="Disabled input" placeholder="Disabled input" />`;
