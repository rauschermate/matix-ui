'use client';

// Tabs is a client component but NOT an overlay — no useMatixConfig()
import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import type { StyleXStyles } from '@stylexjs/stylex';
import { listMarker, styles } from './tabs.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type TabsVariant = 'line' | 'pill';

interface TabsRootProps extends Omit<TabsPrimitive.Root.Props, 'className'> {
  sx?: StyleXStyles;
}

interface TabsListProps extends Omit<TabsPrimitive.List.Props, 'className'> {
  variant?: TabsVariant;
  sx?: StyleXStyles;
}

interface TabProps extends Omit<TabsPrimitive.Tab.Props, 'className'> {
  /** Overrides the variant that the Tab takes from its Tabs.List. */
  variant?: TabsVariant;
  sx?: StyleXStyles;
}

interface TabPanelProps extends Omit<TabsPrimitive.Panel.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function TabsRoot({ sx: overrideSx, ...props }: TabsRootProps) {
  return <TabsPrimitive.Root {...props} className={cx(props, styles.root, overrideSx)} />;
}

function TabsList({
  variant = 'line',
  activateOnFocus = true,
  sx: overrideSx,
  ...props
}: TabsListProps) {
  return (
    <TabsPrimitive.List
      data-variant={variant}
      activateOnFocus={activateOnFocus}
      {...props}
      className={cx(
        props,
        listMarker,
        styles.list,
        variant === 'pill' && styles.listPill,
        overrideSx,
      )}
    />
  );
}

const selectedStyles = {
  line: styles.tabSelected,
  pill: styles.tabPillSelected,
  inherit: styles.tabSelectedInherited,
};

function Tab({ variant, sx: overrideSx, ...props }: TabProps) {
  return (
    <TabsPrimitive.Tab
      {...props}
      className={(state) =>
        cx(
          props,
          styles.tab,
          variant === 'line' && styles.tabLine,
          variant === 'pill' && styles.tabPill,
          state.active && selectedStyles[variant ?? 'inherit'],
          state.disabled && styles.tabDisabled,
          overrideSx,
        )
      }
    />
  );
}

function TabPanel({ sx: overrideSx, ...props }: TabPanelProps) {
  return <TabsPrimitive.Panel {...props} className={cx(props, styles.panel, overrideSx)} />;
}

// ── Compound export ─────────────────────────────────────────────────

export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Tab,
  Panel: TabPanel,
};
