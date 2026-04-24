import { notFound } from 'next/navigation';
import { getAllDocs, getDocFull } from '@/lib/get-docs';
import { DemoRenderer } from '@/components/demo-renderer';
import { CopyButton } from '@/components/copy-button';
import { highlight } from '@/lib/highlight';

interface DocsPageProps {
  params: Promise<{ slug: string }>;
}

// Force dynamic rendering for docs pages — component demos use client-side
// interactivity that can fail during static prerendering.
export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  return [];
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
      {/* Header */}
      <header className="docs-header">
        <h1 className="docs-title">{doc.title}</h1>
        <p className="docs-description">{doc.description}</p>
      </header>

      {/* Import */}
      {doc.importCode && (
        <div className="docs-import">
          <code dangerouslySetInnerHTML={{ __html: highlight(doc.importCode, 'tsx') }} />
          <CopyButton text={doc.importCode} />
        </div>
      )}

      {/* Interactive Demos */}
      <DemoRenderer slug={slug} />

      {/* API Reference */}
      {doc.apiProps.length > 0 && (
        <section className="docs-section">
          <h2 className="docs-section-title" id="api-reference">
            API Reference
          </h2>
          <div className="api-table-wrap">
            <table className="api-table">
              <thead>
                <tr>
                  {doc.apiProps.some((p) => p.component) && <th>Component</th>}
                  <th>Prop</th>
                  <th>Type</th>
                  <th>Default</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {doc.apiProps.map((prop, i) => (
                  <tr key={i}>
                    {doc.apiProps.some((p) => p.component) && (
                      <td>
                        {prop.component && <code>{prop.component}</code>}
                      </td>
                    )}
                    <td>
                      <code>{prop.prop}</code>
                    </td>
                    <td>
                      <code>{prop.type}</code>
                    </td>
                    <td>
                      {prop.default !== '—' ? <code>{prop.default}</code> : '—'}
                    </td>
                    <td>{prop.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Accessibility */}
      {doc.accessibilityNotes.length > 0 && (
        <section className="docs-section">
          <h2 className="docs-section-title" id="accessibility">
            Accessibility
          </h2>
          <ul style={{ paddingLeft: 20, fontSize: 14, lineHeight: 1.65, color: 'var(--fg-subtle)' }}>
            {doc.accessibilityNotes.map((note, i) => (
              <li key={i} style={{ marginBottom: 6 }}>
                {note}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Keyboard */}
      {doc.keyboardShortcuts.length > 0 && (
        <section className="docs-section">
          <h2 className="docs-section-title" id="keyboard">
            Keyboard
          </h2>
          <div className="api-table-wrap">
            <table className="kbd-table">
              <thead>
                <tr>
                  <th>Key</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {doc.keyboardShortcuts.map((shortcut, i) => (
                  <tr key={i}>
                    <td>
                      <kbd>{shortcut.key}</kbd>
                    </td>
                    <td>{shortcut.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </article>
  );
}
