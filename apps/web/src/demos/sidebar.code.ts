export const SidebarDefaultCode = `import { Sidebar } from '@matixui/components/sidebar';
import { Box, CircleDot, Copy, Inbox, Layers, RefreshCcw } from 'lucide-react';

<Sidebar.Root>
  <Sidebar.Header>
    <Sidebar.Item icon={<Logo />}>Acme</Sidebar.Item>
  </Sidebar.Header>
  <Sidebar.Content aria-label="Main">
    <Sidebar.Item href="/inbox" icon={<Inbox size={16} />} count={4}>
      Inbox
    </Sidebar.Item>
    <Sidebar.Item href="/my-issues" icon={<CircleDot size={16} />}>
      My issues
    </Sidebar.Item>
    <Sidebar.Section label="Workspace">
      <Sidebar.Item href="/projects" icon={<Box size={16} />}>
        Projects
      </Sidebar.Item>
      <Sidebar.Item href="/views" icon={<Layers size={16} />}>
        Views
      </Sidebar.Item>
    </Sidebar.Section>
    <Sidebar.Section label="Your teams">
      <Sidebar.Item href="/engineering" icon={<TeamIcon />}>
        Engineering
      </Sidebar.Item>
      <Sidebar.Group aria-label="Engineering">
        <Sidebar.Item href="/engineering/issues" icon={<Copy size={16} />} aria-current="page">
          Issues
        </Sidebar.Item>
        <Sidebar.Item href="/engineering/cycles" icon={<RefreshCcw size={16} />}>
          Cycles
        </Sidebar.Item>
      </Sidebar.Group>
    </Sidebar.Section>
  </Sidebar.Content>
  <Sidebar.Footer>
    <Sidebar.Item icon={<CircleHelp size={16} />}>Help</Sidebar.Item>
  </Sidebar.Footer>
</Sidebar.Root>`;

export const SidebarWidthsCode = `<Sidebar.Root defaultWidth="rail">…</Sidebar.Root>
<Sidebar.Root defaultWidth="compact">…</Sidebar.Root>
<Sidebar.Root defaultWidth="full">…</Sidebar.Root>`;

export const SidebarControlledCode = `const [width, setWidth] = useState<SidebarWidth>('compact');

<Sidebar.Root width={width} onWidthChange={setWidth}>
  …
</Sidebar.Root>
<Button onClick={() => setWidth(width === 'rail' ? 'full' : 'rail')}>Toggle</Button>`;
