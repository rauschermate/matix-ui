'use client';

import { Plus, ArrowRight, Trash2, Star, Bell, Inbox } from 'lucide-react';
import { IconButton } from '@matixui/components/icon-button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function IconButtonUsage() {
  return (
    <IconButton aria-label="Add item">
      <Plus size="1em" aria-hidden="true" />
    </IconButton>
  );
}
export const IconButtonUsageCode = `import { Plus } from 'lucide-react';
import { IconButton } from '@matixui/components/icon-button';

<IconButton aria-label="Add item">
  <Plus size="1em" aria-hidden="true" />
</IconButton>`;

export function IconButtonVariants() {
  return (
    <div {...stylex.props(layout.flex, layout.gap2, layout.items_center, layout.wrap)}>
      <IconButton variant="solid" aria-label="Add item">
        <Plus size="1em" aria-hidden="true" />
      </IconButton>
      <IconButton variant="outline" aria-label="Next">
        <ArrowRight size="1em" aria-hidden="true" />
      </IconButton>
      <IconButton variant="soft" aria-label="Delete">
        <Trash2 size="1em" aria-hidden="true" />
      </IconButton>
      <IconButton variant="ghost" aria-label="Delete">
        <Trash2 size="1em" aria-hidden="true" />
      </IconButton>
    </div>
  );
}
export const IconButtonVariantsCode = `import { Plus, ArrowRight, Trash2 } from 'lucide-react';
import { IconButton } from '@matixui/components/icon-button';

<IconButton variant="solid" aria-label="Add item">
  <Plus size="1em" aria-hidden="true" />
</IconButton>
<IconButton variant="outline" aria-label="Next">
  <ArrowRight size="1em" aria-hidden="true" />
</IconButton>
<IconButton variant="soft" aria-label="Delete">
  <Trash2 size="1em" aria-hidden="true" />
</IconButton>
<IconButton variant="ghost" aria-label="Delete">
  <Trash2 size="1em" aria-hidden="true" />
</IconButton>`;

export function IconButtonSizes() {
  return (
    <div {...stylex.props(layout.flex, layout.gap2, layout.items_center)}>
      <IconButton size="xs" aria-label="Delete">
        <Trash2 size="1em" aria-hidden="true" />
      </IconButton>
      <IconButton size="sm" aria-label="Delete">
        <Trash2 size="1em" aria-hidden="true" />
      </IconButton>
      <IconButton size="md" aria-label="Delete">
        <Trash2 size="1em" aria-hidden="true" />
      </IconButton>
      <IconButton size="lg" aria-label="Delete">
        <Trash2 size="1em" aria-hidden="true" />
      </IconButton>
    </div>
  );
}
export const IconButtonSizesCode = `<IconButton size="xs" aria-label="Delete">
  <Trash2 size="1em" aria-hidden="true" />
</IconButton>
<IconButton size="sm" aria-label="Delete">…</IconButton>
<IconButton size="md" aria-label="Delete">…</IconButton>
<IconButton size="lg" aria-label="Delete">
  <Trash2 size="1em" aria-hidden="true" />
</IconButton>`;

export function IconButtonDisabled() {
  return (
    <div {...stylex.props(layout.flex, layout.gap2)}>
      <IconButton variant="solid" disabled aria-label="Favorite">
        <Star size="1em" aria-hidden="true" />
      </IconButton>
      <IconButton variant="outline" disabled aria-label="Favorite">
        <Star size="1em" aria-hidden="true" />
      </IconButton>
      <IconButton variant="ghost" disabled aria-label="Favorite">
        <Star size="1em" aria-hidden="true" />
      </IconButton>
    </div>
  );
}
export const IconButtonDisabledCode = `<IconButton variant="solid" disabled aria-label="Favorite">
  <Star size="1em" aria-hidden="true" />
</IconButton>
<IconButton variant="outline" disabled aria-label="Favorite">…</IconButton>
<IconButton variant="ghost" disabled aria-label="Favorite">…</IconButton>`;

export function IconButtonCount() {
  return (
    <div {...stylex.props(layout.flex, layout.gap4, layout.items_center)}>
      <IconButton aria-label="Notifications, 3 unread" count={3}>
        <Bell size="1em" aria-hidden="true" />
      </IconButton>
      <IconButton variant="outline" aria-label="Inbox, more than 99 unread" count={128}>
        <Inbox size="1em" aria-hidden="true" />
      </IconButton>
    </div>
  );
}
export const IconButtonCountCode = `import { Bell, Inbox } from 'lucide-react';

<IconButton aria-label="Notifications, 3 unread" count={3}>
  <Bell size="1em" aria-hidden="true" />
</IconButton>
<IconButton variant="outline" aria-label="Inbox, more than 99 unread" count={128}>
  <Inbox size="1em" aria-hidden="true" />
</IconButton>`;
