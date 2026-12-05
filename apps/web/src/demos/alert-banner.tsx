'use client';

import { AlertBanner } from '@matixui/components/alert-banner';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function AlertBannerDefault() {
  return (
    <div {...stylex.props(layout.flex, layout.col, layout.gap3, layout.wFull, layout.maxW500)}>
      <AlertBanner variant="info">This is an informational message.</AlertBanner>
      <AlertBanner variant="success">Your changes have been saved.</AlertBanner>
      <AlertBanner variant="warning">Your trial expires in 3 days.</AlertBanner>
      <AlertBanner variant="error">Something went wrong. Please try again.</AlertBanner>
    </div>
  );
}
export const AlertBannerDefaultCode = `import { AlertBanner } from '@matixui/components/alert-banner';

<AlertBanner variant="info">Informational message.</AlertBanner>
<AlertBanner variant="success">Changes saved.</AlertBanner>
<AlertBanner variant="warning">Trial expires in 3 days.</AlertBanner>
<AlertBanner variant="error">Something went wrong.</AlertBanner>`;
