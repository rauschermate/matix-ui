// Public API
export { sx } from './utils/sx';
export { useControllableState } from './hooks/use-controllable-state';
export { useComposedRefs } from './hooks/use-composed-refs';
export { MatixProvider, useMatixConfig } from './context/matix-provider';

// Animation presets — import these in component packages
export { animationStyles, overlayAnimations } from './animation/styles';
export * from './animation/keyframes.stylex';

// Re-export types
export type { SxProp, HTMLProps, ForwardRefComponent } from './utils/types';
