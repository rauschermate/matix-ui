import { Sidebar } from '@/components/sidebar';

export default function GuidesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
      }}
    >
      <aside
        style={{
          width: '240px',
          flexShrink: 0,
          borderRight: '1px solid var(--border)',
          padding: '24px 0',
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflowY: 'auto',
        }}
      >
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
      <main
        style={{
          flex: 1,
          maxWidth: '768px',
          padding: '40px 48px 80px',
        }}
      >
        {children}
      </main>
    </div>
  );
}
