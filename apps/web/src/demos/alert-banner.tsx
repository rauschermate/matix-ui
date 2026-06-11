'use client';

import { AlertBanner } from '@matix/components/alert-banner';

export function AlertBannerDefault() {
  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 500 }}
    >
      <AlertBanner variant="info">This is an informational message.</AlertBanner>
      <AlertBanner variant="success">Your changes have been saved.</AlertBanner>
      <AlertBanner variant="warning">Your trial expires in 3 days.</AlertBanner>
      <AlertBanner variant="error">Something went wrong. Please try again.</AlertBanner>
    </div>
  );
}
export const AlertBannerDefaultCode = `import { AlertBanner } from '@matix/components/alert-banner';

<AlertBanner variant="info">Informational message.</AlertBanner>
<AlertBanner variant="success">Changes saved.</AlertBanner>
<AlertBanner variant="warning">Trial expires in 3 days.</AlertBanner>
<AlertBanner variant="error">Something went wrong.</AlertBanner>`;
