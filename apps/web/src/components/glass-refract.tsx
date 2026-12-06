'use client';

import dynamic from 'next/dynamic';
import { refractionFilterFor, useSiteTheme } from '@/lib/use-site-theme';

const GlassRefractDefs = dynamic(
  () => import('./glass-refract-defs').then((mod) => mod.GlassRefractDefs),
  { ssr: false },
);

export function GlassRefract() {
  const { themeId } = useSiteTheme();
  return refractionFilterFor(themeId) ? <GlassRefractDefs /> : null;
}
