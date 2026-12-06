export const BadgeDefaultCode = `import { Badge } from '@matixui/components/badge';

<Badge>Badge</Badge>`;

export const BadgeVariantsCode = `<Badge variant="solid">Solid</Badge>
<Badge variant="outline">Outline</Badge>
<Badge variant="soft">Soft</Badge>`;

export const BadgeStatusCode = `<Badge variant="success">Active</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="destructive">Failed</Badge>
<Badge variant="info">Draft</Badge>`;

export const BadgeSizesCode = `<Badge size="sm">Small</Badge>
<Badge size="md">Medium</Badge>
<Badge size="lg">Large</Badge>`;

export const BadgeWithIconCode = `import { Check, Star } from 'lucide-react';

// Icon + text
<Badge variant="solid" icon={<Check size={12} />}>Verified</Badge>
<Badge variant="soft" icon={<Star size={12} />}>Featured</Badge>

// Icon only — pass aria-label for accessibility
<Badge variant="outline" icon={<Check size={12} />} aria-label="Verified" />`;
