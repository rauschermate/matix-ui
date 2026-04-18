'use client';

import { useState } from 'react';
import { Avatar } from '@matix/components/avatar';
import { Badge } from '@matix/components/badge';
import { Menu } from '@matix/components/menu';
import { Separator } from '@matix/components/separator';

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

const HomeIcon = () => <svg {...iconProps}><path d="M3 11l9-8 9 8M5 10v10a1 1 0 001 1h4a1 1 0 001-1v-4a1 1 0 011-1h0a1 1 0 011 1v4a1 1 0 001 1h4a1 1 0 001-1V10" /></svg>;
const InboxIcon = () => <svg {...iconProps}><path d="M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v6a2 2 0 01-2 2H4a2 2 0 01-2-2v-6L5.5 5z" /></svg>;
const CalendarIcon = () => <svg {...iconProps}><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>;
const UsersIcon = () => <svg {...iconProps}><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" /></svg>;
const ZapIcon = () => <svg {...iconProps}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>;
const ChevronIcon = () => <svg {...iconProps}><path d="M9 18l6-6-6-6" /></svg>;
const SwitchIcon = () => <svg {...iconProps}><path d="M8 7l-4 4 4 4M4 11h12M16 17l4-4-4-4M20 13H8" /></svg>;

const items = [
  { id: 'home', label: 'Home', icon: HomeIcon },
  { id: 'inbox', label: 'Inbox', icon: InboxIcon, badge: '4' },
  { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
  { id: 'team', label: 'Team', icon: UsersIcon },
  { id: 'integrations', label: 'Integrations', icon: ZapIcon, badge: 'New' },
];

const teams = [
  { id: 'matix', label: 'Matix Inc.', plan: 'Pro' },
  { id: 'studio', label: 'Studio Co.', plan: 'Free' },
  { id: 'personal', label: 'Personal', plan: 'Free' },
];

export default function LeftNavFloatingBlock() {
  const [active, setActive] = useState('home');
  const [team, setTeam] = useState(teams[0]);

  return (
    <div className="example-frame">
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: 'calc(100vh - var(--header-height))', padding: 16, gap: 16, background: 'var(--bg-subtle)' }}>
        <Floating active={active} onSelect={setActive} team={team} onTeamChange={setTeam} />
        <main style={{ padding: 24, background: 'var(--bg-base)', borderRadius: 12, border: '1px solid var(--border-subtle)' }}>
          <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>
            Floating sidebar
          </h1>
          <p style={{ color: 'var(--fg-muted)', marginTop: 8 }}>
            Elevated card-style sidebar with team switcher. Active: <strong>{active}</strong> · Team: <strong>{team.label}</strong>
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
        background: 'var(--bg-base)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 12,
        boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.04)',
        height: 'calc(100vh - var(--header-height) - 32px)',
        position: 'sticky',
        top: 'calc(var(--header-height) + 16px)',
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
                borderBottom: '1px solid var(--border-subtle)',
              }}
            />
          }
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--accent-fg)',
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            {team.label.charAt(0)}
          </div>
          <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
            <div style={{ fontWeight: 600, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {team.label}
            </div>
            <div style={{ fontSize: 11, color: 'var(--fg-muted)' }}>{team.plan} plan</div>
          </div>
          <span style={{ color: 'var(--fg-muted)' }}>
            <SwitchIcon />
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
      <nav style={{ flex: 1, padding: 8, display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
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
                color: isActive ? 'var(--fg-base)' : 'var(--fg-muted)',
                background: isActive ? 'var(--bg-subtle)' : 'transparent',
                fontWeight: isActive ? 500 : 400,
              }}
            >
              <span style={{ display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Icon />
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, borderRadius: 8 }}>
          <Avatar fallback="MR" size="sm" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 500, fontSize: 13 }}>Mate Rauscher</div>
            <div style={{ fontSize: 11, color: 'var(--fg-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              mate@matix.dev
            </div>
          </div>
          <span style={{ color: 'var(--fg-muted)' }}>
            <ChevronIcon />
          </span>
        </div>
      </div>
    </aside>
  );
}
