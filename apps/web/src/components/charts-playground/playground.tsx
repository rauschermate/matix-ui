'use client';

import { useMemo, useState } from 'react';
import { Card } from '@matixui/components/card';
import { highlight } from '@/lib/highlight';
import { ComponentPreviewTabs } from '../component-preview-tabs';
import { Controls } from './controls';
import { defaultValues } from './types';
import type { ControlValue, PlaygroundConfig } from './types';

interface PlaygroundProps {
  config: PlaygroundConfig;
}

export function Playground({ config }: PlaygroundProps) {
  const [values, setValues] = useState(() => defaultValues(config.controls));

  const code = useMemo(() => config.buildCode(values), [config, values]);
  // The code follows the controls, so it cannot be highlighted at build time.
  const highlighted = useMemo(() => highlight(code, 'tsx'), [code]);

  function setValue(prop: string, value: ControlValue) {
    setValues((prev) => ({ ...prev, [prop]: value }));
  }

  return (
    <div className="playground-shell">
      <div className="playground-main">
        <ComponentPreviewTabs
          code={code}
          highlighted={<code dangerouslySetInnerHTML={{ __html: highlighted }} />}
          previewClassName="playground-preview"
        >
          {config.renderChart(values)}
        </ComponentPreviewTabs>
      </div>
      <aside className="playground-controls-panel">
        <Card>
          <Card.Body>
            <p className="playground-controls-heading">Props</p>
            <Controls controls={config.controls} values={values} onChange={setValue} />
          </Card.Body>
        </Card>
      </aside>
    </div>
  );
}
