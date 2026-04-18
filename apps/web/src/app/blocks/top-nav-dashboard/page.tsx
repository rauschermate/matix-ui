'use client';

import { Avatar } from '@matix/components/avatar';
import { Badge } from '@matix/components/badge';
import { Button } from '@matix/components/button';
import { Input } from '@matix/components/input';
import { Kbd } from '@matix/components/kbd';
import { Menu } from '@matix/components/menu';
import { Breadcrumb } from '@matix/components/breadcrumb';

const iconProps = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};
const SearchIcon = () => <svg {...iconProps}><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>;
const BellIcon = () => <svg {...iconProps}><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" /></svg>;
const PlusIcon = () => <svg {...iconProps}><path d="M12 5v14M5 12h14" /></svg>;
const HelpIcon = () => <svg {...iconProps}><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01" /></svg>;

export default function TopNavDashboardBlock() {
  return (
    <div className="example-frame">
      <DashboardNav />
      <div style={{ padding: 32, maxWidth: 1200, margin: '0 auto' }}>
        <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>
          Dashboard content
        </h1>
        <p style={{ color: 'var(--fg-muted)', marginTop: 8 }}>
          Two-row top nav: breadcrumb + primary actions, followed by section tabs or filters.
        </p>
      </div>
    </div>
  );
}

function DashboardNav() {
  return (
    <header
      style={{
        position: 'sticky',
        top: 'var(--header-height)',
        zIndex: 10,
        background: 'var(--bg-base)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '10px 20px',
          maxWidth: 1400,
          margin: '0 auto',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 7,
              background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--accent-fg)',
              fontWeight: 700,
              fontSize: 12,
            }}
          >
            M
          </div>
          <span style={{ color: 'var(--fg-muted)', fontSize: 14 }}>/</span>
          <Breadcrumb>
            <Breadcrumb.List>
              <Breadcrumb.Item>
                <Breadcrumb.Link href="#">Acme Corp</Breadcrumb.Link>
              </Breadcrumb.Item>
              <Breadcrumb.Separator />
              <Breadcrumb.Item>
                <Breadcrumb.Link href="#">Projects</Breadcrumb.Link>
              </Breadcrumb.Item>
              <Breadcrumb.Separator />
              <Breadcrumb.Item>
                <Breadcrumb.Page>matix/ui</Breadcrumb.Page>
              </Breadcrumb.Item>
            </Breadcrumb.List>
          </Breadcrumb>
          <Badge variant="soft">Production</Badge>
        </div>

        <div style={{ flex: 1 }} />

        <div style={{ position: 'relative', width: 280 }}>
          <Input
            size="sm"
            placeholder="Search anything..."
            prefix={<SearchIcon />}
            suffix={<Kbd>⌘K</Kbd>}
          />
        </div>

        <Button variant="solid" size="sm">
          <PlusIcon />
          New
        </Button>

        <Button variant="ghost" size="sm" aria-label="Help">
          <HelpIcon />
        </Button>
        <Button variant="ghost" size="sm" aria-label="Notifications">
          <BellIcon />
        </Button>

        <Menu.Root>
          <Menu.Trigger
            render={
              <button
                type="button"
                aria-label="Account menu"
                style={{ all: 'unset', cursor: 'pointer', borderRadius: 999 }}
              />
            }
          >
            <Avatar fallback="MR" size="sm" />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner align="end" sideOffset={8}>
              <Menu.Popup>
                <Menu.Item>Profile</Menu.Item>
                <Menu.Item>Billing</Menu.Item>
                <Menu.Item>Settings</Menu.Item>
                <Menu.Separator />
                <Menu.Item>Sign out</Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </div>

      {/* Section tabs */}
      <div
        style={{
          display: 'flex',
          gap: 4,
          padding: '0 20px',
          maxWidth: 1400,
          margin: '0 auto',
        }}
      >
        <TabLink active>Overview</TabLink>
        <TabLink>Activity</TabLink>
        <TabLink>Issues</TabLink>
        <TabLink>Deployments</TabLink>
        <TabLink>Settings</TabLink>
      </div>
    </header>
  );
}

function TabLink({ children, active }: { children: React.ReactNode; active?: boolean }) {
  return (
    <a
      href="#"
      style={{
        padding: '10px 12px',
        fontSize: 13,
        fontWeight: 500,
        color: active ? 'var(--fg-base)' : 'var(--fg-muted)',
        textDecoration: 'none',
        borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
        marginBottom: -1,
      }}
    >
      {children}
    </a>
  );
}
