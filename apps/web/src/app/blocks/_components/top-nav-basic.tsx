'use client';

import { useState } from 'react';
import { Search, Menu as MenuIcon, Bell } from 'lucide-react';
import { Avatar } from '@matix/components/avatar';
import { Badge } from '@matix/components/badge';
import { Button } from '@matix/components/button';
import { Input } from '@matix/components/input';
import { Menu } from '@matix/components/menu';
import { Drawer } from '@matix/components/drawer';
import { NavigationMenu } from '@matix/components/navigation-menu';
import { Separator } from '@matix/components/separator';

// ── Block ──────────────────────────────────────────────────────────

export function TopNavBasicBlock() {
  return (
    <div className="example-frame">
      <TopNav />
      <div style={{ padding: 48, maxWidth: 960, margin: '0 auto' }}>
        <h1 style={{ fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em' }}>Main content</h1>
        <p
          style={{ color: 'var(--colors-fg-muted, var(--fg-muted))', marginTop: 12, fontSize: 15 }}
        >
          The top nav is sticky, uses NavigationMenu on desktop, and collapses into a Drawer on
          mobile. Resize the viewport to see the mobile trigger.
        </p>
      </div>
    </div>
  );
}

function TopNav() {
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
          justifyContent: 'space-between',
          gap: 16,
          padding: '12px 20px',
          maxWidth: 1400,
          margin: '0 auto',
        }}
      >
        {/* Left cluster: mobile trigger + logo + nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <MobileNav />
          <Brand />
          <DesktopNav />
        </div>

        {/* Right cluster: search + notifications + avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="top-nav-search" style={{ width: 240 }}>
            <Input
              size="sm"
              placeholder="Search..."
              prefix={<Search size={16} aria-hidden="true" />}
            />
          </div>
          <Button variant="ghost" size="sm" aria-label="Notifications">
            <Bell size={16} aria-hidden="true" />
          </Button>
          <UserMenu />
        </div>
      </div>
    </header>
  );
}

function Brand() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: 8,
          background:
            'linear-gradient(135deg, var(--mtx-primary-700, var(--colors-primary, var(--primary))), var(--mtx-primary-400, var(--colors-primary-hover, var(--primary-hover))))',
          display: 'grid',
          placeItems: 'center',
          color: 'var(--colors-on-primary, var(--primary-fg))',
          fontWeight: 700,
          fontSize: 13,
        }}
      >
        M
      </div>
      <div style={{ fontWeight: 600, fontSize: 14 }}>Matix</div>
    </div>
  );
}

function DesktopNav() {
  return (
    <nav className="top-nav-desktop">
      <NavigationMenu.Root>
        <NavigationMenu.List>
          <NavigationMenu.Item>
            <NavigationMenu.Trigger>Products</NavigationMenu.Trigger>
            <NavigationMenu.Content>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, width: 480 }}>
                <FeatureLink
                  title="Components"
                  description="50+ accessible components"
                  badge="New"
                />
                <FeatureLink title="Tokens" description="Design tokens & theming" />
                <FeatureLink title="Charts" description="Composable data viz" />
                <FeatureLink title="CLI" description="Scaffold & configure" />
              </div>
            </NavigationMenu.Content>
          </NavigationMenu.Item>

          <NavigationMenu.Item>
            <NavigationMenu.Trigger>Resources</NavigationMenu.Trigger>
            <NavigationMenu.Content>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 280 }}>
                <FeatureLink title="Documentation" description="Guides & API reference" />
                <FeatureLink title="Examples" description="Full-page layouts" />
                <FeatureLink title="Blog" description="Release notes & articles" />
              </div>
            </NavigationMenu.Content>
          </NavigationMenu.Item>

          <NavigationMenu.Item>
            <NavigationMenu.Link href="#">Pricing</NavigationMenu.Link>
          </NavigationMenu.Item>
          <NavigationMenu.Item>
            <NavigationMenu.Link href="#">Changelog</NavigationMenu.Link>
          </NavigationMenu.Item>
        </NavigationMenu.List>

        <NavigationMenu.Portal>
          <NavigationMenu.Positioner sideOffset={8}>
            <NavigationMenu.Popup>
              <NavigationMenu.Viewport />
            </NavigationMenu.Popup>
          </NavigationMenu.Positioner>
        </NavigationMenu.Portal>
      </NavigationMenu.Root>
    </nav>
  );
}

function FeatureLink({
  title,
  description,
  badge,
}: {
  title: string;
  description: string;
  badge?: string;
}) {
  return (
    <NavigationMenu.Link href="#">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontWeight: 500, fontSize: 13 }}>{title}</span>
        {badge && <Badge variant="soft">{badge}</Badge>}
      </div>
      <div style={{ fontSize: 12, color: 'var(--colors-fg-muted, var(--fg-muted))', marginTop: 2 }}>
        {description}
      </div>
    </NavigationMenu.Link>
  );
}

function UserMenu() {
  return (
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
  );
}

function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <div className="top-nav-mobile">
      <Drawer.Root open={open} onOpenChange={setOpen}>
        <Drawer.Trigger
          render={
            <Button variant="ghost" size="sm" aria-label="Open menu">
              <MenuIcon size={16} aria-hidden="true" />
            </Button>
          }
        />
        <Drawer.Portal>
          <Drawer.Backdrop />
          <Drawer.Popup side="left">
            <Drawer.Title>Navigate</Drawer.Title>
            <div style={{ marginBottom: 16 }}>
              <Drawer.Description>Jump to a section</Drawer.Description>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {[
                'Products',
                'Components',
                'Tokens',
                'Charts',
                'CLI',
                'Resources',
                'Documentation',
                'Examples',
                'Blog',
                'Pricing',
                'Changelog',
              ].map((label) => (
                <a
                  key={label}
                  href="#"
                  onClick={() => setOpen(false)}
                  style={{
                    display: 'block',
                    padding: '10px 12px',
                    borderRadius: 6,
                    fontSize: 14,
                    color: 'var(--colors-fg-base, var(--fg-base))',
                    textDecoration: 'none',
                  }}
                >
                  {label}
                </a>
              ))}
            </div>

            <div style={{ marginBlock: 16 }}>
              <Separator />
            </div>

            <div>
              <Input
                size="sm"
                placeholder="Search..."
                prefix={<Search size={16} aria-hidden="true" />}
              />
            </div>
          </Drawer.Popup>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  );
}
