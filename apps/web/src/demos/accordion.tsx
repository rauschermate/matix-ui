'use client';

import { Accordion } from '@matixui/components/accordion';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function AccordionDefault() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW500)}>
      <Accordion.Root defaultValue={['item-1']}>
        <Accordion.Item value="item-1">
          <Accordion.Trigger>Is it accessible?</Accordion.Trigger>
          <Accordion.Panel>
            Yes. It adheres to the WAI-ARIA Accordion pattern and supports keyboard navigation.
          </Accordion.Panel>
        </Accordion.Item>
        <Accordion.Item value="item-2">
          <Accordion.Trigger>Is it styled?</Accordion.Trigger>
          <Accordion.Panel>
            Yes. It comes with default styles built with StyleX that match the matix/ui design
            system.
          </Accordion.Panel>
        </Accordion.Item>
        <Accordion.Item value="item-3">
          <Accordion.Trigger>Is it animated?</Accordion.Trigger>
          <Accordion.Panel>
            Yes. Expand and collapse animations use CSS with prefers-reduced-motion support.
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  );
}
export const AccordionDefaultCode = `import { Accordion } from '@matixui/components/accordion';

<Accordion.Root defaultValue={['item-1']}>
  <Accordion.Item value="item-1">
    <Accordion.Trigger>Is it accessible?</Accordion.Trigger>
    <Accordion.Panel>
      Yes. It adheres to the WAI-ARIA Accordion pattern.
    </Accordion.Panel>
  </Accordion.Item>
  <Accordion.Item value="item-2">
    <Accordion.Trigger>Is it styled?</Accordion.Trigger>
    <Accordion.Panel>
      Yes. It comes with default StyleX styles.
    </Accordion.Panel>
  </Accordion.Item>
  <Accordion.Item value="item-3">
    <Accordion.Trigger>Is it animated?</Accordion.Trigger>
    <Accordion.Panel>
      Yes. CSS animations with prefers-reduced-motion support.
    </Accordion.Panel>
  </Accordion.Item>
</Accordion.Root>`;
