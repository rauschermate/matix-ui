'use client';

import { useMemo, useState } from 'react';
import { Card } from '@matix/components/card';
import { Tabs } from '@matix/components/tabs';
import { CopyButton } from '../copy-button';
import { highlight } from '@/lib/highlight';
import { Controls } from './controls';
import { defaultValues } from './types';
import type { ControlValue, PlaygroundConfig } from './types';

interface PlaygroundProps {
  config: PlaygroundConfig;
}

export function Playground({ config }: PlaygroundProps) {
  const [values, setValues] = useState(() => defaultValues(config.controls));

  const code = useMemo(() => config.buildCode(values), [config, values]);
  const highlighted = useMemo(() => highlight(code, 'tsx'), [code]);

  function setValue(prop: string, value: ControlValue) {
    setValues((prev) => ({ ...prev, [prop]: value }));
  }

  return (
    <div className="playground-shell">
      <div className="playground-main">
        <Tabs.Root defaultValue="preview">
          <Tabs.List>
            <Tabs.Tab value="preview">Preview</Tabs.Tab>
            <Tabs.Tab value="code">Code</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="preview">
            <Card>
              <div className="playground-preview">{config.renderChart(values)}</div>
            </Card>
          </Tabs.Panel>
          <Tabs.Panel value="code">
            <Card>
              <div className="playground-code-wrapper">
                <pre className="preview-code">
                  <code dangerouslySetInnerHTML={{ __html: highlighted }} />
                </pre>
                <CopyButton text={code} />
              </div>
            </Card>
          </Tabs.Panel>
        </Tabs.Root>
      </div>
      <aside className="playground-controls-panel">
        <p className="playground-controls-heading">Props</p>
        <Controls controls={config.controls} values={values} onChange={setValue} />
      </aside>
    </div>
  );
}
