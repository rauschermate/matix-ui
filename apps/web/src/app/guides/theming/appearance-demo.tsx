import * as stylex from '@stylexjs/stylex';
import { Card } from '@matixui/components/card';
import { Checkbox } from '@matixui/components/checkbox';
import { RadioGroup } from '@matixui/components/radio-group';
import { Switch } from '@matixui/components/switch';
import { ComponentPreview } from '@/components/component-preview';
import { styles } from './appearance-demo.styles';

const code = `import '@matixui/components/globals.css';
import '@matixui/tokens/appearance.css';

<div className="light">
  <Card>…</Card>
</div>
<div className="dark">
  <Card>…</Card>
</div>`;

const options = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS' },
];

function Pane({ mode }: { mode: 'light' | 'dark' }) {
  return (
    <div className={mode}>
      <Card>
        <Card.Header>
          <Card.Title>{mode === 'light' ? 'Forced light' : 'Forced dark'}</Card.Title>
          <Card.Description>class=&quot;{mode}&quot;</Card.Description>
        </Card.Header>
        <Card.Body>
          <div {...stylex.props(styles.controls)}>
            <Switch label="Weekly digest" />
            <Switch label="Product updates" defaultChecked />
            <Checkbox label="Remember me" />
            <RadioGroup aria-label={`Channel (${mode})`} options={options} defaultValue="email" />
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}

export function AppearanceDemo() {
  return (
    <ComponentPreview code={code}>
      <div {...stylex.props(styles.grid)}>
        <Pane mode="light" />
        <Pane mode="dark" />
      </div>
    </ComponentPreview>
  );
}
