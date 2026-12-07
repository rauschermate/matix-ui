export const SourcesDefaultCode = `import { Sources } from '@matixui/components/sources';

<Sources.Root defaultOpen>
  <Sources.Trigger count={4} />
  <Sources.Content>
    <Sources.Source
      href="https://oceanservice.noaa.gov/facts/gulfstream.html"
      title="What is the Gulf Stream?"
    />
    <Sources.Source href="https://en.wikipedia.org/wiki/Gulf_Stream" title="Gulf Stream" />
    <Sources.Source
      href="https://www.rapid.ac.uk/"
      title="RAPID: monitoring the Atlantic overturning circulation"
    />
    <Sources.Source
      href="https://www.ipcc.ch/report/ar6/wg1/"
      title="Climate Change 2021: The Physical Science Basis"
    />
  </Sources.Content>
</Sources.Root>`;

export const SourcesHostCode = `<Sources.Root defaultOpen>
  <Sources.Trigger count={2} />
  <Sources.Content>
    <Sources.Source href="https://en.wikipedia.org/wiki/Gulf_Stream" />
    <Sources.Source href="https://oceanservice.noaa.gov/facts/gulfstream.html" />
  </Sources.Content>
</Sources.Root>`;

export const SourcesIconsCode = `import { BookOpen, Landmark, Newspaper } from 'lucide-react';

<Sources.Root defaultOpen>
  <Sources.Trigger count={3} />
  <Sources.Content>
    <Sources.Source
      href="https://oceanservice.noaa.gov/facts/gulfstream.html"
      title="What is the Gulf Stream?"
      icon={<Landmark size="1em" />}
    >
      NOAA, National Ocean Service
    </Sources.Source>
    <Sources.Source
      href="https://en.wikipedia.org/wiki/Gulf_Stream"
      title="Gulf Stream"
      icon={<BookOpen size="1em" />}
    >
      Wikipedia
    </Sources.Source>
    <Sources.Source
      href="https://www.metoffice.gov.uk/research/climate"
      title="Climate research"
      icon={<Newspaper size="1em" />}
    >
      Met Office
    </Sources.Source>
  </Sources.Content>
</Sources.Root>`;
