'use client';

import { ComponentPreview } from './component-preview';
import { demoRegistry, type Demo } from '@/demos/registry';

interface DemoRendererProps {
  slug: string;
}

export function DemoRenderer({ slug }: DemoRendererProps) {
  const demos = demoRegistry[slug];
  if (!demos || demos.length === 0) return null;

  return (
    <>
      {demos.map((demo) => (
        <DemoSection key={demo.name} demo={demo} />
      ))}
    </>
  );
}

function DemoSection({ demo }: { demo: Demo }) {
  const Component = demo.component;
  return (
    <section className="docs-section">
      <h2 className="docs-section-title" id={demo.name}>
        {demo.title}
      </h2>
      {demo.description && (
        <p className="docs-section-description">{demo.description}</p>
      )}
      <ComponentPreview code={demo.code}>
        <Component />
      </ComponentPreview>
    </section>
  );
}
