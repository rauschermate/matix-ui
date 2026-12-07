'use client';

import { InlineCitation } from '@matixui/components/inline-citation';
import * as stylex from '@stylexjs/stylex';
import { styles } from './ai-citation.styles';

const NOAA = {
  href: 'https://oceanservice.noaa.gov/facts/gulfstream.html',
  title: 'What is the Gulf Stream?',
  description: 'The Gulf Stream is a strong ocean current that carries warm water north.',
};
const WIKIPEDIA = {
  href: 'https://en.wikipedia.org/wiki/Gulf_Stream',
  title: 'Gulf Stream',
  description: 'A warm and swift Atlantic current that starts in the Gulf of Mexico.',
};
const RAPID = {
  href: 'https://www.rapid.ac.uk/',
  title: 'RAPID: the Atlantic overturning circulation',
  description: 'A program that measures the overturning circulation at 26° N since 2004.',
};
const IPCC = {
  href: 'https://www.ipcc.ch/report/ar6/wg1/',
  title: 'Climate Change 2021: The Physical Science Basis',
  description: 'The assessment of the physical science of climate change.',
};

type Source = typeof NOAA;

function Card({ sources, quote }: { sources: Source[]; quote?: string }) {
  return (
    <InlineCitation.Card>
      {sources.map((source) => (
        <InlineCitation.Source key={source.href} href={source.href} title={source.title}>
          {source.description}
        </InlineCitation.Source>
      ))}
      {quote && <InlineCitation.Quote>{quote}</InlineCitation.Quote>}
    </InlineCitation.Card>
  );
}

export function InlineCitationDefault() {
  return (
    <p {...stylex.props(styles.prose)}>
      The Gulf Stream starts in the Gulf of Mexico and carries warm water up the coast of North
      America.{' '}
      <InlineCitation.Root>
        <InlineCitation.Text>
          It moves about 30 million cubic meters of water each second off Florida
        </InlineCitation.Text>
        <InlineCitation.Trigger sources={[NOAA.href]} />
        <Card sources={[NOAA]} />
      </InlineCitation.Root>
      . The current is part of a larger circulation in the Atlantic.{' '}
      <InlineCitation.Root>
        <InlineCitation.Text>
          Scientists measure that circulation with moorings across the ocean
        </InlineCitation.Text>
        <InlineCitation.Trigger sources={[RAPID.href, WIKIPEDIA.href, IPCC.href]} />
        <Card sources={[RAPID, WIKIPEDIA, IPCC]} />
      </InlineCitation.Root>
      , and some models show that it can slow down as the climate warms.{' '}
      <InlineCitation.Root>
        <InlineCitation.Text>The change is not certain</InlineCitation.Text>
        <InlineCitation.Trigger sources={[IPCC.href]} />
        <Card
          sources={[IPCC]}
          quote="There is medium confidence that the decline will not involve an abrupt collapse before 2100."
        />
      </InlineCitation.Root>
      .
    </p>
  );
}

export function InlineCitationNumbers() {
  return (
    <p {...stylex.props(styles.prose)}>
      The Gulf Stream carries warm water north
      <InlineCitation.Root>
        <InlineCitation.Trigger sources={[NOAA.href]}>1</InlineCitation.Trigger>
        <Card sources={[NOAA]} />
      </InlineCitation.Root>{' '}
      and keeps the winters of western Europe mild
      <InlineCitation.Root>
        <InlineCitation.Trigger sources={[WIKIPEDIA.href]}>2</InlineCitation.Trigger>
        <Card sources={[WIKIPEDIA]} />
      </InlineCitation.Root>
      .
    </p>
  );
}
