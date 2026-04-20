import { Sidebar } from '@/components/sidebar';
import { DocsMobileNav } from '@/components/docs-mobile-nav';

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="docs-layout">
      <aside className="docs-sidebar">
        <Sidebar />
      </aside>
      <DocsMobileNav>
        <Sidebar />
      </DocsMobileNav>
      <main className="docs-main">{children}</main>
    </div>
  );
}
