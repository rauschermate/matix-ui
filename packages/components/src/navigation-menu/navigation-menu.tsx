'use client';

import type { ReactNode } from 'react';
import { NavigationMenu as NavigationMenuPrimitive } from '@base-ui/react/navigation-menu';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matixui/core/animation/styles';
import { ChevronDownIcon } from '../_icons/icons';
import { styles } from './navigation-menu.styles';
import { cx } from '../_utils/cx';
import { surfaceMarker, surfaceStyles } from '../_utils/surface.styles';

// ── Types ──────────────────────────────────────────────────────────

interface RootProps extends Omit<NavigationMenuPrimitive.Root.Props, 'className'> {
  sx?: StyleXStyles;
}

interface ListProps extends Omit<NavigationMenuPrimitive.List.Props, 'className'> {
  sx?: StyleXStyles;
}

interface ItemProps extends Omit<NavigationMenuPrimitive.Item.Props, 'className'> {
  sx?: StyleXStyles;
}

interface TriggerProps extends Omit<NavigationMenuPrimitive.Trigger.Props, 'className' | 'render'> {
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: { indicator?: ReactNode };
  sx?: StyleXStyles;
}

interface ContentProps extends Omit<NavigationMenuPrimitive.Content.Props, 'className'> {
  sx?: StyleXStyles;
}

interface LinkProps extends Omit<NavigationMenuPrimitive.Link.Props, 'className'> {
  sx?: StyleXStyles;
}

interface PositionerProps extends Omit<NavigationMenuPrimitive.Positioner.Props, 'className'> {
  sx?: StyleXStyles;
}

interface PopupProps extends Omit<NavigationMenuPrimitive.Popup.Props, 'className'> {
  sx?: StyleXStyles;
}

interface ViewportProps extends Omit<NavigationMenuPrimitive.Viewport.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function Root({ sx: overrideSx, ...props }: RootProps) {
  return <NavigationMenuPrimitive.Root {...props} {...cx(props, styles.root, overrideSx)} />;
}

function List({ sx: overrideSx, ...props }: ListProps) {
  return <NavigationMenuPrimitive.List {...props} {...cx(props, styles.list, overrideSx)} />;
}

function Item({ sx: overrideSx, ...props }: ItemProps) {
  return <NavigationMenuPrimitive.Item {...props} {...cx(props, styles.item, overrideSx)} />;
}

function Trigger({ sx: overrideSx, children, icons, ...props }: TriggerProps) {
  return (
    <NavigationMenuPrimitive.Trigger
      // `render` gives us the trigger's open state so the chevron can react
      // to it directly, instead of a `:is([data-open]) &` parent selector.
      render={(triggerProps, state) => (
        <button {...triggerProps}>
          {children}
          <span {...stylex.props(styles.icon, state.open && styles.iconOpen)}>
            {icons?.indicator ?? <ChevronDownIcon size={12} />}
          </span>
        </button>
      )}
      {...props}
      style={cx(props, overrideSx).style}
      className={(state) =>
        cx(
          props,
          styles.trigger,
          styles.triggerFocusVisible,
          animationStyles.transition,
          state.open && styles.triggerOpen,
          overrideSx,
        ).className
      }
    />
  );
}

function Content({ sx: overrideSx, ...props }: ContentProps) {
  return <NavigationMenuPrimitive.Content {...props} {...cx(props, styles.content, overrideSx)} />;
}

function Link({ sx: overrideSx, ...props }: LinkProps) {
  return (
    <NavigationMenuPrimitive.Link
      {...props}
      {...cx(props, styles.link, styles.linkFocusVisible, animationStyles.transition, overrideSx)}
    />
  );
}

function Portal(props: NavigationMenuPrimitive.Portal.Props) {
  return <NavigationMenuPrimitive.Portal {...props} />;
}

function Positioner({ sx: overrideSx, ...props }: PositionerProps) {
  return (
    <NavigationMenuPrimitive.Positioner {...props} {...cx(props, styles.positioner, overrideSx)} />
  );
}

function Popup({ sx: overrideSx, ...props }: PopupProps) {
  return (
    <NavigationMenuPrimitive.Popup
      {...props}
      data-surface=""
      {...cx(
        props,
        surfaceMarker,
        surfaceStyles.controls,
        surfaceStyles.panels,
        styles.popup,
        overrideSx,
      )}
    />
  );
}

function Viewport({ sx: overrideSx, ...props }: ViewportProps) {
  return (
    <NavigationMenuPrimitive.Viewport {...props} {...cx(props, styles.viewport, overrideSx)} />
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const NavigationMenu = {
  Root,
  List,
  Item,
  Trigger,
  Content,
  Link,
  Portal,
  Positioner,
  Popup,
  Viewport,
};
