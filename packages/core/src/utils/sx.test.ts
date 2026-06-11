import { describe, it, expect } from 'vitest';
import * as stylex from '@stylexjs/stylex';
import { sx, sxState, sxMerge } from './sx';

const styles = stylex.create({
  a: { color: 'red' },
  b: { backgroundColor: 'blue' },
});

describe('sx', () => {
  it('returns a className string for styles', () => {
    expect(typeof sx(styles.a)).toBe('string');
  });

  it('filters out falsy entries', () => {
    expect(sx(styles.a, false, null, undefined)).toBe(sx(styles.a));
  });

  it('returns undefined for no styles', () => {
    expect(sx()).toBeUndefined();
  });
});

describe('sxState', () => {
  it('applies state styles only when the state flag is true', () => {
    const fn = sxState(styles.a, { checked: styles.b });
    expect(fn({ checked: false })).toBe(sx(styles.a));
    expect(fn({ checked: true })).toBe(sx(styles.a, styles.b));
  });
});

describe('sxMerge', () => {
  it('returns internal style alone without override', () => {
    expect(sxMerge(styles.a)).toEqual([styles.a]);
  });

  it('appends the override last so it wins', () => {
    expect(sxMerge(styles.a, styles.b)).toEqual([styles.a, styles.b]);
  });
});
