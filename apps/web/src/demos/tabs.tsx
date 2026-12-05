'use client';

import { Tabs } from '@matixui/components/tabs';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { styles } from './tabs.styles';

export function TabsDefault() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW500)}>
      <Tabs.Root defaultValue="account">
        <Tabs.List>
          <Tabs.Tab value="account">Account</Tabs.Tab>
          <Tabs.Tab value="password">Password</Tabs.Tab>
          <Tabs.Tab value="notifications">Notifications</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="account">
          <p {...stylex.props(styles.panelText)}>Manage your account settings and preferences.</p>
        </Tabs.Panel>
        <Tabs.Panel value="password">
          <p {...stylex.props(styles.panelText)}>Change your password here.</p>
        </Tabs.Panel>
        <Tabs.Panel value="notifications">
          <p {...stylex.props(styles.panelText)}>Configure notification preferences.</p>
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  );
}
export const TabsDefaultCode = `import { Tabs } from '@matixui/components/tabs';

<Tabs.Root defaultValue="account">
  <Tabs.List>
    <Tabs.Tab value="account">Account</Tabs.Tab>
    <Tabs.Tab value="password">Password</Tabs.Tab>
    <Tabs.Tab value="notifications">Notifications</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel value="account">Manage your account settings.</Tabs.Panel>
  <Tabs.Panel value="password">Change your password here.</Tabs.Panel>
  <Tabs.Panel value="notifications">Configure notification preferences.</Tabs.Panel>
</Tabs.Root>`;

export function TabsPill() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW500)}>
      <Tabs.Root defaultValue="overview">
        <Tabs.List variant="pill">
          <Tabs.Tab value="overview">Overview</Tabs.Tab>
          <Tabs.Tab value="activity">Activity</Tabs.Tab>
          <Tabs.Tab value="settings">Settings</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="overview">
          <p {...stylex.props(styles.panelText)}>A high-level view of your workspace.</p>
        </Tabs.Panel>
        <Tabs.Panel value="activity">
          <p {...stylex.props(styles.panelText)}>Recent events and changes.</p>
        </Tabs.Panel>
        <Tabs.Panel value="settings">
          <p {...stylex.props(styles.panelText)}>Tune preferences for your workspace.</p>
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  );
}
export const TabsPillCode = `<Tabs.Root defaultValue="overview">
  <Tabs.List variant="pill">
    <Tabs.Tab value="overview">Overview</Tabs.Tab>
    <Tabs.Tab value="activity">Activity</Tabs.Tab>
    <Tabs.Tab value="settings">Settings</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel value="overview">A high-level view of your workspace.</Tabs.Panel>
  <Tabs.Panel value="activity">Recent events and changes.</Tabs.Panel>
  <Tabs.Panel value="settings">Tune preferences for your workspace.</Tabs.Panel>
</Tabs.Root>`;

export function TabsVertical() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW500)}>
      <Tabs.Root defaultValue="general" orientation="vertical">
        <Tabs.List>
          <Tabs.Tab value="general">General</Tabs.Tab>
          <Tabs.Tab value="members">Members</Tabs.Tab>
          <Tabs.Tab value="billing">Billing</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="general">
          <p {...stylex.props(styles.verticalText)}>Name, URL, and default language.</p>
        </Tabs.Panel>
        <Tabs.Panel value="members">
          <p {...stylex.props(styles.verticalText)}>Invite people and set their roles.</p>
        </Tabs.Panel>
        <Tabs.Panel value="billing">
          <p {...stylex.props(styles.verticalText)}>Plan, invoices, and payment method.</p>
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  );
}
export const TabsVerticalCode = `<Tabs.Root defaultValue="general" orientation="vertical">
  <Tabs.List>
    <Tabs.Tab value="general">General</Tabs.Tab>
    <Tabs.Tab value="members">Members</Tabs.Tab>
    <Tabs.Tab value="billing">Billing</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel value="general">Name, URL, and default language.</Tabs.Panel>
  <Tabs.Panel value="members">Invite people and set their roles.</Tabs.Panel>
  <Tabs.Panel value="billing">Plan, invoices, and payment method.</Tabs.Panel>
</Tabs.Root>`;

export function TabsDisabled() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW500)}>
      <Tabs.Root defaultValue="active">
        <Tabs.List>
          <Tabs.Tab value="active">Active</Tabs.Tab>
          <Tabs.Tab value="disabled" disabled>
            Disabled
          </Tabs.Tab>
          <Tabs.Tab value="another">Another</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="active">
          <p {...stylex.props(styles.panelText)}>This tab is active.</p>
        </Tabs.Panel>
        <Tabs.Panel value="another">
          <p {...stylex.props(styles.panelText)}>Another panel.</p>
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  );
}
export const TabsDisabledCode = `<Tabs.Root defaultValue="active">
  <Tabs.List>
    <Tabs.Tab value="active">Active</Tabs.Tab>
    <Tabs.Tab value="disabled" disabled>Disabled</Tabs.Tab>
    <Tabs.Tab value="another">Another</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel value="active">This tab is active.</Tabs.Panel>
  <Tabs.Panel value="another">Another panel.</Tabs.Panel>
</Tabs.Root>`;
