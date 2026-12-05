'use client';

import { useEffect, useId, useState, type ComponentType } from 'react';
import * as stylex from '@stylexjs/stylex';
import {
  BarChart3,
  ChevronsUpDown,
  FileText,
  LayoutDashboard,
  Menu as MenuIcon,
  PanelLeft,
  Settings,
  ShoppingCart,
  Users,
  Wind,
  type LucideProps,
} from 'lucide-react';
import { Avatar } from '@matixui/components/avatar';
import { Breadcrumb } from '@matixui/components/breadcrumb';
import { Button } from '@matixui/components/button';
import { Drawer } from '@matixui/components/drawer';
import { IconButton } from '@matixui/components/icon-button';
import { Menu } from '@matixui/components/menu';
import { Separator } from '@matixui/components/separator';
import { Tooltip } from '@matixui/components/tooltip';
import { VisuallyHidden } from '@matixui/components/visually-hidden';
import { styles } from './app-shell-sidebar.styles';

type NavItem = { id: string; label: string; icon: ComponentType<LucideProps> };

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'customers', label: 'Customers', icon: Users },
      { id: 'orders', label: 'Orders', icon: ShoppingCart },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { id: 'reports', label: 'Reports', icon: FileText },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

const user = { name: 'Mira Patel', email: 'mira@northwind.dev', initials: 'MP' };

export function AppShellSidebarBlock() {
  // In a real app, derive the active item from the router, e.g. usePathname().
  const [active, setActive] = useState('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const sidebarId = useId();
  const current = groups.flatMap((g) => g.items).find((item) => item.id === active);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== 'b' || !(event.metaKey || event.ctrlKey)) return;
      if (event.altKey || event.shiftKey) return;
      // Cmd+B is bold in rich-text editors, so leave it to them.
      if (event.target instanceof HTMLElement && event.target.isContentEditable) return;
      event.preventDefault();
      setCollapsed((value) => !value);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div {...stylex.props(styles.shell)}>
      <aside
        id={sidebarId}
        aria-label="Sidebar"
        {...stylex.props(styles.sidebar, collapsed && styles.sidebarCollapsed)}
      >
        <SidebarContent collapsed={collapsed} active={active} onNavigate={setActive} />
      </aside>

      <div {...stylex.props(styles.content)}>
        <header {...stylex.props(styles.topBar)}>
          <Drawer.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
            <Drawer.Trigger
              render={<IconButton aria-label="Open sidebar" sx={styles.mobileOnly} />}
            >
              <MenuIcon size={18} aria-hidden="true" />
            </Drawer.Trigger>
            <Drawer.Portal>
              <Drawer.Backdrop />
              <Drawer.Popup side="left" sx={styles.drawer}>
                <VisuallyHidden>
                  <Drawer.Title>Navigation</Drawer.Title>
                </VisuallyHidden>
                <SidebarContent
                  collapsed={false}
                  active={active}
                  onNavigate={(id) => {
                    setActive(id);
                    setDrawerOpen(false);
                  }}
                />
              </Drawer.Popup>
            </Drawer.Portal>
          </Drawer.Root>
          <IconButton
            aria-label="Toggle sidebar"
            aria-expanded={!collapsed}
            aria-controls={sidebarId}
            aria-keyshortcuts="Meta+B Control+B"
            onClick={() => setCollapsed((value) => !value)}
            sx={styles.desktopOnly}
          >
            <PanelLeft size={18} aria-hidden="true" />
          </IconButton>
          <Separator orientation="vertical" spacing="sm" sx={styles.topBarDivider} />
          <Breadcrumb>
            <Breadcrumb.List>
              <Breadcrumb.Item>
                <Breadcrumb.Link href="#">Northwind</Breadcrumb.Link>
              </Breadcrumb.Item>
              <Breadcrumb.Separator />
              <Breadcrumb.Item>
                <Breadcrumb.Page>{current?.label}</Breadcrumb.Page>
              </Breadcrumb.Item>
            </Breadcrumb.List>
          </Breadcrumb>
        </header>

        <main {...stylex.props(styles.main)}>
          <h1 {...stylex.props(styles.pageTitle)}>{current?.label}</h1>
          <div {...stylex.props(styles.placeholder)} />
        </main>
      </div>
    </div>
  );
}

