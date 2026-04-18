'use client';

import { useState } from 'react';
import { Avatar } from '@matix/components/avatar';
import { Badge } from '@matix/components/badge';
import { Input } from '@matix/components/input';
import { Separator } from '@matix/components/separator';
import { Menu } from '@matix/components/menu';
import { Collapsible } from '@matix/components/collapsible';
import { ScrollArea } from '@matix/components/scroll-area';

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

const HomeIcon = () => (
  <svg {...iconProps}><path d="M3 11l9-8 9 8M5 10v10a1 1 0 001 1h4a1 1 0 001-1v-4a1 1 0 011-1h0a1 1 0 011 1v4a1 1 0 001 1h4a1 1 0 001-1V10" /></svg>
);
const InboxIcon = () => (
  <svg {...iconProps}><path d="M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v6a2 2 0 01-2 2H4a2 2 0 01-2-2v-6L5.5 5z" /></svg>
);
const UsersIcon = () => (
  <svg {...iconProps}><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" /></svg>
);
const FolderIcon = () => (
  <svg {...iconProps}><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2v11z" /></svg>
);
const SettingsIcon = () => (
  <svg {...iconProps}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></svg>
);
const ChevronIcon = () => (
  <svg {...iconProps}><path d="M9 18l6-6-6-6" /></svg>
);
const SearchIcon = () => (
  <svg {...iconProps}><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
);
const PlusIcon = () => (
  <svg {...iconProps}><path d="M12 5v14M5 12h14" /></svg>
);

// ── Data ───────────────────────────────────────────────────────────

type NavItem = {
  id: string;
  label: string;
  icon?: React.ComponentType;
  badge?: string;
  children?: NavItem[];
};

const sections: { title: string; items: NavItem[] }[] = [
  {
    title: 'Workspace',
    items: [
      { id: 'home', label: 'Home', icon: HomeIcon },
      { id: 'inbox', label: 'Inbox', icon: InboxIcon, badge: '12' },
      { id: 'team', label: 'Team', icon: UsersIcon },
    ],
  },
  {
    title: 'Projects',
    items: [
      {
        id: 'matix',
        label: 'matix/ui',
        icon: FolderIcon,
        children: [
          { id: 'components', label: 'Components' },
          { id: 'tokens', label: 'Tokens' },
          { id: 'docs', label: 'Docs' },
        ],
      },
      {
        id: 'studio',
        label: 'Studio',
        icon: FolderIcon,
        children: [
          { id: 'editor', label: 'Editor' },
          { id: 'preview', label: 'Preview' },
        ],
      },
    ],
  },
];

// ── Block ──────────────────────────────────────────────────────────

export default function LeftNavBlock() {
  const [active, setActive] = useState<string>('home');

  return (
    <div className="example-frame">
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: 'calc(100vh - var(--header-height))' }}>
        <Sidebar active={active} onSelect={setActive} />
        <main style={{ padding: 32, background: 'var(--bg-subtle)' }}>
          <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>
            Main content
          </h1>
          <p style={{ color: 'var(--fg-muted)', marginTop: 8 }}>
            Active section: <strong>{active}</strong>
          </p>
        </main>
      </div>
    </div>
  );
}

