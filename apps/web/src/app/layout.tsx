import type { Metadata } from 'next';
import Script from 'next/script';
import { Agentation } from 'agentation';
import { SiteHeader } from '@/components/site-header';
import './globals.css';

export const metadata: Metadata = {
  title: 'matix/ui — High-Performance React Components',
  description:
    'Zero-runtime component library built on Base UI and StyleX. Accessible, composable, fast.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="theme-init" strategy="beforeInteractive">
          {`(function(){var d=document.documentElement;var a=localStorage.getItem('appearance');if(a==='dark'||a==='light')d.setAttribute('data-appearance',a);var t=localStorage.getItem('theme');if(t==='modern'||t==='liquid-glass'||t==='neumorph'||t==='claymorphic')d.setAttribute('data-theme',t)})()`}
        </Script>
        <SiteHeader />
        {children}
        {process.env.NODE_ENV === 'development' && <Agentation endpoint="http://localhost:4747" />}
      </body>
    </html>
  );
}