function SidebarContent({
  collapsed,
  active,
  onNavigate,
}: {
  collapsed: boolean;
  active: string;
  onNavigate: (id: string) => void;
}) {
  const labelId = useId();

  return (
    <div {...stylex.props(styles.sidebarInner)}>
      <div {...stylex.props(styles.brand, collapsed && styles.brandCollapsed)}>
        <span {...stylex.props(styles.logoMark)}>
          <Wind size={16} aria-hidden="true" />
        </span>
        {collapsed ? <VisuallyHidden>Northwind</VisuallyHidden> : 'Northwind'}
      </div>

      <nav aria-label="Main" {...stylex.props(styles.nav)}>
        {groups.map((group, index) => (
          <div key={group.label} {...stylex.props(styles.group)}>
            {collapsed ? (
              index > 0 && <Separator spacing="none" sx={styles.railDivider} />
            ) : (
              <h2 id={`${labelId}-${index}`} {...stylex.props(styles.groupLabel)}>
                {group.label}
              </h2>
            )}
            <ul
              aria-labelledby={collapsed ? undefined : `${labelId}-${index}`}
              aria-label={collapsed ? group.label : undefined}
              {...stylex.props(styles.list)}
            >
              {group.items.map((item) => (
                <li key={item.id}>
                  <NavLink
                    item={item}
                    collapsed={collapsed}
                    active={item.id === active}
                    onNavigate={() => onNavigate(item.id)}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div {...stylex.props(styles.footer)}>
        <UserMenu collapsed={collapsed} />
      </div>
    </div>
  );
}

function NavLink({
  item,
  collapsed,
  active,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  active: boolean;
  onNavigate: () => void;
}) {
  const Icon = item.icon;

  return (
    <Tooltip.Root disabled={!collapsed}>
      <Tooltip.Trigger
        render={
          <Button
            variant={active ? 'soft' : 'ghost'}
            sx={[styles.navItem, collapsed && styles.navItemCollapsed]}
            render={
              <a
                href={`#${item.id}`}
                aria-current={active ? 'page' : undefined}
                onClick={onNavigate}
              />
            }
          />
        }
      >
        <Icon size={18} aria-hidden="true" {...stylex.props(styles.icon)} />
        {collapsed ? <VisuallyHidden>{item.label}</VisuallyHidden> : item.label}
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side="right" sideOffset={8}>
          <Tooltip.Popup>{item.label}</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

function UserMenu({ collapsed }: { collapsed: boolean }) {
  const details = (
    <span {...stylex.props(styles.userText)}>
      <span {...stylex.props(styles.userName)}>{user.name}</span>
      <span {...stylex.props(styles.userEmail)}>{user.email}</span>
    </span>
  );

  return (
    <Menu.Root>
      <Menu.Trigger
        render={
          <Button variant="ghost" sx={[styles.userCard, collapsed && styles.userCardCollapsed]} />
        }
      >
        <Avatar size="sm" fallback={user.initials} />
        {collapsed ? <VisuallyHidden>{details}</VisuallyHidden> : details}
        {!collapsed && (
          <ChevronsUpDown size={16} aria-hidden="true" {...stylex.props(styles.muted)} />
        )}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          side={collapsed ? 'right' : 'top'}
          align={collapsed ? 'end' : 'start'}
          sideOffset={8}
        >
          <Menu.Popup sx={styles.userMenu}>
            <Menu.Item>Profile</Menu.Item>
            <Menu.Item>Billing</Menu.Item>
            <Menu.Item>Settings</Menu.Item>
            <Menu.Separator />
            <Menu.Item>Log out</Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
