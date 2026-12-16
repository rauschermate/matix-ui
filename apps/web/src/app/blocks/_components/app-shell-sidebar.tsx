'use client';

import { useEffect, useId, useState, type ComponentType } from 'react';
import * as stylex from '@stylexjs/stylex';
import {
  BarChart3,
  ChevronsUpDown,
  Download,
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
import { AreaChart } from '@matixui/charts/area-chart';
import { BarChart } from '@matixui/charts/bar-chart';
import { Sparkline } from '@matixui/charts/sparkline';
import { Avatar } from '@matixui/components/avatar';
import { Badge } from '@matixui/components/badge';
import { Breadcrumb } from '@matixui/components/breadcrumb';
import { Button } from '@matixui/components/button';
import { Card } from '@matixui/components/card';
import { Drawer } from '@matixui/components/drawer';
import { IconButton } from '@matixui/components/icon-button';
import { Menu } from '@matixui/components/menu';
import { Separator } from '@matixui/components/separator';
import { Sidebar, type SidebarWidth } from '@matixui/components/sidebar';
import { Table } from '@matixui/components/table';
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

const trend = (values: number[]) => values.map((y, x) => ({ x, y }));

const stats = [
  {
    label: 'Revenue',
    value: '$48,290',
    change: '+12.4%',
    good: true,
    trend: trend([31, 34, 33, 38, 41, 40, 45, 48]),
  },
  {
    label: 'Orders',
    value: '1,284',
    change: '+8.1%',
    good: true,
    trend: trend([96, 104, 99, 112, 118, 115, 124, 128]),
  },
  {
    label: 'New customers',
    value: '312',
    change: '+3.6%',
    good: true,
    trend: trend([28, 26, 30, 29, 33, 31, 34, 36]),
  },
  {
    label: 'Refund rate',
    value: '1.8%',
    change: '+0.4%',
    good: false,
    trend: trend([12, 13, 12, 14, 15, 15, 17, 18]),
  },
];

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const byMonth = (values: number[]) => values.map((y, index) => ({ x: months[index], y }));

const revenueSeries = [
  {
    id: 'this-year',
    label: 'This year',
    data: byMonth([28, 31, 30, 35, 39, 37, 42, 45, 43, 47, 52, 48]),
  },
  {
    id: 'last-year',
    label: 'Last year',
    data: byMonth([22, 24, 27, 26, 30, 33, 31, 35, 38, 36, 40, 41]),
  },
];

const channels = ['Direct', 'Search', 'Social', 'Referral', 'Email'];
const ordersByChannel = [{ id: 'orders', label: 'Orders', data: [412, 356, 248, 164, 104] }];

const statusVariant = {
  Paid: 'success',
  Pending: 'warning',
  Refunded: 'destructive',
} as const;

const orders: {
  id: string;
  customer: string;
  status: keyof typeof statusVariant;
  date: string;
  total: string;
}[] = [
  { id: '#4832', customer: 'Aiko Tanaka', status: 'Paid', date: 'Dec 4', total: '$248.00' },
  { id: '#4831', customer: 'Lucas Moreau', status: 'Pending', date: 'Dec 4', total: '$96.50' },
  { id: '#4830', customer: 'Priya Nair', status: 'Paid', date: 'Dec 3', total: '$1,120.00' },
  { id: '#4829', customer: 'Jonas Weber', status: 'Refunded', date: 'Dec 3', total: '$64.00' },
  { id: '#4828', customer: 'Sofia Rossi', status: 'Paid', date: 'Dec 2', total: '$412.75' },
  { id: '#4827', customer: 'Noah Kim', status: 'Paid', date: 'Dec 2', total: '$189.20' },
];

const thousands = { value: (value: number) => `$${value}k` };

export function AppShellSidebarBlock() {
  // In a real app, derive the active item from the router, e.g. usePathname().
  const [active, setActive] = useState('dashboard');
  const [width, setWidth] = useState<SidebarWidth>('full');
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
      setWidth((value) => (value === 'rail' ? 'full' : 'rail'));
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div {...stylex.props(styles.shell)}>
      <Sidebar.Root id={sidebarId} width={width} onWidthChange={setWidth} sx={styles.sidebar}>
        <SidebarNav rail={width === 'rail'} active={active} onNavigate={setActive} />
      </Sidebar.Root>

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
                <Sidebar.Root resizable={false} sx={styles.drawerSidebar}>
                  <SidebarNav
                    rail={false}
                    active={active}
                    onNavigate={(id) => {
                      setActive(id);
                      setDrawerOpen(false);
                    }}
                  />
                </Sidebar.Root>
              </Drawer.Popup>
            </Drawer.Portal>
          </Drawer.Root>
          <IconButton
            aria-label="Toggle sidebar"
            aria-expanded={width !== 'rail'}
            aria-controls={sidebarId}
            aria-keyshortcuts="Meta+B Control+B"
            onClick={() => setWidth((value) => (value === 'rail' ? 'full' : 'rail'))}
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
          <div {...stylex.props(styles.pageHeader)}>
            <div>
              <h1 {...stylex.props(styles.pageTitle)}>{current?.label}</h1>
              <p {...stylex.props(styles.pageSubtitle)}>The last 30 days of your store.</p>
            </div>
            <Button variant="outline" size="sm">
              <Download size={14} aria-hidden="true" />
              Export
            </Button>
          </div>
          <DashboardContent />
        </main>
      </div>
    </div>
  );
}

