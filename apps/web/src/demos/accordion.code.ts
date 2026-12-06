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
