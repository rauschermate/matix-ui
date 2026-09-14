'use client';

import { Search, Bell, Plus, CircleHelp } from 'lucide-react';
import { Avatar } from '@matix/components/avatar';
import { Badge } from '@matix/components/badge';
import { Button } from '@matix/components/button';
import { Input } from '@matix/components/input';
import { Kbd } from '@matix/components/kbd';
import { Menu } from '@matix/components/menu';
import { Breadcrumb } from '@matix/components/breadcrumb';

export function TopNavDashboardBlock() {
  return (
    <div className="example-frame">
      <DashboardNav />
      <div style={{ padding: 32, maxWidth: 1200, margin: '0 auto' }}>
        <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>
          Dashboard content
        </h1>
        <p style={{ color: 'var(--colors-fg-muted, var(--fg-muted))', marginTop: 8 }}>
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
        top: 0,
        zIndex: 10,
        background: 'var(--colors-bg-base, var(--bg-base))',
        borderBottom: '1px solid var(--colors-border-subtle, var(--border-subtle))',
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
              background:
                'linear-gradient(135deg, var(--mtx-primary-700, var(--colors-primary, var(--primary))), var(--mtx-primary-400, var(--colors-primary-hover, var(--primary-hover))))',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--colors-on-primary, var(--primary-fg))',
              fontWeight: 700,
              fontSize: 12,
            }}
          >
            M
          </div>
          <span style={{ color: 'var(--colors-fg-muted, var(--fg-muted))', fontSize: 14 }}>/</span>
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
            prefix={<Search size={16} aria-hidden="true" />}
            suffix={<Kbd>⌘K</Kbd>}
          />
        </div>

        <Button variant="solid" size="sm">
          <Plus size="1em" aria-hidden="true" />
          New
        </Button>

        <Button variant="ghost" size="sm" aria-label="Help">
          <CircleHelp size="1em" aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="sm" aria-label="Notifications">
          <Bell size="1em" aria-hidden="true" />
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
        color: active
          ? 'var(--colors-fg-base, var(--fg-base))'
          : 'var(--colors-fg-muted, var(--fg-muted))',
        textDecoration: 'none',
        borderBottom: active
          ? '2px solid var(--colors-primary, var(--primary))'
          : '2px solid transparent',
        marginBottom: -1,
      }}
    >
      {children}
    </a>
  );
}
