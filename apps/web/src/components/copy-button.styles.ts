import * as stylex from '@stylexjs/stylex';

// Reproduces the legacy `.copy-btn` position (globals.css) so the button
// still sits in the top-right corner of the relatively-positioned code
// blocks that wrap it.
export const styles = stylex.create({
  root: {
    position: 'absolute',
    top: '10px',
    right: '10px',
  },
});
