export const ChainOfThoughtDefaultCode = `import { ChainOfThought } from '@matixui/components/chain-of-thought';

<ChainOfThought.Root defaultOpen>
  <ChainOfThought.Header status="active">Researching the Gulf Stream</ChainOfThought.Header>
  <ChainOfThought.Content>
    <ChainOfThought.Step status="complete" label="Searched the web" description="Found 4 results">
      <ChainOfThought.SearchResults>
        <ChainOfThought.SearchResult href="https://oceanservice.noaa.gov/facts/gulfstream.html" />
        <ChainOfThought.SearchResult href="https://en.wikipedia.org/wiki/Gulf_Stream" />
        <ChainOfThought.SearchResult href="https://www.rapid.ac.uk/" />
        <ChainOfThought.SearchResult href="https://www.ipcc.ch/report/ar6/wg1/" />
      </ChainOfThought.SearchResults>
    </ChainOfThought.Step>
    <ChainOfThought.Step status="active" label="Reading 4 sources" />
    <ChainOfThought.Step status="pending" label="Comparing the measurements" />
    <ChainOfThought.Step status="pending" label="Writing the answer" />
  </ChainOfThought.Content>
</ChainOfThought.Root>`;

export const ChainOfThoughtSummaryCode = `<ChainOfThought.Root>
  <ChainOfThought.Header status="complete">Researched in 3 steps</ChainOfThought.Header>
  <ChainOfThought.Content>
    <ChainOfThought.Step status="complete" label="Searched the web" />
    <ChainOfThought.Step status="complete" label="Read 4 sources" />
    <ChainOfThought.Step status="complete" label="Wrote the answer" />
  </ChainOfThought.Content>
</ChainOfThought.Root>`;

export const ChainOfThoughtCustomIconCode = `import { FileText, Globe, PenLine } from 'lucide-react';

<ChainOfThought.Root defaultOpen>
  <ChainOfThought.Header>Chain of thought</ChainOfThought.Header>
  <ChainOfThought.Content>
    <ChainOfThought.Step
      status="complete"
      icon={<Globe size="1em" />}
      label="Searched for “Gulf Stream speed”"
    >
      <ChainOfThought.SearchResults>
        <ChainOfThought.SearchResult href="https://oceanservice.noaa.gov/facts/gulfstream.html" />
        <ChainOfThought.SearchResult href="https://www.rapid.ac.uk/">RAPID array</ChainOfThought.SearchResult>
        <ChainOfThought.SearchResult>Saved notes</ChainOfThought.SearchResult>
      </ChainOfThought.SearchResults>
    </ChainOfThought.Step>
    <ChainOfThought.Step
      status="active"
      icon={<FileText size="1em" />}
      label="Reading the RAPID report"
      description="Page 4 of 12"
    />
    <ChainOfThought.Step status="pending" icon={<PenLine size="1em" />} label="Write the answer" />
  </ChainOfThought.Content>
</ChainOfThought.Root>`;
