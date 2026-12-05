'use client';

import { Skeleton } from '@matixui/components/skeleton';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function SkeletonDefault() {
  return (
    <div {...stylex.props(layout.flex, layout.col, layout.gap3, layout.w300)}>
      <div {...stylex.props(layout.flex, layout.gap3, layout.items_center)}>
        <Skeleton variant="circular" width={40} height={40} />
        <div {...stylex.props(layout.grow, layout.flex, layout.col, layout.gap1_5)}>
          <Skeleton width="60%" height={14} />
          <Skeleton width="40%" height={12} />
        </div>
      </div>
      <Skeleton width="100%" height={100} />
    </div>
  );
}
export const SkeletonDefaultCode = `import { Skeleton } from '@matixui/components/skeleton';

<Skeleton variant="circular" width={40} height={40} />
<Skeleton width="60%" height={14} />
<Skeleton width="100%" height={100} />`;
