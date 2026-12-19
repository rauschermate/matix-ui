'use client';

import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type SortingState,
} from '@tanstack/react-table';
import { KeyRound, RotateCcw } from 'lucide-react';
import { AreaChart } from '@matixui/charts/area-chart';
import { Avatar } from '@matixui/components/avatar';
import { Badge } from '@matixui/components/badge';
import { Button } from '@matixui/components/button';
import { Calendar } from '@matixui/components/calendar';
import { Card } from '@matixui/components/card';
import { DataTable } from '@matixui/components/data-table';
import { Field } from '@matixui/components/field';
import { Input } from '@matixui/components/input';
import { Message } from '@matixui/components/message';
import { PromptInput } from '@matixui/components/prompt-input';
import { Reasoning } from '@matixui/components/reasoning';
import { Task } from '@matixui/components/task';
import { Terminal } from '@matixui/components/terminal';
import { Tool } from '@matixui/components/tool';
import { RadioGroup } from '@matixui/components/radio-group';
import { Select } from '@matixui/components/select';
import { Separator } from '@matixui/components/separator';
import { Switch } from '@matixui/components/switch';
import { styles } from './home-showcase.styles';

const ROLES = [
  { value: 'owner', label: 'Owner' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
];

const revenue = [
  { id: 'revenue', label: 'Revenue', data: [31, 34, 33, 38, 36, 41, 44, 42, 47, 51, 49, 56] },
].map((series) => ({ ...series, data: series.data.map((y, x) => ({ x, y: y * 1000 })) }));

const revenueFormatters = {
  value: (value: number) => `$${(value / 1000).toFixed(0)}k`,
};

function GitHubMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function CreateAccount() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>Create an account</Card.Title>
        <Card.Description>Enter your email below to create your account.</Card.Description>
      </Card.Header>
      <Card.Body sx={styles.stack}>
        <div {...stylex.props(styles.pair)}>
          <Button variant="outline">
            <GitHubMark />
            GitHub
          </Button>
          <Button variant="outline">
            <KeyRound size={16} aria-hidden="true" />
            Passkey
          </Button>
        </div>
        <div {...stylex.props(styles.divider)}>
          <Separator sx={styles.dividerLine} />
          or continue with
          <Separator sx={styles.dividerLine} />
        </div>
        <Field label="Email">
          <Input type="email" placeholder="you@example.com" autoComplete="off" />
        </Field>
        <Field label="Password">
          <Input type="password" autoComplete="off" />
        </Field>
      </Card.Body>
      <Card.Footer>
        <Button sx={styles.fullWidth}>Create account</Button>
      </Card.Footer>
    </Card>
  );
}

const NOTIFICATIONS = [
  { id: 'mentions', title: 'Mentions', meta: 'When someone mentions you.', on: true },
  { id: 'reviews', title: 'Review requests', meta: 'When a pull request needs you.', on: true },
  { id: 'digest', title: 'Weekly digest', meta: 'A summary every Monday.', on: false },
];

function Notifications() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>Notifications</Card.Title>
        <Card.Description>Choose what we email you about.</Card.Description>
      </Card.Header>
      <Card.Body sx={styles.stack}>
        {NOTIFICATIONS.map((item) => (
          <div key={item.id} {...stylex.props(styles.row)}>
            <div {...stylex.props(styles.rowText)}>
              <span {...stylex.props(styles.rowTitle)}>{item.title}</span>
              <span {...stylex.props(styles.rowMeta)}>{item.meta}</span>
            </div>
            <Switch defaultChecked={item.on} aria-label={item.title} />
          </div>
        ))}
      </Card.Body>
    </Card>
  );
}

function Revenue() {
  return (
    <Card>
      <Card.Header>
        <div {...stylex.props(styles.statHeader)}>
          <div>
            <Card.Description>Total revenue</Card.Description>
            <div {...stylex.props(styles.statValue)}>$45,231.89</div>
          </div>
          <Badge variant="success">+20.1%</Badge>
        </div>
      </Card.Header>
      <Card.Body>
        <div {...stylex.props(styles.chart)}>
          <AreaChart
            series={revenue}
            height={120}
            fill="gradient"
            curve="curved"
            showXAxis={false}
            showYAxis={false}
            showGrid={false}
            formatters={revenueFormatters}
            label="Revenue over the last 12 weeks"
          />
        </div>
      </Card.Body>
    </Card>
  );
}

