import { getDocsByCategory } from '@/lib/get-docs';
import { SidebarLink } from './sidebar-link';

export async function Sidebar() {
  const categories = getDocsByCategory();

  return (
    <nav aria-label="Component documentation">
      {/* Getting Started */}
      <section className="sidebar-section">
        <p className="sidebar-heading">Getting Started</p>
        <ul className="sidebar-list">
          <li>
            <SidebarLink href="/docs/introduction">Introduction</SidebarLink>
          </li>
          <li>
            <SidebarLink href="/docs/installation">Installation</SidebarLink>
          </li>
          <li>
            <SidebarLink href="/guides/theming">Theming</SidebarLink>
          </li>
        </ul>
      </section>

      {/* Foundation */}
      <section className="sidebar-section">
        <p className="sidebar-heading">Foundation</p>
        <ul className="sidebar-list">
          <li>
            <SidebarLink href="/docs/color">Color</SidebarLink>
          </li>
        </ul>
      </section>

      {/* Component sections */}
      {categories.map((category) => (
        <section key={category.label} className="sidebar-section">
          <p className="sidebar-heading">{category.label}</p>
          <ul className="sidebar-list">
            {category.components.map((doc) => (
              <li key={doc.slug}>
                <SidebarLink href={`/docs/${doc.slug}`}>
                  <span>{doc.title}</span>
                  {doc.rsc && <span className="sidebar-badge">RSC</span>}
                </SidebarLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}
