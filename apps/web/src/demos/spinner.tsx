'use client';

import { Spinner } from '@matix/components/spinner';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function SpinnerDefault() {
  return (
    <div {...stylex.props(layout.flex, layout.gap4, layout.items_center)}>
      <Spinner />
    </div>
  );
}
export const SpinnerDefaultCode = `import { Spinner } from '@matix/components/spinner';

<Spinner />`;
