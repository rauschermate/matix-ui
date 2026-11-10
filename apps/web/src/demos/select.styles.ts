import * as stylex from '@stylexjs/stylex';

export const toolbar = stylex.create({
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    width: '100%',
  },
  status: { width: 160 },
});
