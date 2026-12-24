import type { ComponentType } from 'react';
import type { Metadata } from 'next';
import { getGuideMarkdown, markdownUrl } from '@/lib/docs-markdown';
import { getGuide } from '@/lib/guides';
import { SITE_URL } from '@/lib/site';
import { DocHeader } from './doc-header';
import { MdxContent } from './mdx-renderer';

export function guideMetadata(slug: string): Metadata {
  const { title, description } = getGuide(slug);
  return {
    title: `${title} — matix/ui`,
    description,
    alternates: {
      canonical: `${SITE_URL}/guides/${slug}`,
      types: { 'text/markdown': markdownUrl(`/guides/${slug}`) },
    },
  };
}

interface GuidePageProps {
  slug: string;
  /** Live demos that `content.md` refers to by name. */
  demos?: Record<string, ComponentType>;
}

export function GuidePage({ slug, demos = {} }: GuidePageProps) {
  const { title, description, body } = getGuide(slug);
  return (
    <article>
      <DocHeader
        title={title}
        description={description}
        path={`/guides/${slug}`}
        markdown={getGuideMarkdown(slug)}
      />
      <MdxContent source={body} slug={slug} demos={demos} copyableCode={false} />
    </article>
  );
}
