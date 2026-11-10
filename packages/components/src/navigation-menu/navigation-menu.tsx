'use client';

import { NavigationMenu as NavigationMenuPrimitive } from '@base-ui/react/navigation-menu';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { ChevronDownIcon } from '../_icons/icons';
import { styles } from './navigation-menu.styles';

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
  return <NavigationMenuPrimitive.Root {...stylex.props(styles.root, overrideSx)} {...props} />;
}

function List({ sx: overrideSx, ...props }: ListProps) {
  return <NavigationMenuPrimitive.List {...stylex.props(styles.list, overrideSx)} {...props} />;
}

function Item({ sx: overrideSx, ...props }: ItemProps) {
  return <NavigationMenuPrimitive.Item {...stylex.props(styles.item, overrideSx)} {...props} />;
}

function Trigger({ sx: overrideSx, children, ...props }: TriggerProps) {
  return (
    <NavigationMenuPrimitive.Trigger
      className={(state) =>
        stylex.props(
          styles.trigger,
          animationStyles.transition,
          state.open && styles.triggerOpen,
          overrideSx,
        ).className
      }
      // `render` gives us the trigger's open state so the chevron can react
      // to it directly, instead of a `:is([data-open]) &` parent selector.
      render={(triggerProps, state) => (
        <button {...triggerProps}>
          {children}
          <ChevronDownIcon
            size={12}
            {...stylex.props(styles.icon, state.open && styles.iconOpen)}
          />
        </button>
      )}
      {...props}
    />
  );
}

function Content({ sx: overrideSx, ...props }: ContentProps) {
  return (
    <NavigationMenuPrimitive.Content {...stylex.props(styles.content, overrideSx)} {...props} />
  );
}

function Link({ sx: overrideSx, ...props }: LinkProps) {
  return (
    <NavigationMenuPrimitive.Link
      {...stylex.props(styles.link, animationStyles.transition, overrideSx)}
      {...props}
    />
  );
}

function Portal(props: NavigationMenuPrimitive.Portal.Props) {
  return <NavigationMenuPrimitive.Portal {...props} />;
}

function Positioner({ sx: overrideSx, ...props }: PositionerProps) {
  return (
    <NavigationMenuPrimitive.Positioner
      {...stylex.props(styles.positioner, overrideSx)}
      {...props}
    />
  );
}

function Popup({ sx: overrideSx, ...props }: PopupProps) {
  return <NavigationMenuPrimitive.Popup {...stylex.props(styles.popup, overrideSx)} {...props} />;
}

function Viewport({ sx: overrideSx, ...props }: ViewportProps) {
  return (
    <NavigationMenuPrimitive.Viewport {...stylex.props(styles.viewport, overrideSx)} {...props} />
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

// Named parts: React Server Components cannot read `NavigationMenu.Root` from a client reference.
export {
  Root as NavigationMenuRoot,
  List as NavigationMenuList,
  Item as NavigationMenuItem,
  Trigger as NavigationMenuTrigger,
  Content as NavigationMenuContent,
  Link as NavigationMenuLink,
  Portal as NavigationMenuPortal,
  Positioner as NavigationMenuPositioner,
  Popup as NavigationMenuPopup,
  Viewport as NavigationMenuViewport,
};
