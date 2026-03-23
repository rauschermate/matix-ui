import Link from 'next/link';
import { getDocsByCategory } from '@/lib/get-docs';

/**
 * Navigation sidebar for the docs site.
 *
 * Server component — rendered on the server, ships zero JS for the nav itself.
 * Lists all documented components grouped by category.
 */
export async function Sidebar() {
  const categories = getDocsByCategory();

  return (
    <nav aria-label="Component documentation">
      {/* Guides section — always shown */}
      <section style={{ marginBottom: '24px' }}>
        <p
          style={{
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--color-fg-muted)',
            marginBottom: '8px',
            padding: '0 12px',
          }}
        >
          Guides
        </p>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          <SidebarItem href="/guides/theming" label="Theming" />
          <SidebarItem href="/guides/for-platform-teams" label="For Platform Teams" />
          <SidebarItem href="/guides/performance" label="Performance" />
        </ul>
      </section>

      <hr
        style={{
          border: 'none',
          borderTop: '1px solid var(--color-border)',
          margin: '0 12px 20px',
        }}
      />

      {/* Component sections */}
      {categories.map((category) => (
        <section key={category.label} style={{ marginBottom: '24px' }}>
          <p
            style={{
              fontSize: '11px',
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--color-fg-muted)',
              marginBottom: '8px',
              padding: '0 12px',
            }}
          >
            {category.label}
          </p>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {category.components.map((doc) => (
              <SidebarItem
                key={doc.slug}
                href={`/docs/${doc.slug}`}
                label={doc.title}
                badge={doc.rsc ? 'RSC' : undefined}
              />
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}

// ── Item ──────────────────────────────────────────────────────────────────────

interface SidebarItemProps {
  href: string;
  label: string;
  /** Optional badge shown to the right of the label (e.g. "RSC") */
  badge?: string;
}

function SidebarItem({ href, label, badge }: SidebarItemProps) {
  return (
    <li>
      <Link
        href={href}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          padding: '5px 12px',
          fontSize: '14px',
          color: 'inherit',
          textDecoration: 'none',
          borderRadius: '6px',
          lineHeight: 1.4,
        }}
      >
        <span>{label}</span>
        {badge && (
          <span
            style={{
              fontSize: '10px',
              fontWeight: 600,
              letterSpacing: '0.04em',
              padding: '1px 5px',
              borderRadius: '4px',
              background: 'var(--color-bg-muted)',
              color: 'var(--color-fg-muted)',
              flexShrink: 0,
            }}
          >
            {badge}
          </span>
        )}
      </Link>
    </li>
  );
}
