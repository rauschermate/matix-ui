'use client';

import { Button } from '@matix/components/button';
import { Input } from '@matix/components/input';
import { Textarea } from '@matix/components/textarea';
import { Switch } from '@matix/components/switch';
import { Checkbox } from '@matix/components/checkbox';
import { Slider } from '@matix/components/slider';
import { Badge } from '@matix/components/badge';
import { Card } from '@matix/components/card';
import { Separator } from '@matix/components/separator';
import { Tabs } from '@matix/components/tabs';
import { Avatar } from '@matix/components/avatar';
import { Progress } from '@matix/components/progress';
import { Table } from '@matix/components/table';
import { Kbd } from '@matix/components/kbd';
import { BarChart } from '@matix/charts/bar-chart';
import { previewSx } from './component-preview.styles';

const revenueCategories = ['Jan', 'Feb', 'Mar', 'Apr', 'May'];

const revenueSeries = [
  { id: 'direct', label: 'Direct', data: [18_200, 21_400, 19_800, 26_100, 24_500] },
  { id: 'organic', label: 'Organic', data: [12_600, 14_100, 17_300, 16_900, 20_400] },
  { id: 'referral', label: 'Referral', data: [6_400, 7_900, 7_100, 9_600, 11_200] },
];

const revenueFormatters = {
  value: (value: number) =>
    value === 0 ? '$0' : `$${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`,
};

export function ComponentPreview() {
  return (
    <div className="customize-preview-grid">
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
                  <label
                    style={{ fontSize: 13, fontWeight: 500, marginBottom: 4, display: 'block' }}
                  >
                    First name
                  </label>
                  <Input placeholder="John" />
                </div>
                <div style={{ flex: 1 }}>
                  <label
                    style={{ fontSize: 13, fontWeight: 500, marginBottom: 4, display: 'block' }}
                  >
                    Last name
                  </label>
                  <Input placeholder="Doe" />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, marginBottom: 4, display: 'block' }}>
                  Bio
                </label>
                <Textarea placeholder="Tell us about yourself..." />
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
          <Avatar fallback="MX" />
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
        <h3>Chart</h3>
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
    </div>
  );
}
