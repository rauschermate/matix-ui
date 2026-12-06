'use client';

import { Check, Star } from 'lucide-react';
import { Badge } from '@matixui/components/badge';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function BadgeDefault() {
  return <Badge>Badge</Badge>;
}

export function BadgeVariants() {
  return (
    <div {...stylex.props(layout.flex, layout.gap2, layout.items_center)}>
      <Badge variant="solid">Solid</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="soft">Soft</Badge>
    </div>
  );
}

export function BadgeStatus() {
  return (
    <div {...stylex.props(layout.flex, layout.gap2, layout.items_center, layout.wrap)}>
      <Badge variant="success">Active</Badge>
      <Badge variant="warning">Pending</Badge>
      <Badge variant="destructive">Failed</Badge>
      <Badge variant="info">Draft</Badge>
    </div>
  );
}

export function BadgeSizes() {
  return (
    <div {...stylex.props(layout.flex, layout.gap2, layout.items_center)}>
      <Badge size="sm">Small</Badge>
      <Badge size="md">Medium</Badge>
      <Badge size="lg">Large</Badge>
    </div>
  );
}

export function BadgeWithIcon() {
  return (
    <div {...stylex.props(layout.flex, layout.gap2, layout.items_center)}>
      <Badge variant="solid" icon={<Check size={12} aria-hidden="true" />}>
        Verified
      </Badge>
      <Badge variant="soft" icon={<Star size={12} aria-hidden="true" />}>
        Featured
      </Badge>
      <Badge
        variant="outline"
        icon={<Check size={12} aria-hidden="true" />}
        aria-label="Verified"
      />
    </div>
  );
}
