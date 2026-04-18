'use client';

import { useState } from 'react';
import { Avatar } from '@matix/components/avatar';
import { Badge } from '@matix/components/badge';
import { Button } from '@matix/components/button';
import { Input } from '@matix/components/input';
import { Menu } from '@matix/components/menu';
import { Drawer } from '@matix/components/drawer';
import { NavigationMenu } from '@matix/components/navigation-menu';
import { Separator } from '@matix/components/separator';

// ── Icons ──────────────────────────────────────────────────────────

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

const SearchIcon = () => (
  <svg {...iconProps}><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
);
const MenuIcon = () => (
  <svg {...iconProps}><path d="M3 6h18M3 12h18M3 18h18" /></svg>
);
const BellIcon = () => (
  <svg {...iconProps}><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" /></svg>
);

// ── Block ──────────────────────────────────────────────────────────

export default function TopNavBlock() {
  return (
    <div className="example-frame">
      <TopNav />
      <div style={{ padding: 48, maxWidth: 960, margin: '0 auto' }}>
        <h1 style={{ fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em' }}>
          Main content
        </h1>
        <p style={{ color: 'var(--fg-muted)', marginTop: 12, fontSize: 15 }}>
          The top nav is sticky, uses NavigationMenu on desktop, and collapses into a
          Drawer on mobile. Resize the viewport to see the mobile trigger.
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
            <Input size="sm" placeholder="Search..." prefix={<SearchIcon />} />
          </div>
          <Button variant="ghost" size="sm" aria-label="Notifications">
            <BellIcon />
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
          background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))',
          display: 'grid',
          placeItems: 'center',
          color: 'var(--accent-fg)',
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
      <div style={{ fontSize: 12, color: 'var(--fg-muted)', marginTop: 2 }}>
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
              <MenuIcon />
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
                    color: 'var(--fg-base)',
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
              <Input size="sm" placeholder="Search..." prefix={<SearchIcon />} />
            </div>
          </Drawer.Popup>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  );
}
