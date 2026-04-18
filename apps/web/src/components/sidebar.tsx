import Link from 'next/link';
import { getDocsByCategory } from '@/lib/get-docs';
import { DocsThemeSelector } from './docs-theme-selector';

export async function Sidebar() {
  const categories = getDocsByCategory();

  return (
    <nav aria-label="Component documentation">
      <section className="sidebar-section">
        <DocsThemeSelector />
      </section>

      {/* Getting Started */}
      <section className="sidebar-section">
        <p className="sidebar-heading">Getting Started</p>
        <ul className="sidebar-list">
          <li>
            <Link href="/docs/introduction" className="sidebar-link">
              Introduction
            </Link>
          </li>
          <li>
            <Link href="/docs/installation" className="sidebar-link">
              Installation
            </Link>
          </li>
          <li>
            <Link href="/guides/theming" className="sidebar-link">
              Theming
            </Link>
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
                <Link href={`/docs/${doc.slug}`} className="sidebar-link">
                  <span>{doc.title}</span>
                  {doc.rsc && <span className="sidebar-badge">RSC</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}
