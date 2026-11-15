// Internal icon set. Inline SVGs in lucide style — keeps the library
// peer-dependency-free while staying visually consistent with the docs site.
// All icons share a 24×24 viewBox. Pass `size` (default 16) and any standard
// SVG props. `aria-hidden="true"` is set by default; override if the icon is
// the sole accessible name.

import type { ReactElement, SVGProps } from 'react';
import { strokeClass } from './icons.styles';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  size?: number | string;
}

// Each icon is one path string, so an icon costs its path data and no more.
// The PURE mark lets an app bundler drop the icons that it does not render.
const icon =
  (d: string) =>
  ({ size = 16, ...props }: IconProps): ReactElement => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d={d} className={strokeClass} />
    </svg>
  );

const CIRCLE = 'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0z';

export const XIcon = /* @__PURE__ */ icon('M18 6 6 18M6 6l12 12');
export const CheckIcon = /* @__PURE__ */ icon('M20 6 9 17l-5-5');
export const MinusIcon = /* @__PURE__ */ icon('M5 12h14');
export const PlusIcon = /* @__PURE__ */ icon('M5 12h14M12 5v14');
export const ChevronDownIcon = /* @__PURE__ */ icon('m6 9 6 6 6-6');
export const ChevronUpIcon = /* @__PURE__ */ icon('m18 15-6-6-6 6');
export const ChevronLeftIcon = /* @__PURE__ */ icon('m15 18-6-6 6-6');
export const ChevronRightIcon = /* @__PURE__ */ icon('m9 18 6-6-6-6');
export const ChevronsUpDownIcon = /* @__PURE__ */ icon('m7 15 5 5 5-5M7 9l5-5 5 5');
export const InfoIcon = /* @__PURE__ */ icon(`${CIRCLE}M12 16v-4M12 8h.01`);
export const TriangleAlertIcon = /* @__PURE__ */ icon(
  'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3zM12 9v4M12 17h.01',
);
export const CircleAlertIcon = /* @__PURE__ */ icon(`${CIRCLE}M12 8v4M12 16h.01`);
export const CircleCheckIcon = /* @__PURE__ */ icon(`${CIRCLE}M9 12l2 2 4-4`);
export const LoaderCircleIcon = /* @__PURE__ */ icon('M21 12a9 9 0 1 1-6.219-8.56');
export const CalendarIcon = /* @__PURE__ */ icon(
  'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
);
