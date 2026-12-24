import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import { GlassRefract } from '@/components/glass-refract';
import { LogoShadowDefs } from '@/components/logo-shadow-defs';
import { SITE_THEMES } from '@/lib/site-themes';
import { ToastProvider } from '@matixui/components/toast';
// Theme component hooks, generated from each theme's `hooks` map. Attribute-
// scoped, so the customize preview picks them up from its own `data-theme`.
import '@matixui/tokens/themes/modern.css';
import '@matixui/tokens/themes/liquid-glass.css';
import '@matixui/tokens/themes/skeuomorphic.css';
import '@matixui/tokens/themes/claymorphic.css';
// Pins every token to the data-appearance toggle, including the chart and
// shadow tokens that the inline base palette leaves on the OS setting.
import '@matixui/tokens/appearance.css';
import './globals.css';

// Inline, render-blocking theme bootstrap to avoid a flash of the wrong theme.
// A plain <script> (server-rendered into <head>) runs before hydration; using
// next/script with beforeInteractive renders a React <script> element that
// triggers "scripts inside React components are never executed on the client".
//
// It also sniffs for Blink and sets data-bfurl="1": only Blink renders
// `backdrop-filter: url(#…)` (an SVG filter on the backdrop) — on Safari and
// Firefox the url() token invalidates the WHOLE backdrop-filter value, and
// @supports doesn't catch it (the syntax parses without rendering). So we
// sniff the engine, biased toward a false NEGATIVE: `navigator.userAgentData`
// exists on Chromium; the UA-regex fallback covers builds with it disabled
// while excluding iOS shells (all WebKit). Approach from samasante/liquid-glass
// (MIT). use-site-theme.ts appends the url() to opted-in themes' surface.blur
// only when this flag is set.
//
// The allowlist is SITE_THEMES, which already applies the experimental-theme
// flag. So the bootstrap only honours a stored theme this build still shows,
// and a production build does not restore an experimental theme somebody
// picked in development. A new theme only has to be declared once.
const THEME_IDS = JSON.stringify(SITE_THEMES.map((t) => t.id));

const themeInit = `(function(){var d=document.documentElement;var a=localStorage.getItem('appearance');if(a!=='dark'&&a!=='light')a=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.setAttribute('data-appearance',a);var t=localStorage.getItem('theme');if(${THEME_IDS}.indexOf(t)>-1)d.setAttribute('data-theme',t);try{var ua=navigator.userAgent;var blink=navigator.userAgentData!=null||(/\\b(?:Chrome|Chromium|Edg)\\//.test(ua)&&!/\\b(?:CriOS|EdgiOS|FxiOS|OPiOS)\\b/.test(ua)&&!/iPhone|iPad|iPod/.test(ua));if(blink)d.setAttribute('data-bfurl','1')}catch(e){}})()`;

export const metadata: Metadata = {
  title: 'matix/ui — The design system built for the agentic era',
  description:
    "A type-safe, high-performance React component library that keeps your design system consistent, no matter who's writing the code.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>
        <GlassRefract />
        <LogoShadowDefs />
        <ToastProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <SiteHeader />
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
