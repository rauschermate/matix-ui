'use client';

import { usePathname } from 'next/navigation';

export default function BlocksLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isIndex = pathname === '/blocks' || pathname === '/blocks/';
  if (isIndex) return <main id="main">{children}</main>;
  // The block demos render their own <main>, because consumers copy them as app shells.
  return (
    <div id="main" className="block-preview">
      {children}
    </div>
  );
}
