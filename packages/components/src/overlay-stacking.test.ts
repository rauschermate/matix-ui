import * as stylex from '@stylexjs/stylex';
import { describe, expect, it } from 'vitest';
import { stylexRules } from './test-stylex';
import { styles as dialog } from './dialog/dialog.styles';
import { styles as alertDialog } from './alert-dialog/alert-dialog.styles';
import { styles as drawer } from './drawer/drawer.styles';
import { styles as popover } from './popover/popover.styles';
import { styles as menu } from './menu/menu.styles';
import { styles as select } from './select/select.styles';
import { styles as combobox } from './combobox/combobox.styles';
import { styles as navigationMenu } from './navigation-menu/navigation-menu.styles';
import { styles as tooltip } from './tooltip/tooltip.styles';
import { styles as previewCard } from './preview-card/preview-card.styles';

const OVERLAY = 1300;
const MODAL = 1400;
const POPOVER = 1500;
const TOOLTIP = 1600;

async function zIndexOf(stylesFile: string, className = ''): Promise<number> {
  const rules = await stylexRules(require.resolve(stylesFile));
  const values = className
    .split(' ')
    .map((name) => rules.get(name)?.match(/\{z-index:([^}]+)\}/)?.[1])
    .filter((value) => value !== undefined);
  expect(values).toHaveLength(1);
  return Number(values[0]);
}

describe('overlay stacking', () => {
  it.each([
    [
      'dialog',
      './dialog/dialog.styles.ts',
      stylex.props(dialog.backdrop).className,
      stylex.props(dialog.popup).className,
    ],
    [
      'alert-dialog',
      './alert-dialog/alert-dialog.styles.ts',
      stylex.props(alertDialog.backdrop).className,
      stylex.props(alertDialog.popup).className,
    ],
    [
      'drawer',
      './drawer/drawer.styles.ts',
      stylex.props(drawer.backdrop).className,
      stylex.props(drawer.popupBase).className,
    ],
  ])(
    '%s puts the backdrop on `overlay` and the popup on `modal`',
    async (_, file, backdrop, popup) => {
      expect(await zIndexOf(file, backdrop)).toBe(OVERLAY);
      expect(await zIndexOf(file, popup)).toBe(MODAL);
    },
  );

  it.each([
    [
      'popover positioner',
      './popover/popover.styles.ts',
      stylex.props(popover.positioner).className,
    ],
    ['popover popup', './popover/popover.styles.ts', stylex.props(popover.popup).className],
    [
      'preview-card positioner',
      './preview-card/preview-card.styles.ts',
      stylex.props(previewCard.positioner).className,
    ],
    [
      'preview-card popup',
      './preview-card/preview-card.styles.ts',
      stylex.props(previewCard.popup).className,
    ],
    ['menu positioner', './menu/menu.styles.ts', stylex.props(menu.positioner).className],
    ['menu popup', './menu/menu.styles.ts', stylex.props(menu.popup).className],
    ['select positioner', './select/select.styles.ts', stylex.props(select.positioner).className],
    [
      'combobox positioner',
      './combobox/combobox.styles.ts',
      stylex.props(combobox.positioner).className,
    ],
    [
      'navigation-menu positioner',
      './navigation-menu/navigation-menu.styles.ts',
      stylex.props(navigationMenu.positioner).className,
    ],
  ])('%s stacks above modals', async (_, file, style) => {
    expect(await zIndexOf(file, style)).toBe(POPOVER);
  });

  it('tooltips stack above every other popup', async () => {
    expect(
      await zIndexOf('./tooltip/tooltip.styles.ts', stylex.props(tooltip.positioner).className),
    ).toBe(TOOLTIP);
    expect(
      await zIndexOf('./tooltip/tooltip.styles.ts', stylex.props(tooltip.popup).className),
    ).toBe(TOOLTIP);
  });

  // Without an app CSS reset, width limits plus padding would make the popups wider.
  it.each([
    ['dialog', './dialog/dialog.styles.ts', stylex.props(dialog.popup).className],
    [
      'alert-dialog',
      './alert-dialog/alert-dialog.styles.ts',
      stylex.props(alertDialog.popup).className,
    ],
    ['drawer', './drawer/drawer.styles.ts', stylex.props(drawer.popupBase).className],
    ['popover', './popover/popover.styles.ts', stylex.props(popover.popup).className],
    [
      'preview-card',
      './preview-card/preview-card.styles.ts',
      stylex.props(previewCard.popup).className,
    ],
    ['menu', './menu/menu.styles.ts', stylex.props(menu.popup).className],
    ['tooltip', './tooltip/tooltip.styles.ts', stylex.props(tooltip.popup).className],
  ])('%s popup uses border-box sizing', async (_, file, className = '') => {
    const rules = await stylexRules(require.resolve(file));
    const css = className
      .split(' ')
      .map((name) => rules.get(name) ?? '')
      .join('\n');
    expect(css).toContain('box-sizing:border-box');
  });
});
