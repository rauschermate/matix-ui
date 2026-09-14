'use client';

import { useState, type ComponentType } from 'react';
import {
  Home,
  Inbox,
  Users,
  Folder,
  ChevronRight,
  ChevronsUpDown,
  Search,
  Plus,
  type LucideProps,
} from 'lucide-react';
import { Avatar } from '@matix/components/avatar';
import { Badge } from '@matix/components/badge';
import { Input } from '@matix/components/input';
import { Separator } from '@matix/components/separator';
import { Menu } from '@matix/components/menu';
import { Collapsible } from '@matix/components/collapsible';
import { ScrollArea } from '@matix/components/scroll-area';

// ── Data ───────────────────────────────────────────────────────────

type IconComponent = ComponentType<LucideProps>;

type NavItem = {
  id: string;
  label: string;
  icon?: IconComponent;
  badge?: string;
  children?: NavItem[];
};

const sections: { title: string; items: NavItem[] }[] = [
  {
    title: 'Workspace',
    items: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'inbox', label: 'Inbox', icon: Inbox, badge: '12' },
      { id: 'team', label: 'Team', icon: Users },
    ],
  },
  {
    title: 'Projects',
    items: [
      {
        id: 'matix',
        label: 'matix/ui',
        icon: Folder,
        children: [
          { id: 'components', label: 'Components' },
          { id: 'tokens', label: 'Tokens' },
          { id: 'docs', label: 'Docs' },
        ],
      },
      {
        id: 'studio',
        label: 'Studio',
        icon: Folder,
        children: [
          { id: 'editor', label: 'Editor' },
          { id: 'preview', label: 'Preview' },
        ],
      },
    ],
  },
];

// ── Block ──────────────────────────────────────────────────────────

export function LeftNavBasicBlock() {
  const [active, setActive] = useState<string>('home');

  return (
    <div className="example-frame">
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: '100vh' }}>
        <Sidebar active={active} onSelect={setActive} />
        <main style={{ padding: 32, background: 'var(--colors-bg-subtle, var(--bg-subtle))' }}>
          <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>Main content</h1>
          <p style={{ color: 'var(--colors-fg-muted, var(--fg-muted))', marginTop: 8 }}>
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
        background: 'var(--colors-bg-base, var(--bg-base))',
        borderRight: '1px solid var(--colors-border-subtle, var(--border-subtle))',
        height: '100vh',
        position: 'sticky',
        top: 0,
      }}
    >
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 16px 12px' }}>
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
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 13 }}>Matix Inc.</div>
          <div style={{ fontSize: 11, color: 'var(--colors-fg-muted, var(--fg-muted))' }}>
            Pro plan
          </div>
        </div>
      </div>

      {/* Search */}
      <div style={{ padding: '0 12px 12px' }}>
        <Input size="sm" placeholder="Search..." prefix={<Search size={16} aria-hidden="true" />} />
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
                    color: 'var(--colors-fg-muted, var(--fg-muted))',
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
                        color: 'var(--colors-fg-muted, var(--fg-muted))',
                      }}
                    >
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                  }}
                >
                  {section.items.map((item) => (
                    <li key={item.id}>
                      {item.children ? (
                        <NestedItem item={item} active={active} onSelect={onSelect} />
                      ) : (
                        <NavButton
                          item={item}
                          active={active === item.id}
                          onSelect={() => onSelect(item.id)}
                        />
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
              <div
                style={{
                  fontWeight: 500,
                  fontSize: 13,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                Mate Rauscher
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--colors-fg-muted, var(--fg-muted))',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                mate@matix.dev
              </div>
            </div>
            <span
              style={{ color: 'var(--colors-fg-muted, var(--fg-muted))', display: 'inline-flex' }}
            >
              <ChevronsUpDown size={16} aria-hidden="true" />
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
        color: active
          ? 'var(--colors-fg-base, var(--fg-base))'
          : 'var(--colors-fg-muted, var(--fg-muted))',
        background: active ? 'var(--colors-bg-subtle, var(--bg-subtle))' : 'transparent',
        fontWeight: active ? 500 : 400,
      }}
    >
      {Icon && (
        <span style={{ display: 'grid', placeItems: 'center', color: 'inherit', flexShrink: 0 }}>
          <Icon size={16} aria-hidden="true" />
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
              color: 'var(--colors-fg-muted, var(--fg-muted))',
            }}
          />
        }
      >
        {Icon && (
          <span style={{ display: 'grid', placeItems: 'center', flexShrink: 0 }}>
            <Icon size={16} aria-hidden="true" />
          </span>
        )}
        <span style={{ flex: 1, textAlign: 'left' }}>{item.label}</span>
        <span
          style={{
            color: 'var(--colors-fg-muted, var(--fg-muted))',
            transition: 'transform 200ms',
            display: 'inline-flex',
          }}
          className="nested-chevron"
        >
          <ChevronRight size={16} aria-hidden="true" />
        </span>
      </Collapsible.Trigger>
      <Collapsible.Panel>
        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            marginTop: 2,
          }}
        >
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
