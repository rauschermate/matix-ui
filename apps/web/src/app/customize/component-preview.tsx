'use client';

import { Button } from '@matixui/components/button';
import { Input } from '@matixui/components/input';
import { Textarea } from '@matixui/components/textarea';
import { Switch } from '@matixui/components/switch';
import { Checkbox } from '@matixui/components/checkbox';
import { Slider } from '@matixui/components/slider';
import { Field } from '@matixui/components/field';
import { Badge } from '@matixui/components/badge';
import { Card } from '@matixui/components/card';
import { Separator } from '@matixui/components/separator';
import { Tabs } from '@matixui/components/tabs';
import { Avatar } from '@matixui/components/avatar';
import { Progress } from '@matixui/components/progress';
import { Table } from '@matixui/components/table';
import { Kbd } from '@matixui/components/kbd';
import { BarChart } from '@matixui/charts/bar-chart';
import { previewSx } from './component-preview.styles';

const revenueCategories = ['Jan', 'Feb', 'Mar', 'Apr', 'May'];

const revenueSeries = [
  { id: 'direct', label: 'Direct', data: [18_200, 21_400, 19_800, 26_100, 24_500] },
  { id: 'organic', label: 'Organic', data: [12_600, 14_100, 17_300, 16_900, 20_400] },
  { id: 'referral', label: 'Referral', data: [6_400, 7_900, 7_100, 9_600, 11_200] },
];

const tierSeries = [
  { id: 'free', label: 'Free', data: [420, 460, 510, 540, 600] },
  { id: 'starter', label: 'Starter', data: [180, 210, 230, 260, 290] },
  { id: 'pro', label: 'Pro', data: [90, 110, 120, 150, 170] },
  { id: 'enterprise', label: 'Enterprise', data: [20, 24, 30, 34, 41] },
];

const revenueFormatters = {
  value: (value: number) =>
    value === 0 ? '$0' : `$${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`,
};

export function ComponentPreview() {
  return (
    <>
      {/* Buttons */}
      <section className="customize-preview-section">
        <h3>Buttons</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <Button variant="solid">Solid</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="link">Link</Button>
        </div>
        <div
          style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 12 }}
        >
          <Button size="xs">Extra Small</Button>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <Separator />

      {/* Form */}
      <section className="customize-preview-section">
        <h3>Form</h3>
        <Card>
          <Card.Header>
            <Card.Title>Account Settings</Card.Title>
            <Card.Description>Update your profile information.</Card.Description>
          </Card.Header>
          <Card.Body>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <Field label="First name">
                    <Input placeholder="John" />
                  </Field>
                </div>
                <div style={{ flex: 1 }}>
                  <Field label="Last name">
                    <Input placeholder="Doe" />
                  </Field>
                </div>
              </div>
              <div>
                <Field label="Bio">
                  <Textarea placeholder="Tell us about yourself..." />
                </Field>
              </div>
              <Switch label="Email notifications" defaultChecked />
              <Checkbox label="I agree to the terms of service" defaultChecked />
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, marginBottom: 8, display: 'block' }}>
                  Volume
                </label>
                <Slider defaultValue={65} />
              </div>
            </div>
          </Card.Body>
          <Card.Footer>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button variant="outline">Cancel</Button>
              <Button variant="solid">Save changes</Button>
            </div>
          </Card.Footer>
        </Card>
      </section>

      <Separator />

      {/* Badges & Avatars */}
      <section className="customize-preview-section">
        <h3>Badges & Avatars</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <Badge variant="solid">Solid</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="soft">Soft</Badge>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12 }}>
          <Avatar
            src="https://pbs.twimg.com/profile_images/1694183046755573760/UuZAiZXE_400x400.jpg"
            alt="Mate Rauscher"
            fallback="MR"
          />
          <Avatar fallback="JD" />
          <Avatar fallback="AB" />
          <Kbd>Ctrl+K</Kbd>
        </div>
      </section>

      <Separator />

      {/* Progress */}
      <section className="customize-preview-section">
        <h3>Progress</h3>
        <Progress value={65} />
      </section>

      <Separator />

      {/* Tabs */}
      <section className="customize-preview-section">
        <h3>Tabs</h3>
        <Tabs.Root defaultValue="overview">
          <Tabs.List>
            <Tabs.Tab value="overview">Overview</Tabs.Tab>
            <Tabs.Tab value="analytics">Analytics</Tabs.Tab>
            <Tabs.Tab value="reports">Reports</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="overview">
            <p style={{ fontSize: 14, padding: '16px 0' }}>
              Overview content goes here. This panel demonstrates how tabs look with your custom
              theme.
            </p>
          </Tabs.Panel>
          <Tabs.Panel value="analytics">
            <p style={{ fontSize: 14, padding: '16px 0' }}>Analytics content.</p>
          </Tabs.Panel>
          <Tabs.Panel value="reports">
            <p style={{ fontSize: 14, padding: '16px 0' }}>Reports content.</p>
          </Tabs.Panel>
        </Tabs.Root>
      </section>

      <Separator />

      {/* Chart */}
      <section className="customize-preview-section">
        <h3>Charts</h3>
        <Card>
          <Card.Header>
            <Card.Title>Revenue by channel</Card.Title>
            <Card.Description>The last five months, in thousands of dollars.</Card.Description>
          </Card.Header>
          <Card.Body>
            <BarChart
              categories={revenueCategories}
              series={revenueSeries}
              formatters={revenueFormatters}
              label="Revenue by channel"
            />
          </Card.Body>
        </Card>
        <Card sx={previewSx.stackedCard}>
          <Card.Header>
            <Card.Title>Signups by plan</Card.Title>
            <Card.Description>
              The plans have an order, so the chart uses the sequential palette.
            </Card.Description>
          </Card.Header>
          <Card.Body>
            <BarChart
              categories={revenueCategories}
              series={tierSeries}
              palette="sequential"
              stacked
              label="Signups by plan"
            />
          </Card.Body>
        </Card>
      </section>

      <Separator />

      {/* Table */}
      <section className="customize-preview-section">
        <h3>Table</h3>
        <Table>
          <Table.Head>
            <Table.Row>
              <Table.Header>Name</Table.Header>
              <Table.Header>Status</Table.Header>
              <Table.Header>Role</Table.Header>
              <Table.Header sx={previewSx.alignRight}>Actions</Table.Header>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            <Table.Row>
              <Table.Cell>Alice Johnson</Table.Cell>
              <Table.Cell>
                <Badge variant="soft">Active</Badge>
              </Table.Cell>
              <Table.Cell>Admin</Table.Cell>
              <Table.Cell sx={previewSx.alignRight}>
                <Button variant="ghost" size="xs">
                  Edit
                </Button>
              </Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Cell>Bob Smith</Table.Cell>
              <Table.Cell>
                <Badge variant="soft">Pending</Badge>
              </Table.Cell>
              <Table.Cell>Member</Table.Cell>
              <Table.Cell sx={previewSx.alignRight}>
                <Button variant="ghost" size="xs">
                  Edit
                </Button>
              </Table.Cell>
            </Table.Row>
            <Table.Row>
              <Table.Cell>Carol Davis</Table.Cell>
              <Table.Cell>
                <Badge variant="outline">Inactive</Badge>
              </Table.Cell>
              <Table.Cell>Viewer</Table.Cell>
              <Table.Cell sx={previewSx.alignRight}>
                <Button variant="ghost" size="xs">
                  Edit
                </Button>
              </Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
      </section>
    </>
  );
}
