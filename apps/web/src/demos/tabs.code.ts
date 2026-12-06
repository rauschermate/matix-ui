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

export const TabsDisabledCode = `<Tabs.Root defaultValue="active">
  <Tabs.List>
    <Tabs.Tab value="active">Active</Tabs.Tab>
    <Tabs.Tab value="disabled" disabled>Disabled</Tabs.Tab>
    <Tabs.Tab value="another">Another</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel value="active">This tab is active.</Tabs.Panel>
  <Tabs.Panel value="another">Another panel.</Tabs.Panel>
</Tabs.Root>`;
