'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Guides share the docs sidebar, so they count as part of Components.
const ITEMS = [
  { href: '/docs/button', label: 'Components', sections: ['/docs', '/guides'] },
  { href: '/tokens', label: 'Tokens', sections: ['/tokens'] },
  { href: '/charts', label: 'Charts', sections: ['/charts'] },
  { href: '/blocks', label: 'Blocks', sections: ['/blocks'] },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav className="site-nav" aria-label="Main">
      {ITEMS.map((item) => {
        const active = item.sections.some(
          (section) => pathname === section || pathname.startsWith(`${section}/`),
        );
        return (
          <Link
            key={item.href}
            href={item.href}
            className="site-nav-link"
            data-active={active ? 'true' : undefined}
            aria-current={active ? 'true' : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
