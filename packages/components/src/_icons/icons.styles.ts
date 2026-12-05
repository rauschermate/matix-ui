import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';

const styles = stylex.create({
  // A theme sets the stroke weight, so the built-in icons can match the weight
  // of the icon library that the app uses.
  icon: { strokeWidth: `var(${hooks.iconStrokeWidth}, 1.75)` },
});

// A plain class string, so the icons file needs no StyleX runtime call.
export const strokeClass = stylex.props(styles.icon).className;
