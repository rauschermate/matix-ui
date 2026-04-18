'use client';

import { usePathname } from 'next/navigation';

export default function BlocksLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isIndex = pathname === '/blocks' || pathname === '/blocks/';
  if (isIndex) return <>{children}</>;
  return <div className="block-preview">{children}</div>;
}
