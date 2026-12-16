import * as stylex from '@stylexjs/stylex';
import { Badge } from '@matixui/components/badge';
import { Button } from '@matixui/components/button';
import { ComponentPreview } from '@/components/component-preview';
import { styles } from './dynamic-sx-demo.styles';

const labels = [
  { name: 'Bug', color: '#e5484d' },
  { name: 'Feature', color: '#8e4ec6' },
  { name: 'Docs', color: '#0090ff' },
  { name: 'Design', color: '#30a46c' },
];

const code = `const styles = stylex.create({
  tone: (color: string) => ({ color, borderColor: color }),
  width: (width: string) => ({ width }),
});

{labels.map((label) => (
  <Badge key={label.name} variant="outline" sx={styles.tone(label.color)}>
    {label.name}
  </Badge>
))}
<Button variant="outline" sx={styles.width('240px')}>
  Assign
</Button>`;

export function DynamicSxDemo() {
  return (
    <ComponentPreview code={code}>
      <div {...stylex.props(styles.stack)}>
        <div {...stylex.props(styles.row)}>
          {labels.map((label) => (
            <Badge key={label.name} variant="outline" sx={styles.tone(label.color)}>
              {label.name}
            </Badge>
          ))}
        </div>
        <Button variant="outline" sx={styles.width('240px')}>
          Assign
        </Button>
      </div>
    </ComponentPreview>
  );
}
