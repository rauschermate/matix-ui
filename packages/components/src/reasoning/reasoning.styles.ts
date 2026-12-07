import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

// Content sets this inline: it holds a value from a prop that CSS cannot know.
export const MAX_HEIGHT = '--mtx-reasoning-max-height';

export const styles = stylex.create({
  content: {
    color: colors.fgMuted,
  },

  // Streamed text keeps the line breaks of the model.
  text: {
    minWidth: 0,
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  },

  scroll: {
    maxBlockSize: `var(${MAX_HEIGHT})`,
    overflowY: 'auto',
  },

  // A reversed column keeps the scroll at the end while the text grows, with no script.
  follow: {
    flexDirection: 'column-reverse',
  },
});