const MEMBERS = [
  {
    name: 'Mate Rauscher',
    email: 'mate@matix.dev',
    role: 'owner',
    initials: 'MR',
    src: 'https://pbs.twimg.com/profile_images/1694183046755573760/UuZAiZXE_400x400.jpg',
  },
  { name: 'Sofia Davis', email: 'sofia@matix.dev', role: 'editor', initials: 'SD' },
  { name: 'Jackson Lee', email: 'jackson@matix.dev', role: 'viewer', initials: 'JL' },
];

function Team() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>Team members</Card.Title>
        <Card.Description>Invite your team to work on this project.</Card.Description>
      </Card.Header>
      <Card.Body sx={styles.stack}>
        {MEMBERS.map((member) => (
          <div key={member.email} {...stylex.props(styles.row)}>
            <Avatar src={member.src} alt={member.name} fallback={member.initials} />
            <div {...stylex.props(styles.rowText)}>
              <span {...stylex.props(styles.rowTitle)}>{member.name}</span>
              <span {...stylex.props(styles.rowMeta)}>{member.email}</span>
            </div>
            <Select
              options={ROLES}
              defaultValue={member.role}
              aria-label={`Role for ${member.name}`}
              sx={styles.roleSelect}
            />
          </div>
        ))}
      </Card.Body>
    </Card>
  );
}

const PLANS = [
  { value: 'hobby', label: 'Hobby · Free for personal projects' },
  { value: 'pro', label: 'Pro · $20 per seat, per month' },
  { value: 'team', label: 'Team · $40 per seat, with SSO' },
];

function Plan() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>Choose a plan</Card.Title>
        <Card.Description>You can change it at any time.</Card.Description>
      </Card.Header>
      <Card.Body>
        <RadioGroup options={PLANS} defaultValue="pro" aria-label="Plan" />
      </Card.Body>
      <Card.Footer sx={styles.footerEnd}>
        <Button variant="ghost">Cancel</Button>
        <Button>Continue</Button>
      </Card.Footer>
    </Card>
  );
}

function Schedule() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>Schedule a call</Card.Title>
        <Card.Description>Pick a day for your onboarding session.</Card.Description>
      </Card.Header>
      <Card.Body sx={styles.calendarBody}>
        <Calendar
          defaultValue={new Date(2026, 10, 18)}
          aria-label="Call date"
          sx={styles.calendar}
        />
      </Card.Body>
    </Card>
  );
}

interface Payment {
  id: string;
  customer: string;
  status: 'Paid' | 'Pending' | 'Failed';
  amount: number;
}

const PAYMENTS: Payment[] = [
  { id: 'p1', customer: 'Ava Lee', status: 'Paid', amount: 1999 },
  { id: 'p2', customer: 'Noah Kim', status: 'Pending', amount: 39 },
  { id: 'p3', customer: 'Mia Chen', status: 'Paid', amount: 299 },
  { id: 'p4', customer: 'Leo Park', status: 'Failed', amount: 99 },
  { id: 'p5', customer: 'Zoe Diaz', status: 'Paid', amount: 450 },
];

const STATUS_VARIANT = { Paid: 'success', Pending: 'info', Failed: 'destructive' } as const;

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

// TanStack v9 makes features opt-in per table.
const paymentFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
});

const paymentColumn = createColumnHelper<typeof paymentFeatures, Payment>();

const PAYMENT_COLUMNS = paymentColumn.columns([
  paymentColumn.accessor('customer', { header: 'Name' }),
  paymentColumn.accessor('status', {
    header: 'Status',
    enableSorting: false,
    cell: (info) => (
      <Badge variant={STATUS_VARIANT[info.getValue()]} size="sm">
        {info.getValue()}
      </Badge>
    ),
  }),
  paymentColumn.accessor('amount', {
    header: () => <div {...stylex.props(styles.numeric)}>Amount</div>,
    enableSorting: false,
    cell: (info) => <div {...stylex.props(styles.numeric)}>{currency.format(info.getValue())}</div>,
  }),
]);