function DashboardContent() {
  return (
    <>
      <div {...stylex.props(styles.statGrid)}>
        {stats.map((stat) => (
          <Card key={stat.label}>
            <Card.Body sx={styles.stat}>
              <span {...stylex.props(styles.statLabel)}>{stat.label}</span>
              <span {...stylex.props(styles.statRow)}>
                <span {...stylex.props(styles.statValue)}>{stat.value}</span>
                <Badge variant={stat.good ? 'success' : 'destructive'} size="sm">
                  {stat.change}
                </Badge>
              </span>
              <Sparkline variant="area" data={stat.trend} width={160} height={36} />
            </Card.Body>
          </Card>
        ))}
      </div>

      <div {...stylex.props(styles.chartGrid)}>
        <Card>
          <Card.Header divider={false}>
            <Card.Title as="h2">Revenue</Card.Title>
            <Card.Description>This year and last year, per month.</Card.Description>
          </Card.Header>
          <Card.Body sx={styles.chartBody}>
            <AreaChart
              series={revenueSeries}
              height={260}
              formatters={thousands}
              label="Revenue per month, this year and last year"
            />
          </Card.Body>
        </Card>
        <Card>
          <Card.Header divider={false}>
            <Card.Title as="h2">Orders by channel</Card.Title>
            <Card.Description>Where the orders come from.</Card.Description>
          </Card.Header>
          <Card.Body sx={styles.chartBody}>
            <BarChart
              orientation="horizontal"
              categories={channels}
              series={ordersByChannel}
              height={260}
              showGrid={false}
              showValueLabels
              label="Orders by channel"
            />
          </Card.Body>
        </Card>
      </div>

      <section aria-labelledby="recent-orders" {...stylex.props(styles.tableSection)}>
        <div {...stylex.props(styles.pageHeader)}>
          <h2 id="recent-orders" {...stylex.props(styles.sectionTitle)}>
            Recent orders
          </h2>
          <Button variant="ghost" size="sm">
            View all
          </Button>
        </div>
        <Table>
          <Table.Head>
            <Table.Row hoverable={false}>
              <Table.Header>Order</Table.Header>
              <Table.Header>Customer</Table.Header>
              <Table.Header>Status</Table.Header>
              <Table.Header>Date</Table.Header>
              <Table.Header sx={styles.numeric}>Total</Table.Header>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {orders.map((order) => (
              <Table.Row key={order.id}>
                <Table.Cell sx={styles.orderId}>{order.id}</Table.Cell>
                <Table.Cell>{order.customer}</Table.Cell>
                <Table.Cell>
                  <Badge variant={statusVariant[order.status]} size="sm">
                    {order.status}
                  </Badge>
                </Table.Cell>
                <Table.Cell>{order.date}</Table.Cell>
                <Table.Cell sx={styles.numeric}>{order.total}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </section>
    </>
  );
}

function SidebarNav({
  rail,
  active,
  onNavigate,
}: {
  rail: boolean;
  active: string;
  onNavigate: (id: string) => void;
}) {
  return (
    <>
      <Sidebar.Header sx={styles.brand}>
        <Sidebar.Item
          href="#dashboard"
          icon={
            <span {...stylex.props(styles.logoMark)}>
              <Wind size={14} aria-hidden="true" />
            </span>
          }
          sx={styles.brandItem}
        >
          Northwind
        </Sidebar.Item>
      </Sidebar.Header>

      <Sidebar.Content aria-label="Main">
        {groups.map((group) => (
          <Sidebar.Section key={group.label} label={group.label}>
            {group.items.map((item) => (
              <NavLink
                key={item.id}
                item={item}
                rail={rail}
                active={item.id === active}
                onNavigate={() => onNavigate(item.id)}
              />
            ))}
          </Sidebar.Section>
        ))}
      </Sidebar.Content>

      <Sidebar.Footer sx={styles.footer}>
        <UserMenu rail={rail} />
      </Sidebar.Footer>
    </>
  );
}

function NavLink({
  item,
  rail,
  active,
  onNavigate,
}: {
  item: NavItem;
  rail: boolean;
  active: boolean;
  onNavigate: () => void;
}) {
  const Icon = item.icon;

  return (
    <Tooltip.Root disabled={!rail}>
      <Tooltip.Trigger
        render={
          <Sidebar.Item
            href={`#${item.id}`}
            icon={<Icon size={16} />}
            aria-current={active ? 'page' : undefined}
            onClick={onNavigate}
          />
        }
      >
        {item.label}
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side="right" sideOffset={8}>
          <Tooltip.Popup>{item.label}</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

function UserMenu({ rail }: { rail: boolean }) {
  return (
    <Menu.Root>
      <Menu.Trigger
        render={
          <Sidebar.Item
            icon={<Avatar size="sm" fallback={user.initials} sx={styles.avatar} />}
            count={<ChevronsUpDown size={16} aria-hidden="true" />}
            sx={styles.userCard}
          />
        }
      >
        <span {...stylex.props(styles.userText)}>
          <span {...stylex.props(styles.userName)}>{user.name}</span>
          <span {...stylex.props(styles.userEmail)}>{user.email}</span>
        </span>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          side={rail ? 'right' : 'top'}
          align={rail ? 'end' : 'start'}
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
