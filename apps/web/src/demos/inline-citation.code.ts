export const InlineCitationDefaultCode = `import { InlineCitation } from '@matixui/components/inline-citation';

<p>
  The Gulf Stream starts in the Gulf of Mexico and carries warm water up the coast.{' '}
  <InlineCitation.Root>
    <InlineCitation.Text>
      It moves about 30 million cubic meters of water each second off Florida
    </InlineCitation.Text>
    <InlineCitation.Trigger sources={['https://oceanservice.noaa.gov/facts/gulfstream.html']} />
    <InlineCitation.Card>
      <InlineCitation.Source
        href="https://oceanservice.noaa.gov/facts/gulfstream.html"
        title="What is the Gulf Stream?"
      >
        The Gulf Stream is a strong ocean current that carries warm water north.
      </InlineCitation.Source>
    </InlineCitation.Card>
  </InlineCitation.Root>
  . …{' '}
  <InlineCitation.Root>
    <InlineCitation.Text>Scientists measure that circulation with moorings</InlineCitation.Text>
    <InlineCitation.Trigger sources={[rapid, wikipedia, ipcc]} />
    <InlineCitation.Card>
      <InlineCitation.Source href={rapid} title="RAPID">…</InlineCitation.Source>
      <InlineCitation.Source href={wikipedia} title="Gulf Stream">…</InlineCitation.Source>
      <InlineCitation.Source href={ipcc} title="Climate Change 2021">…</InlineCitation.Source>
    </InlineCitation.Card>
  </InlineCitation.Root>
  . …{' '}
  <InlineCitation.Root>
    <InlineCitation.Text>The change is not certain</InlineCitation.Text>
    <InlineCitation.Trigger sources={[ipcc]} />
    <InlineCitation.Card>
      <InlineCitation.Source href={ipcc} title="Climate Change 2021">…</InlineCitation.Source>
      <InlineCitation.Quote>
        There is medium confidence that the decline will not involve an abrupt collapse before 2100.
      </InlineCitation.Quote>
    </InlineCitation.Card>
  </InlineCitation.Root>
  .
</p>`;

export const InlineCitationNumbersCode = `<p>
  The Gulf Stream carries warm water north
  <InlineCitation.Root>
    <InlineCitation.Trigger sources={[noaa]}>1</InlineCitation.Trigger>
    <InlineCitation.Card>
      <InlineCitation.Source href={noaa} title="What is the Gulf Stream?" />
    </InlineCitation.Card>
  </InlineCitation.Root>{' '}
  and keeps the winters of western Europe mild
  <InlineCitation.Root>
    <InlineCitation.Trigger sources={[wikipedia]}>2</InlineCitation.Trigger>
    <InlineCitation.Card>
      <InlineCitation.Source href={wikipedia} title="Gulf Stream" />
    </InlineCitation.Card>
  </InlineCitation.Root>
  .
</p>`;
