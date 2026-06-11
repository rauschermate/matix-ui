'use client';

import { Tabs } from '@matix/components/tabs';

export function TabsDefault() {
  return (
    <div style={{ width: '100%', maxWidth: 500 }}>
      <Tabs.Root defaultValue="account">
        <Tabs.List>
          <Tabs.Tab value="account">Account</Tabs.Tab>
          <Tabs.Tab value="password">Password</Tabs.Tab>
          <Tabs.Tab value="notifications">Notifications</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="account">
          <p style={{ fontSize: 14, color: 'var(--fg-subtle)', padding: '16px 0' }}>
            Manage your account settings and preferences.
          </p>
        </Tabs.Panel>
        <Tabs.Panel value="password">
          <p style={{ fontSize: 14, color: 'var(--fg-subtle)', padding: '16px 0' }}>
            Change your password here.
          </p>
        </Tabs.Panel>
        <Tabs.Panel value="notifications">
          <p style={{ fontSize: 14, color: 'var(--fg-subtle)', padding: '16px 0' }}>
            Configure notification preferences.
          </p>
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  );
}
export const TabsDefaultCode = `import { Tabs } from '@matix/components/tabs';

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
    <div style={{ width: '100%', maxWidth: 500 }}>
      <Tabs.Root defaultValue="overview">
        <Tabs.List variant="pill">
          <Tabs.Tab variant="pill" value="overview">
            Overview
          </Tabs.Tab>
          <Tabs.Tab variant="pill" value="activity">
            Activity
          </Tabs.Tab>
          <Tabs.Tab variant="pill" value="settings">
            Settings
          </Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="overview">
          <p style={{ fontSize: 14, color: 'var(--fg-subtle)', padding: '16px 0' }}>
            A high-level view of your workspace.
          </p>
        </Tabs.Panel>
        <Tabs.Panel value="activity">
          <p style={{ fontSize: 14, color: 'var(--fg-subtle)', padding: '16px 0' }}>
            Recent events and changes.
          </p>
        </Tabs.Panel>
        <Tabs.Panel value="settings">
          <p style={{ fontSize: 14, color: 'var(--fg-subtle)', padding: '16px 0' }}>
            Tune preferences for your workspace.
          </p>
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  );
}
export const TabsPillCode = `<Tabs.Root defaultValue="overview">
  <Tabs.List variant="pill">
    <Tabs.Tab variant="pill" value="overview">Overview</Tabs.Tab>
    <Tabs.Tab variant="pill" value="activity">Activity</Tabs.Tab>
    <Tabs.Tab variant="pill" value="settings">Settings</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel value="overview">A high-level view of your workspace.</Tabs.Panel>
  <Tabs.Panel value="activity">Recent events and changes.</Tabs.Panel>
  <Tabs.Panel value="settings">Tune preferences for your workspace.</Tabs.Panel>
</Tabs.Root>`;

export function TabsDisabled() {
  return (
    <div style={{ width: '100%', maxWidth: 500 }}>
      <Tabs.Root defaultValue="active">
        <Tabs.List>
          <Tabs.Tab value="active">Active</Tabs.Tab>
          <Tabs.Tab value="disabled" disabled>
            Disabled
          </Tabs.Tab>
          <Tabs.Tab value="another">Another</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="active">
          <p style={{ fontSize: 14, color: 'var(--fg-subtle)', padding: '16px 0' }}>
            This tab is active.
          </p>
        </Tabs.Panel>
        <Tabs.Panel value="another">
          <p style={{ fontSize: 14, color: 'var(--fg-subtle)', padding: '16px 0' }}>
            Another panel.
          </p>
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
