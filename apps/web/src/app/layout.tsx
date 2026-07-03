import type { Metadata } from 'next';
import { Agentation } from 'agentation';
import { SiteHeader } from '@/components/site-header';
import './globals.css';

// Inline, render-blocking theme bootstrap to avoid a flash of the wrong theme.
// A plain <script> (server-rendered into <head>) runs before hydration; using
// next/script with beforeInteractive renders a React <script> element that
// triggers "scripts inside React components are never executed on the client".
const themeInit = `(function(){var d=document.documentElement;var a=localStorage.getItem('appearance');if(a==='dark'||a==='light')d.setAttribute('data-appearance',a);var t=localStorage.getItem('theme');if(t==='modern'||t==='liquid-glass'||t==='neumorph'||t==='claymorphic')d.setAttribute('data-theme',t)})()`;

export const metadata: Metadata = {
  title: 'matix/ui — High-Performance React Components',
  description:
    'Zero-runtime component library built on Base UI and StyleX. Accessible, composable, fast.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>
        <SiteHeader />
        {children}
        {process.env.NODE_ENV === 'development' && <Agentation endpoint="http://localhost:4747" />}
      </body>
    </html>
  );
}
