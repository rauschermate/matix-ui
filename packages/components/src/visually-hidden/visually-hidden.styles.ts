import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  base: {
    // Standard visually-hidden technique — visible to screen readers, invisible to sighted users
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: '0px',
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    borderWidth: 0,
  },
});
