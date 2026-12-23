import { notFound } from 'next/navigation';
import * as stylex from '@stylexjs/stylex';
import { Button } from '@matixui/components/button';
import { getAllDocs, getDocFull } from '@/lib/get-docs';
import { getDocMarkdown, markdownUrl } from '@/lib/docs-markdown';
import { SITE_URL } from '@/lib/site';
import { CopyPageButton } from '@/components/copy-page-button';
import { MdxContent } from '@/components/mdx-renderer';
import { styles } from './page.styles';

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
      types: { 'text/markdown': markdownUrl(slug) },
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
      <header className="docs-header">
        <div {...stylex.props(styles.headerRow)}>
          <div>
            <h1 className="docs-title">{doc.title}</h1>
            <p className="docs-description">{doc.description}</p>
          </div>
          <div {...stylex.props(styles.actions)}>
            <CopyPageButton text={getDocMarkdown(slug) ?? ''} />
            <Button variant="ghost" size="sm" render={<a href={`/docs/${slug}.md`} />}>
              View as Markdown
            </Button>
          </div>
        </div>
      </header>

      <MdxContent source={doc.body} slug={slug} />
    </article>
  );
}
