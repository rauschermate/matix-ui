import Link from 'next/link';
import { getAllDocs } from '@/lib/get-docs';

export default function HomePage() {
  const docs = getAllDocs();

  return (
    <main
      style={{
        maxWidth: '720px',
        margin: '0 auto',
        padding: '80px 24px',
      }}
    >
      <h1
        style={{
          fontSize: '36px',
          fontWeight: 700,
          letterSpacing: '-0.03em',
          marginBottom: '12px',
        }}
      >
        matix/ui
      </h1>
      <p
        style={{
          fontSize: '18px',
          color: 'var(--fg-subtle)',
          marginBottom: '48px',
          lineHeight: 1.6,
        }}
      >
        High-performance React component library built on Base UI and StyleX.
        Zero runtime styling. Sub-millisecond renders. Accessible by default.
      </p>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '48px' }}>
        <Link
          href="/docs/button"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '8px 16px',
            background: 'var(--accent)',
            color: 'var(--accent-fg)',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: 500,
            textDecoration: 'none',
          }}
        >
          Browse Components
        </Link>
        <Link
          href="/guides/theming"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '8px 16px',
            border: '1px solid var(--border)',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: 500,
            textDecoration: 'none',
          }}
        >
          Guides
        </Link>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '12px',
        }}
      >
        {docs.map((doc) => (
          <Link
            key={doc.slug}
            href={`/docs/${doc.slug}`}
            style={{
              display: 'block',
              padding: '16px',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              textDecoration: 'none',
              transition: 'border-color 0.1s, background 0.1s',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '14px', fontWeight: 500 }}>{doc.title}</span>
              {doc.rsc && (
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 600,
                    padding: '1px 5px',
                    borderRadius: '4px',
                    background: 'var(--bg-muted)',
                    color: 'var(--fg-muted)',
                  }}
                >
                  RSC
                </span>
              )}
            </div>
            <p style={{ fontSize: '12px', color: 'var(--fg-muted)', lineHeight: 1.5 }}>
              {doc.description}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
