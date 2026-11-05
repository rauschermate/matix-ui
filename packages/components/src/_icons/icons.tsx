// Internal icon set. Inline SVGs in lucide style — keeps the library
// peer-dependency-free while staying visually consistent with the docs site.
// All icons share a 24×24 viewBox. Pass `size` (default 16) and any standard
// SVG props. `aria-hidden="true"` is set by default; override if the icon is
// the sole accessible name.

import type { ReactElement, SVGProps } from 'react';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  size?: number | string;
}

function Svg({
  size = 16,
  strokeWidth = 1.75,
  children,
  ...props
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const XIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Svg>
);

export const CheckIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <path d="M20 6 9 17l-5-5" />
  </Svg>
);

export const MinusIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <path d="M5 12h14" />
  </Svg>
);

export const PlusIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <path d="M5 12h14M12 5v14" />
  </Svg>
);

export const ChevronDownIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <path d="m6 9 6 6 6-6" />
  </Svg>
);

export const ChevronUpIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <path d="m18 15-6-6-6 6" />
  </Svg>
);

export const ChevronLeftIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <path d="m15 18-6-6 6-6" />
  </Svg>
);

export const ChevronRightIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <path d="m9 18 6-6-6-6" />
  </Svg>
);

export const ChevronsUpDownIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
  </Svg>
);

export const InfoIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4M12 8h.01" />
  </Svg>
);

export const TriangleAlertIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3z" />
    <path d="M12 9v4M12 17h.01" />
  </Svg>
);

export const CircleAlertIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4M12 16h.01" />
  </Svg>
);

export const CircleCheckIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </Svg>
);

export const LoaderCircleIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </Svg>
);

export const CalendarIcon = (props: IconProps): ReactElement => (
  <Svg {...props}>
    <path d="M8 2v4M16 2v4M3 10h18" />
    <rect x="3" y="4" width="18" height="18" rx="2" />
  </Svg>
);
