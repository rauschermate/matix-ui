import { Sidebar } from '@/components/sidebar';

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="docs-layout">
      <aside className="docs-sidebar">
        <div style={{ padding: '0 12px', marginBottom: '24px' }}>
          <a
            href="/"
            style={{
              fontSize: '14px',
              fontWeight: 600,
              letterSpacing: '-0.01em',
              textDecoration: 'none',
            }}
          >
            matix/ui
          </a>
        </div>
        <Sidebar />
      </aside>
      <main className="docs-main">{children}</main>
    </div>
  );
}
