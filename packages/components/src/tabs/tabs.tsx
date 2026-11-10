'use client';

// Tabs is a client component but NOT an overlay — no useMatixConfig()
import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { listMarker, styles } from './tabs.styles';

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
  return <TabsPrimitive.Root {...stylex.props(styles.root, overrideSx)} {...props} />;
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
      {...stylex.props(listMarker, styles.list, variant === 'pill' && styles.listPill, overrideSx)}
      {...props}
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
      className={(state) =>
        stylex.props(
          styles.tab,
          variant === 'line' && styles.tabLine,
          variant === 'pill' && styles.tabPill,
          state.active && selectedStyles[variant ?? 'inherit'],
          state.disabled && styles.tabDisabled,
          overrideSx,
        ).className
      }
      {...props}
    />
  );
}

function TabPanel({ sx: overrideSx, ...props }: TabPanelProps) {
  return <TabsPrimitive.Panel {...stylex.props(styles.panel, overrideSx)} {...props} />;
}

// ── Compound export ─────────────────────────────────────────────────

export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Tab,
  Panel: TabPanel,
};

// Named parts: React Server Components cannot read `Tabs.Root` from a client reference.
export { TabsRoot, TabsList, Tab as TabsTab, TabPanel as TabsPanel };
