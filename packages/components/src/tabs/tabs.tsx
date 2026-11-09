'use client';

// Tabs is a client component but NOT an overlay — no useMatixConfig()
import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './tabs.styles';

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

function TabsList({ variant = 'line', sx: overrideSx, ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List
      {...stylex.props(styles.list, variant === 'pill' && styles.listPill, overrideSx)}
      {...props}
    />
  );
}

function Tab({ variant = 'line', sx: overrideSx, ...props }: TabProps) {
  return (
    <TabsPrimitive.Tab
      className={(state) =>
        stylex.props(
          styles.tab,
          variant === 'pill' && styles.tabPill,
          state.active && (variant === 'pill' ? styles.tabPillSelected : styles.tabSelected),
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
