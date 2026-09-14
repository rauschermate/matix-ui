'use client';

import { ColorScales } from '@/app/customize/color-scales';
import { useSiteTheme } from '@/lib/use-site-theme';
import { useIsDark } from '@/lib/use-is-dark';

/**
 * The same ramps the customize page draws, for whichever theme and appearance
 * the site is currently showing — so switching either in the header updates the
 * page rather than showing a fixed picture of the default.
 */
export function LiveScales() {
  const { themeId, themes } = useSiteTheme();
  const isDark = useIsDark();
  const theme = themes.find((t) => t.id === themeId) ?? themes[0];
  return <ColorScales theme={theme} isDark={isDark} />;
}