function Sidebar({ active, onSelect }: { active: string; onSelect: (id: string) => void }) {
  return (
    <aside
      style={{
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg-base)',
        borderRight: '1px solid var(--border-subtle)',
        height: 'calc(100vh - var(--header-height))',
        position: 'sticky',
        top: 'var(--header-height)',
      }}
    >
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 16px 12px' }}>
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
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 13 }}>Matix Inc.</div>
          <div style={{ fontSize: 11, color: 'var(--fg-muted)' }}>Pro plan</div>
        </div>
      </div>

      {/* Search */}
      <div style={{ padding: '0 12px 12px' }}>
        <Input
          size="sm"
          placeholder="Search..."
          prefix={<SearchIcon />}
        />
      </div>

      <Separator />

      {/* Scrollable nav */}
      <div style={{ flex: 1, minHeight: 0 }}>
        <ScrollArea.Root style={{ height: '100%' }}>
        <ScrollArea.Viewport style={{ padding: 12 }}>
          {sections.map((section, i) => (
            <div key={section.title} style={{ marginTop: i === 0 ? 0 : 16 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: 'var(--fg-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  padding: '4px 8px 6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span>{section.title}</span>
                {section.title === 'Projects' && (
                  <button
                    type="button"
                    aria-label="New project"
                    style={{
                      all: 'unset',
                      cursor: 'pointer',
                      display: 'grid',
                      placeItems: 'center',
                      width: 18,
                      height: 18,
                      borderRadius: 4,
                      color: 'var(--fg-muted)',
                    }}
                  >
                    <PlusIcon />
                  </button>
                )}
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                {section.items.map((item) => (
                  <li key={item.id}>
                    {item.children ? (
                      <NestedItem item={item} active={active} onSelect={onSelect} />
                    ) : (
                      <NavButton item={item} active={active === item.id} onSelect={() => onSelect(item.id)} />
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar>
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
      </div>

      {/* User footer */}
      <Separator />
      <div style={{ padding: 12 }}>
        <Menu.Root>
          <Menu.Trigger
            render={
              <button
                type="button"
                style={{
                  all: 'unset',
                  cursor: 'pointer',
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: 8,
                  borderRadius: 8,
                }}
              />
            }
          >
            <Avatar fallback="MR" size="sm" />
            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
              <div style={{ fontWeight: 500, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                Mate Rauscher
              </div>
              <div style={{ fontSize: 11, color: 'var(--fg-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                mate@matix.dev
              </div>
            </div>
            <span style={{ color: 'var(--fg-muted)', transform: 'rotate(-90deg)' }}>
              <ChevronIcon />
            </span>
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
    </aside>
  );
}

function NavButton({
  item,
  active,
  onSelect,
  depth = 0,
}: {
  item: NavItem;
  active: boolean;
  onSelect: () => void;
  depth?: number;
}) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={active ? 'page' : undefined}
      style={{
        all: 'unset',
        cursor: 'pointer',
        width: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '6px 8px',
        paddingLeft: 8 + depth * 20,
        borderRadius: 6,
        fontSize: 13,
        color: active ? 'var(--fg-base)' : 'var(--fg-muted)',
        background: active ? 'var(--bg-subtle)' : 'transparent',
        fontWeight: active ? 500 : 400,
      }}
    >
      {Icon && (
        <span style={{ display: 'grid', placeItems: 'center', color: 'inherit', flexShrink: 0 }}>
          <Icon />
        </span>
      )}
      <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {item.label}
      </span>
      {item.badge && <Badge variant="soft">{item.badge}</Badge>}
    </button>
  );
}

function NestedItem({
  item,
  active,
  onSelect,
}: {
  item: NavItem;
  active: string;
  onSelect: (id: string) => void;
}) {
  const Icon = item.icon;
  return (
    <Collapsible.Root defaultOpen>
      <Collapsible.Trigger
        render={
          <button
            type="button"
            style={{
              all: 'unset',
              cursor: 'pointer',
              width: '100%',
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 8px',
              borderRadius: 6,
              fontSize: 13,
              color: 'var(--fg-muted)',
            }}
          />
        }
      >
        {Icon && (
          <span style={{ display: 'grid', placeItems: 'center', flexShrink: 0 }}>
            <Icon />
          </span>
        )}
        <span style={{ flex: 1, textAlign: 'left' }}>{item.label}</span>
        <span style={{ color: 'var(--fg-muted)', transition: 'transform 200ms' }} className="nested-chevron">
          <ChevronIcon />
        </span>
      </Collapsible.Trigger>
      <Collapsible.Panel>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 2, marginTop: 2 }}>
          {item.children?.map((child) => (
            <li key={child.id}>
              <NavButton
                item={child}
                active={active === child.id}
                onSelect={() => onSelect(child.id)}
                depth={1}
              />
            </li>
          ))}
        </ul>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
