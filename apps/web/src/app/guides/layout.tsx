import { Sidebar } from '@/components/sidebar';

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="docs-layout">
      <aside className="docs-sidebar">
        <Sidebar />
      </aside>
      <main id="main" className="docs-main">
        {children}
      </main>
    </div>
  );
}
