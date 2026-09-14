'use client';

import { useState, type ComponentType } from 'react';
import { Home, Inbox, Calendar, Folder, BarChart3, Settings, type LucideProps } from 'lucide-react';
import { Avatar } from '@matix/components/avatar';
import { Tooltip } from '@matix/components/tooltip';
import { Separator } from '@matix/components/separator';

type IconComponent = ComponentType<LucideProps>;

const items: { id: string; label: string; icon: IconComponent }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'projects', label: 'Projects', icon: Folder },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export function LeftNavRailBlock() {
  const [active, setActive] = useState('home');

  return (
    <div className="example-frame">
      <div style={{ display: 'grid', gridTemplateColumns: '64px 1fr', minHeight: '100vh' }}>
        <Rail active={active} onSelect={setActive} />
        <main style={{ padding: 32, background: 'var(--colors-bg-subtle, var(--bg-subtle))' }}>
          <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>Icon rail</h1>
          <p style={{ color: 'var(--colors-fg-muted, var(--fg-muted))', marginTop: 8 }}>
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
        background: 'var(--colors-bg-base, var(--bg-base))',
        borderRight: '1px solid var(--colors-border-subtle, var(--border-subtle))',
        height: '100vh',
        position: 'sticky',
        top: 0,
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background:
            'linear-gradient(135deg, var(--mtx-primary-700, var(--colors-primary, var(--primary))), var(--mtx-primary-400, var(--colors-primary-hover, var(--primary-hover))))',
          display: 'grid',
          placeItems: 'center',
          color: 'var(--colors-on-primary, var(--primary-fg))',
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
        item={{ id: 'settings', label: 'Settings', icon: Settings }}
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
  item: { id: string; label: string; icon: IconComponent };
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
              color: active
                ? 'var(--colors-fg-base, var(--fg-base))'
                : 'var(--colors-fg-muted, var(--fg-muted))',
              background: active ? 'var(--colors-bg-subtle, var(--bg-subtle))' : 'transparent',
            }}
          />
        }
      >
        <Icon size={20} aria-hidden="true" />
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side="right" sideOffset={8}>
          <Tooltip.Popup>{item.label}</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
