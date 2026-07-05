'use client';

import { useMemo, useState } from 'react';
import { Card } from '@matix/components/card';
import { ComponentPreview } from '../component-preview';
import { Controls } from './controls';
import { defaultValues } from './types';
import type { ControlValue, PlaygroundConfig } from './types';

interface PlaygroundProps {
  config: PlaygroundConfig;
}

export function Playground({ config }: PlaygroundProps) {
  const [values, setValues] = useState(() => defaultValues(config.controls));

  const code = useMemo(() => config.buildCode(values), [config, values]);

  function setValue(prop: string, value: ControlValue) {
    setValues((prev) => ({ ...prev, [prop]: value }));
  }

  return (
    <div className="playground-shell">
      <div className="playground-main">
        <ComponentPreview
          code={code}
          previewClassName="playground-preview"
          previewStyle={{ minHeight: 320, padding: 24 }}
        >
          {config.renderChart(values)}
        </ComponentPreview>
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
