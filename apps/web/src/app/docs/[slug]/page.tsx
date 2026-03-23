import { notFound } from 'next/navigation';
import { getAllDocs, getDocBySlug } from '@/lib/get-docs';
import { MdxRenderer } from '@/components/mdx-renderer';

interface DocsPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const docs = getAllDocs();
  return docs.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({ params }: DocsPageProps) {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  if (!doc) return {};

  return {
    title: `${doc.title} — matix/ui`,
    description: doc.description,
  };
}

export default async function DocsPage({ params }: DocsPageProps) {
  const { slug } = await params;
  const doc = getDocBySlug(slug);

  if (!doc) {
    notFound();
  }

  return (
    <article>
      <header style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <h1
            style={{
              fontSize: '28px',
              fontWeight: 700,
              letterSpacing: '-0.02em',
            }}
          >
            {doc.title}
          </h1>
          {doc.rsc && (
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: '4px',
                background: 'var(--bg-muted)',
                color: 'var(--fg-muted)',
              }}
            >
              Server Component
            </span>
          )}
        </div>
        <p style={{ fontSize: '15px', color: 'var(--fg-subtle)', lineHeight: 1.5 }}>
          {doc.description}
        </p>
        <p style={{ fontSize: '12px', color: 'var(--fg-muted)', marginTop: '8px' }}>
          Source:{' '}
          <code
            style={{
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              background: 'var(--bg-subtle)',
              padding: '2px 6px',
              borderRadius: '4px',
            }}
          >
            {doc.source}
          </code>
        </p>
      </header>

      <MdxRenderer source={doc.content} />
    </article>
  );
}
