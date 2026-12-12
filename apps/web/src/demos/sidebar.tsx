'use client';

import { useState, type MouseEvent, type ReactNode } from 'react';
import {
  Box,
  CircleDot,
  CircleHelp,
  Copy,
  Inbox,
  Layers,
  RefreshCcw,
  Target,
  UserPlus,
} from 'lucide-react';
import { Button } from '@matixui/components/button';
import { Sidebar, type SidebarWidth } from '@matixui/components/sidebar';
import * as stylex from '@stylexjs/stylex';
import { demo } from './sidebar.styles';

function Mark({ children, team }: { children: ReactNode; team?: boolean }) {
  return <span {...stylex.props(team ? demo.team : demo.logo)}>{children}</span>;
}

function useActive(initial: string) {
  const [active, setActive] = useState(initial);
  const link = (id: string) => ({
    href: `#${id}`,
    'aria-current': active === id ? ('page' as const) : undefined,
    onClick: (event: MouseEvent) => {
      event.preventDefault();
      setActive(id);
    },
  });
  return link;
}

function Nav({ initial = 'issues' }: { initial?: string }) {
  const link = useActive(initial);
  return (
    <>
      <Sidebar.Header>
        <Sidebar.Item icon={<Mark>A</Mark>}>Acme</Sidebar.Item>
      </Sidebar.Header>
      <Sidebar.Content aria-label="Main">
        <Sidebar.Item icon={<Inbox size={16} />} count={4} {...link('inbox')}>
          Inbox
        </Sidebar.Item>
        <Sidebar.Item icon={<CircleDot size={16} />} {...link('my-issues')}>
          My issues
        </Sidebar.Item>
        <Sidebar.Section label="Workspace">
          <Sidebar.Item icon={<Box size={16} />} {...link('projects')}>
            Projects
          </Sidebar.Item>
          <Sidebar.Item icon={<Layers size={16} />} {...link('views')}>
            Views
          </Sidebar.Item>
          <Sidebar.Item icon={<Target size={16} />} {...link('initiatives')}>
            Initiatives
          </Sidebar.Item>
        </Sidebar.Section>
        <Sidebar.Section label="Your teams">
          <Sidebar.Item icon={<Mark team>E</Mark>} {...link('engineering')}>
            Engineering
          </Sidebar.Item>
          <Sidebar.Group aria-label="Engineering">
            <Sidebar.Item icon={<Copy size={16} />} count={12} {...link('issues')}>
              Issues
            </Sidebar.Item>
            <Sidebar.Item icon={<RefreshCcw size={16} />} {...link('cycles')}>
              Cycles
            </Sidebar.Item>
            <Sidebar.Item icon={<Box size={16} />} {...link('team-projects')}>
              Projects
            </Sidebar.Item>
          </Sidebar.Group>
          <Sidebar.Item icon={<Mark team>D</Mark>} {...link('design')}>
            Design
          </Sidebar.Item>
        </Sidebar.Section>
      </Sidebar.Content>
      <Sidebar.Footer>
        <Sidebar.Item icon={<UserPlus size={16} />}>Invite people</Sidebar.Item>
        <Sidebar.Item icon={<CircleHelp size={16} />}>Help</Sidebar.Item>
      </Sidebar.Footer>
    </>
  );
}

function Main({ children }: { children?: ReactNode }) {
  return (
    <div {...stylex.props(demo.main)}>
      <h3 {...stylex.props(demo.title)}>Issues</h3>
      {children ?? <p>Drag the edge of the sidebar, or focus it and press the arrow keys.</p>}
    </div>
  );
}

export function SidebarDefault() {
  return (
    <div {...stylex.props(demo.frame)}>
      <Sidebar.Root sx={demo.sidebar}>
        <Nav />
      </Sidebar.Root>
      <Main />
    </div>
  );
}

export function SidebarWidths() {
  return (
    <div {...stylex.props(demo.widths)}>
      {(['rail', 'compact', 'full'] as const).map((width) => (
        <div key={width} {...stylex.props(demo.widthFrame)}>
          <Sidebar.Root defaultWidth={width} resizable={false} sx={demo.sidebar}>
            <Nav initial="inbox" />
          </Sidebar.Root>
        </div>
      ))}
    </div>
  );
}

const NAMES: Record<SidebarWidth, string> = {
  rail: 'Icons only',
  compact: 'Icons and labels',
  full: 'Full',
};

export function SidebarControlled() {
  const [width, setWidth] = useState<SidebarWidth>('compact');
  return (
    <div {...stylex.props(demo.frame)}>
      <Sidebar.Root width={width} onWidthChange={setWidth} sx={demo.sidebar}>
        <Nav />
      </Sidebar.Root>
      <Main>
        <p>
          Width: <strong>{NAMES[width]}</strong>
        </p>
        <div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setWidth(width === 'rail' ? 'full' : 'rail')}
          >
            Toggle
          </Button>
        </div>
      </Main>
    </div>
  );
}
