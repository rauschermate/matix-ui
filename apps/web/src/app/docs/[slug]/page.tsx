import { notFound } from 'next/navigation';
import { getAllDocs, getDocFull } from '@/lib/get-docs';
import { getDocMarkdown, markdownUrl } from '@/lib/docs-markdown';
import { SITE_URL } from '@/lib/site';
import { DocHeader } from '@/components/doc-header';
import { MdxContent } from '@/components/mdx-renderer';

interface DocsPageProps {
  params: Promise<{ slug: string }>;
}

// Statically generate every component doc page. Demo islands are client
// components, which is fully compatible with static generation.
export async function generateStaticParams() {
  return getAllDocs().map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({ params }: DocsPageProps) {
  const { slug } = await params;
  const doc = getDocFull(slug);
  if (!doc) return {};

  return {
    title: `${doc.title} — matix/ui`,
    description: doc.description,
    alternates: {
      canonical: `${SITE_URL}/docs/${slug}`,
      types: { 'text/markdown': markdownUrl(`/docs/${slug}`) },
    },
  };
}

export default async function DocsPage({ params }: DocsPageProps) {
  const { slug } = await params;
  const doc = getDocFull(slug);

  if (!doc) {
    notFound();
  }

  return (
    <article>
      <DocHeader
        title={doc.title}
        description={doc.description}
        path={`/docs/${slug}`}
        markdown={getDocMarkdown(slug) ?? ''}
      />

      <MdxContent source={doc.body} slug={slug} />
    </article>
  );
}
