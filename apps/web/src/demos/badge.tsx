'use client';

import { Badge } from '@matix/components/badge';

export function BadgeDefault() {
  return <Badge>Badge</Badge>;
}
export const BadgeDefaultCode = `import { Badge } from '@matix/components/badge';

<Badge>Badge</Badge>`;

export function BadgeVariants() {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <Badge variant="solid">Solid</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="soft">Soft</Badge>
    </div>
  );
}
export const BadgeVariantsCode = `<Badge variant="solid">Solid</Badge>
<Badge variant="outline">Outline</Badge>
<Badge variant="soft">Soft</Badge>`;

export function BadgeSizes() {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <Badge size="sm">Small</Badge>
      <Badge size="md">Medium</Badge>
      <Badge size="lg">Large</Badge>
    </div>
  );
}
export const BadgeSizesCode = `<Badge size="sm">Small</Badge>
<Badge size="md">Medium</Badge>
<Badge size="lg">Large</Badge>`;
