import { getDocsByCategory } from '@/lib/get-docs';
import { SidebarLink } from './sidebar-link';

export async function Sidebar() {
  const categories = getDocsByCategory();

  return (
    <nav aria-label="Component documentation">
      <section className="sidebar-section">
        <p className="sidebar-heading" id="sidebar-getting-started">
          Getting Started
        </p>
        <ul className="sidebar-list" aria-labelledby="sidebar-getting-started">
          <li>
            <SidebarLink href="/docs/introduction">Introduction</SidebarLink>
          </li>
          <li>
            <SidebarLink href="/docs/installation">Installation</SidebarLink>
          </li>
          <li>
            <SidebarLink href="/docs/migrate">Migrate to matix</SidebarLink>
          </li>
          <li>
            <SidebarLink href="/guides/theming">Theming</SidebarLink>
          </li>
          <li>
            <SidebarLink href="/guides/rtl">Right-to-left</SidebarLink>
          </li>
          <li>
            <SidebarLink href="/guides/icons">Icons</SidebarLink>
          </li>
          <li>
            <SidebarLink href="/guides/ai-chat">AI chat</SidebarLink>
          </li>
        </ul>
      </section>

      {categories.map((category) => {
        const headingId = `sidebar-${category.label.toLowerCase().replace(/\W+/g, '-')}`;
        return (
          <section key={category.label} className="sidebar-section">
            <p className="sidebar-heading" id={headingId}>
              {category.label}
            </p>
            <ul className="sidebar-list" aria-labelledby={headingId}>
              {category.components.map((doc) => (
                <li key={doc.slug}>
                  <SidebarLink href={`/docs/${doc.slug}`}>
                    <span>{doc.title}</span>
                  </SidebarLink>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </nav>
  );
}
