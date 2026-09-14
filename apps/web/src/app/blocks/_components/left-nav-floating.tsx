'use client';

import { useState, type ComponentType } from 'react';
import {
  Home,
  Inbox,
  Calendar,
  Users,
  Zap,
  ChevronRight,
  ArrowLeftRight,
  type LucideProps,
} from 'lucide-react';
import { Avatar } from '@matix/components/avatar';
import { Badge } from '@matix/components/badge';
import { Menu } from '@matix/components/menu';
import { Separator } from '@matix/components/separator';

type IconComponent = ComponentType<LucideProps>;

const items: { id: string; label: string; icon: IconComponent; badge?: string }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'inbox', label: 'Inbox', icon: Inbox, badge: '4' },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'integrations', label: 'Integrations', icon: Zap, badge: 'New' },
];

const teams = [
  { id: 'matix', label: 'Matix Inc.', plan: 'Pro' },
  { id: 'studio', label: 'Studio Co.', plan: 'Free' },
  { id: 'personal', label: 'Personal', plan: 'Free' },
];

export function LeftNavFloatingBlock() {
  const [active, setActive] = useState('home');
  const [team, setTeam] = useState(teams[0]);

  return (
    <div className="example-frame">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '260px 1fr',
          minHeight: '100vh',
          padding: 16,
          gap: 16,
          background: 'var(--colors-bg-subtle, var(--bg-subtle))',
        }}
      >
        <Floating active={active} onSelect={setActive} team={team} onTeamChange={setTeam} />
        <main
          style={{
            padding: 24,
            background: 'var(--colors-bg-base, var(--bg-base))',
            borderRadius: 12,
            border: '1px solid var(--colors-border-subtle, var(--border-subtle))',
          }}
        >
          <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>
            Floating sidebar
          </h1>
          <p style={{ color: 'var(--colors-fg-muted, var(--fg-muted))', marginTop: 8 }}>
            Elevated card-style sidebar with team switcher. Active: <strong>{active}</strong> ·
            Team: <strong>{team.label}</strong>
          </p>
        </main>
      </div>
    </div>
  );
}

function Floating({
  active,
  onSelect,
  team,
  onTeamChange,
}: {
  active: string;
  onSelect: (id: string) => void;
  team: (typeof teams)[number];
  onTeamChange: (t: (typeof teams)[number]) => void;
}) {
  return (
    <aside
      style={{
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--colors-bg-base, var(--bg-base))',
        border: '1px solid var(--colors-border-subtle, var(--border-subtle))',
        borderRadius: 12,
        boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.04)',
        height: 'calc(100vh - 32px)',
        position: 'sticky',
        top: 16,
        overflow: 'hidden',
      }}
    >
      {/* Team switcher */}
      <Menu.Root>
        <Menu.Trigger
          render={
            <button
              type="button"
              style={{
                all: 'unset',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: 12,
                borderBottom: '1px solid var(--colors-border-subtle, var(--border-subtle))',
              }}
            />
          }
        >
          <div
            style={{
              width: 32,
              height: 32,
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
            {team.label.charAt(0)}
          </div>
          <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
            <div
              style={{
                fontWeight: 600,
                fontSize: 13,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {team.label}
            </div>
            <div style={{ fontSize: 11, color: 'var(--colors-fg-muted, var(--fg-muted))' }}>
              {team.plan} plan
            </div>
          </div>
          <span
            style={{ color: 'var(--colors-fg-muted, var(--fg-muted))', display: 'inline-flex' }}
          >
            <ArrowLeftRight size={16} aria-hidden="true" />
          </span>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner align="start" sideOffset={6}>
            <Menu.Popup>
              {teams.map((t) => (
                <Menu.Item key={t.id} onClick={() => onTeamChange(t)}>
                  {t.label}
                </Menu.Item>
              ))}
              <Menu.Separator />
              <Menu.Item>New team…</Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>

      {/* Nav */}
      <nav
        style={{
          flex: 1,
          padding: 8,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          overflowY: 'auto',
        }}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              style={{
                all: 'unset',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 10px',
                borderRadius: 8,
                fontSize: 13,
                color: isActive
                  ? 'var(--colors-fg-base, var(--fg-base))'
                  : 'var(--colors-fg-muted, var(--fg-muted))',
                background: isActive ? 'var(--colors-bg-subtle, var(--bg-subtle))' : 'transparent',
                fontWeight: isActive ? 500 : 400,
              }}
            >
              <span style={{ display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Icon size={16} aria-hidden="true" />
              </span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge && <Badge variant="soft">{item.badge}</Badge>}
            </button>
          );
        })}
      </nav>

      <Separator />

      {/* User */}
      <div style={{ padding: 8 }}>
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, borderRadius: 8 }}
        >
          <Avatar fallback="MR" size="sm" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 500, fontSize: 13 }}>Mate Rauscher</div>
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
            <ChevronRight size={16} aria-hidden="true" />
          </span>
        </div>
      </div>
    </aside>
  );
}
