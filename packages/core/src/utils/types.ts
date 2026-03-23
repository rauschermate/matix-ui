import type { StyleXStyles } from '@stylexjs/stylex';

/** Base props shared by all matix components that support style override */
export interface SxProp {
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

/** Extract the base HTML element props, removing className (we use StyleX) */
export type HTMLProps<E extends HTMLElement = HTMLElement> = Omit<
  React.HTMLAttributes<E>,
  'className' | 'style'
>;

/** Component with forwarded ref */
export type ForwardRefComponent<E extends HTMLElement, P> = React.ForwardRefExoticComponent<
  P & React.RefAttributes<E>
>;
