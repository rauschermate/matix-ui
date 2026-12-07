'use client';

import { BookOpen, Landmark, Newspaper } from 'lucide-react';
import { Sources } from '@matixui/components/sources';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const frame = [layout.wFull, layout.maxW500] as const;

const LINKS = [
  {
    href: 'https://oceanservice.noaa.gov/facts/gulfstream.html',
    title: 'What is the Gulf Stream?',
  },
  { href: 'https://en.wikipedia.org/wiki/Gulf_Stream', title: 'Gulf Stream' },
  {
    href: 'https://www.rapid.ac.uk/',
    title: 'RAPID: monitoring the Atlantic overturning circulation',
  },
  {
    href: 'https://www.ipcc.ch/report/ar6/wg1/',
    title: 'Climate Change 2021: The Physical Science Basis',
  },
];

export function SourcesDefault() {
  return (
    <div {...stylex.props(frame)}>
      <Sources.Root defaultOpen>
        <Sources.Trigger count={LINKS.length} />
        <Sources.Content>
          {LINKS.map((link) => (
            <Sources.Source key={link.href} href={link.href} title={link.title} />
          ))}
        </Sources.Content>
      </Sources.Root>
    </div>
  );
}

export function SourcesHost() {
  return (
    <div {...stylex.props(frame)}>
      <Sources.Root defaultOpen>
        <Sources.Trigger count={2} />
        <Sources.Content>
          <Sources.Source href="https://en.wikipedia.org/wiki/Gulf_Stream" />
          <Sources.Source href="https://oceanservice.noaa.gov/facts/gulfstream.html" />
        </Sources.Content>
      </Sources.Root>
    </div>
  );
}

export function SourcesIcons() {
  return (
    <div {...stylex.props(frame)}>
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
      </Sources.Root>
    </div>
  );
}
