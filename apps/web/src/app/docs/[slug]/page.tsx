import { notFound } from 'next/navigation';
import { getAllDocs, getDocFull } from '@/lib/get-docs';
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
      <header className="docs-header">
        <h1 className="docs-title">{doc.title}</h1>
        <p className="docs-description">{doc.description}</p>
      </header>

      <MdxContent source={doc.body} slug={slug} />
    </article>
  );
}
