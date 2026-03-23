'use client';

// Tabs is a client component but NOT an overlay — no useMatixConfig()
import { Tabs as BaseTabs } from '@base-ui-components/react/tabs';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './tabs.styles';

// ── Types ──────────────────────────────────────────────────────────

interface TabsRootProps extends Omit<BaseTabs.Root.Props, 'className'> {
  sx?: StyleXStyles;
}

interface TabsListProps extends Omit<BaseTabs.List.Props, 'className'> {
  sx?: StyleXStyles;
}

interface TabProps extends Omit<BaseTabs.Tab.Props, 'className'> {
  sx?: StyleXStyles;
}

interface TabPanelProps extends Omit<BaseTabs.Panel.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function TabsRoot({ sx: overrideSx, ...props }: TabsRootProps) {
  return (
    <BaseTabs.Root
      {...stylex.props(styles.root, overrideSx)}
      {...props}
    />
  );
}

function TabsList({ sx: overrideSx, ...props }: TabsListProps) {
  return (
    <BaseTabs.List
      {...stylex.props(styles.list, overrideSx)}
      {...props}
    />
  );
}

function Tab({ sx: overrideSx, ...props }: TabProps) {
  return (
    <BaseTabs.Tab
      className={(state) =>
        stylex.props(
          styles.tab,
          styles.tabHover,
          state.selected && styles.tabSelected,
          state.disabled && styles.tabDisabled,
          state.focusVisible && styles.tabFocusVisible,
          overrideSx,
        ).className
      }
      {...props}
    />
  );
}

function TabPanel({ sx: overrideSx, ...props }: TabPanelProps) {
  return (
    <BaseTabs.Panel
      {...stylex.props(styles.panel, overrideSx)}
      {...props}
    />
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Tab,
  Panel: TabPanel,
};
