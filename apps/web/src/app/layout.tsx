import type { Metadata } from 'next';
import { Agentation } from 'agentation';
import { SiteHeader } from '@/components/site-header';
import { GlassRefractDefs } from '@/components/glass-refract-defs';
import { LogoShadowDefs } from '@/components/logo-shadow-defs';
import { SITE_THEMES, LEGACY_THEME_IDS } from '@/lib/site-themes';
// Theme component hooks, generated from each theme's `hooks` map. Attribute-
// scoped, so the customize preview picks them up from its own `data-theme`.
import '@matix/tokens/themes/liquid-glass.css';
import '@matix/tokens/themes/skeuomorphic.css';
import '@matix/tokens/themes/claymorphic.css';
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
// The theme allowlist and the legacy-id map are interpolated from
// site-themes.ts so a new theme, or a renamed one, only has to be declared
// once. The bootstrap migrates a legacy id and writes it back here, before the
// hook reads it — otherwise the pre-paint `data-theme` and the hydrated theme
// disagree for one frame.
const THEME_IDS = JSON.stringify(SITE_THEMES.map((t) => t.id));
const LEGACY_IDS = JSON.stringify(LEGACY_THEME_IDS);

const themeInit = `(function(){var d=document.documentElement;var a=localStorage.getItem('appearance');if(a==='dark'||a==='light')d.setAttribute('data-appearance',a);var t=localStorage.getItem('theme');var L=${LEGACY_IDS};if(t&&L[t]){t=L[t];try{localStorage.setItem('theme',t)}catch(e){}}if(${THEME_IDS}.indexOf(t)>-1)d.setAttribute('data-theme',t);try{var ua=navigator.userAgent;var blink=navigator.userAgentData!=null||(/\\b(?:Chrome|Chromium|Edg)\\//.test(ua)&&!/\\b(?:CriOS|EdgiOS|FxiOS|OPiOS)\\b/.test(ua)&&!/iPhone|iPad|iPod/.test(ua));if(blink)d.setAttribute('data-bfurl','1')}catch(e){}})()`;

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
        <GlassRefractDefs />
        <LogoShadowDefs />
        <SiteHeader />
        {children}
        {process.env.NODE_ENV === 'development' && <Agentation endpoint="http://localhost:4747" />}
      </body>
    </html>
  );
}
