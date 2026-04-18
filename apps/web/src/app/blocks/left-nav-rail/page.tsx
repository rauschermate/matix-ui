'use client';

import { useState } from 'react';
import { Avatar } from '@matix/components/avatar';
import { Tooltip } from '@matix/components/tooltip';
import { Separator } from '@matix/components/separator';

const iconProps = {
  width: 20,
  height: 20,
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
const FolderIcon = () => <svg {...iconProps}><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2v11z" /></svg>;
const BarChartIcon = () => <svg {...iconProps}><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>;
const SettingsIcon = () => <svg {...iconProps}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></svg>;

const items = [
  { id: 'home', label: 'Home', icon: HomeIcon },
  { id: 'inbox', label: 'Inbox', icon: InboxIcon },
  { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
  { id: 'projects', label: 'Projects', icon: FolderIcon },
  { id: 'analytics', label: 'Analytics', icon: BarChartIcon },
];

export default function LeftNavRailBlock() {
  const [active, setActive] = useState('home');

  return (
    <div className="example-frame">
      <div style={{ display: 'grid', gridTemplateColumns: '64px 1fr', minHeight: 'calc(100vh - var(--header-height))' }}>
        <Rail active={active} onSelect={setActive} />
        <main style={{ padding: 32, background: 'var(--bg-subtle)' }}>
          <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>
            Icon rail
          </h1>
          <p style={{ color: 'var(--fg-muted)', marginTop: 8 }}>
            Compact icon-only sidebar with tooltips on hover. Active: <strong>{active}</strong>
          </p>
        </main>
      </div>
    </div>
  );
}

function Rail({ active, onSelect }: { active: string; onSelect: (id: string) => void }) {
  return (
    <aside
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        padding: '12px 0',
        background: 'var(--bg-base)',
        borderRight: '1px solid var(--border-subtle)',
        height: 'calc(100vh - var(--header-height))',
        position: 'sticky',
        top: 'var(--header-height)',
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))',
          display: 'grid',
          placeItems: 'center',
          color: 'var(--accent-fg)',
          fontWeight: 700,
          marginBottom: 8,
        }}
      >
        M
      </div>

      <Separator />

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8, flex: 1 }}>
        {items.map((item) => (
          <RailButton
            key={item.id}
            item={item}
            active={active === item.id}
            onSelect={() => onSelect(item.id)}
          />
        ))}
      </nav>

      <RailButton
        item={{ id: 'settings', label: 'Settings', icon: SettingsIcon }}
        active={active === 'settings'}
        onSelect={() => onSelect('settings')}
      />
      <Avatar fallback="MR" size="sm" />
    </aside>
  );
}

function RailButton({
  item,
  active,
  onSelect,
}: {
  item: { id: string; label: string; icon: React.ComponentType };
  active: boolean;
  onSelect: () => void;
}) {
  const Icon = item.icon;
  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        render={
          <button
            type="button"
            onClick={onSelect}
            aria-label={item.label}
            aria-current={active ? 'page' : undefined}
            style={{
              all: 'unset',
              cursor: 'pointer',
              width: 40,
              height: 40,
              display: 'grid',
              placeItems: 'center',
              borderRadius: 10,
              color: active ? 'var(--fg-base)' : 'var(--fg-muted)',
              background: active ? 'var(--bg-subtle)' : 'transparent',
            }}
          />
        }
      >
        <Icon />
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side="right" sideOffset={8}>
          <Tooltip.Popup>{item.label}</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