function Payments() {
  const [sorting, setSorting] = useState<SortingState>([]);
  const table = useTable({
    features: paymentFeatures,
    data: PAYMENTS,
    columns: PAYMENT_COLUMNS,
    state: { sorting },
    onSortingChange: setSorting,
  });

  return (
    <Card>
      <Card.Header>
        <Card.Title>Recent payments</Card.Title>
        <Card.Description>You received 5 payments this week.</Card.Description>
      </Card.Header>
      <Card.Body>
        <DataTable table={table} />
      </Card.Body>
    </Card>
  );
}

const ANSWER =
  'Use a 503 when the server is down for maintenance or overloaded. Add a Retry-After header, so clients know when to try again.';

function Assistant() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>Assistant</Card.Title>
        <Card.Description>Ask about your API logs.</Card.Description>
      </Card.Header>
      <Card.Body sx={styles.stack}>
        <Message.Root from="user">
          <Message.Content>When should I return a 503?</Message.Content>
        </Message.Root>
        <Message.Root from="assistant">
          <Reasoning.Root duration={4000}>
            <Reasoning.Trigger />
            <Reasoning.Content>
              The user asks about status codes. A 503 is temporary, so the answer must name
              Retry-After.
            </Reasoning.Content>
          </Reasoning.Root>
          <Message.Content>{ANSWER}</Message.Content>
          <Message.Footer>
            <Message.Actions>
              <Message.CopyAction value={ANSWER} />
              <Message.Action label="Retry">
                <RotateCcw size="1em" aria-hidden="true" />
              </Message.Action>
            </Message.Actions>
          </Message.Footer>
        </Message.Root>
        <PromptInput.Root onSubmit={(_, event) => event.currentTarget.reset()}>
          <PromptInput.Textarea placeholder="Ask a follow-up" />
          <PromptInput.Toolbar>
            <PromptInput.Tools>
              <PromptInput.AttachButton />
            </PromptInput.Tools>
            <PromptInput.Submit />
          </PromptInput.Toolbar>
        </PromptInput.Root>
      </Card.Body>
    </Card>
  );
}

const TEST_OUTPUT = ` ✓ src/auth/session.test.ts (12 tests)
 ✓ src/api/retry.test.ts (8 tests)
 ✓ src/api/client.test.ts (5 tests)`;

function AgentRun() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>Agent run</Card.Title>
        <Card.Description>Add retries to the API client.</Card.Description>
      </Card.Header>
      <Card.Body sx={styles.stack}>
        <Task.Root status="running" defaultOpen>
          <Task.Trigger title="Updating the API client" />
          <Task.Content>
            <Task.Item status="done">
              Read <Task.ItemFile>src/api/client.ts</Task.ItemFile>
            </Task.Item>
            <Task.Item status="done">Added a retry with backoff</Task.Item>
            <Task.Item status="running">Running the tests</Task.Item>
          </Task.Content>
        </Task.Root>
        <Tool.Root state="output-available" defaultOpen={false}>
          <Tool.Trigger name="edit_file" title="Edited client.ts" />
          <Tool.Content>
            <Tool.Input input={{ path: 'src/api/client.ts', lines: '+18 −4' }} />
            <Tool.Output output="Saved." />
          </Tool.Content>
        </Tool.Root>
        <Terminal.Root output={TEST_OUTPUT} streaming>
          <Terminal.Trigger>
            <Terminal.Title>bun test</Terminal.Title>
            <Terminal.Status />
          </Terminal.Trigger>
          <Terminal.Content />
        </Terminal.Root>
      </Card.Body>
    </Card>
  );
}

export function HomeShowcase() {
  return (
    <section aria-label="Component examples" {...stylex.props(styles.section)}>
      <div {...stylex.props(styles.grid)}>
        <div {...stylex.props(styles.column)}>
          <CreateAccount />
          <Notifications />
          <AgentRun />
        </div>
        <div {...stylex.props(styles.column)}>
          <Revenue />
          <Team />
          <Plan />
        </div>
        <div {...stylex.props(styles.column, styles.columnWide)}>
          <Schedule />
          <Payments />
          <Assistant />
        </div>
      </div>
    </section>
  );
}
