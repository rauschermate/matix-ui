'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface SidebarLinkProps {
  href: string;
  children: ReactNode;
}

/**
 * Docs sidebar link that flags the current route as active (subtle color bump)
 * so the current page is easy to locate. Client-only for `usePathname`; the
 * parent Sidebar stays a server component.
 */
export function SidebarLink({ href, children }: SidebarLinkProps) {
  const pathname = usePathname();
  const active = pathname === href;

  return (
    <Link
      href={href}
      className="sidebar-link"
      data-active={active ? 'true' : undefined}
      aria-current={active ? 'page' : undefined}
    >
      {children}
    </Link>
  );
}
