'use client';

import { Card } from '@matix/components/card';
import { Button } from '@matix/components/button';
import { Tabs } from '@matix/components/tabs';
import { Input } from '@matix/components/input';
import { Badge } from '@matix/components/badge';
import { Table } from '@matix/components/table';
import { Avatar } from '@matix/components/avatar';
import { Separator } from '@matix/components/separator';

export default function DashboardExample() {
  return (
    <div className="example-frame">
      {/* Top bar */}
      <div className="example-frame-bar">
        <h2>Dashboard</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{ width: 200 }}>
            <Input size="sm" placeholder="Search..." />
          </div>
          <Avatar fallback="MX" />
        </div>
      </div>

      <div className="example-frame-content">
        {/* Stats Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 16,
            marginBottom: 24,
          }}
        >
          <Card>
            <Card.Header>
              <Card.Description>Total Revenue</Card.Description>
            </Card.Header>
            <Card.Body>
              <p style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>$45,231.89</p>
              <p style={{ fontSize: 12, color: 'var(--fg-muted)', marginTop: 4 }}>
                +20.1% from last month
              </p>
            </Card.Body>
          </Card>
          <Card>
            <Card.Header>
              <Card.Description>Subscriptions</Card.Description>
            </Card.Header>
            <Card.Body>
              <p style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>+2,350</p>
              <p style={{ fontSize: 12, color: 'var(--fg-muted)', marginTop: 4 }}>
                +180.1% from last month
              </p>
            </Card.Body>
          </Card>
          <Card>
            <Card.Header>
              <Card.Description>Sales</Card.Description>
            </Card.Header>
            <Card.Body>
              <p style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>+12,234</p>
              <p style={{ fontSize: 12, color: 'var(--fg-muted)', marginTop: 4 }}>
                +19% from last month
              </p>
            </Card.Body>
          </Card>
          <Card>
            <Card.Header>
              <Card.Description>Active Now</Card.Description>
            </Card.Header>
            <Card.Body>
              <p style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>+573</p>
              <p style={{ fontSize: 12, color: 'var(--fg-muted)', marginTop: 4 }}>
                +201 since last hour
              </p>
            </Card.Body>
          </Card>
        </div>

        {/* Main content */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24 }}>
          {/* Recent Transactions */}
          <Card>
            <Card.Header>
              <Card.Title>Recent Transactions</Card.Title>
              <Card.Description>You made 265 transactions this month.</Card.Description>
            </Card.Header>
            <Card.Body>
              <Table>
                <Table.Head>
                  <Table.Row>
                    <Table.Header>Customer</Table.Header>
                    <Table.Header>Status</Table.Header>
                    <Table.Header>Date</Table.Header>
                    <Table.Header>
                      <span style={{ display: 'block', textAlign: 'right' }}>Amount</span>
                    </Table.Header>
                  </Table.Row>
                </Table.Head>
                <Table.Body>
                  <Table.Row>
                    <Table.Cell>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Avatar fallback="OC" />
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 500 }}>Olivia Chen</p>
                          <p style={{ fontSize: 12, color: 'var(--fg-muted)' }}>olivia@email.com</p>
                        </div>
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <Badge variant="soft">Completed</Badge>
                    </Table.Cell>
                    <Table.Cell>Mar 23, 2026</Table.Cell>
                    <Table.Cell>
                      <span style={{ display: 'block', textAlign: 'right', fontWeight: 500 }}>
                        +$1,999.00
                      </span>
                    </Table.Cell>
                  </Table.Row>
                  <Table.Row>
                    <Table.Cell>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Avatar fallback="JW" />
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 500 }}>Jackson Wilson</p>
                          <p style={{ fontSize: 12, color: 'var(--fg-muted)' }}>
                            jackson@email.com
                          </p>
                        </div>
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <Badge variant="outline">Pending</Badge>
                    </Table.Cell>
                    <Table.Cell>Mar 22, 2026</Table.Cell>
                    <Table.Cell>
                      <span style={{ display: 'block', textAlign: 'right', fontWeight: 500 }}>
                        +$39.00
                      </span>
                    </Table.Cell>
                  </Table.Row>
                  <Table.Row>
                    <Table.Cell>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Avatar fallback="SP" />
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 500 }}>Sofia Patel</p>
                          <p style={{ fontSize: 12, color: 'var(--fg-muted)' }}>sofia@email.com</p>
                        </div>
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <Badge variant="soft">Completed</Badge>
                    </Table.Cell>
                    <Table.Cell>Mar 21, 2026</Table.Cell>
                    <Table.Cell>
                      <span style={{ display: 'block', textAlign: 'right', fontWeight: 500 }}>
                        +$299.00
                      </span>
                    </Table.Cell>
                  </Table.Row>
                  <Table.Row>
                    <Table.Cell>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Avatar fallback="WK" />
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 500 }}>William Kim</p>
                          <p style={{ fontSize: 12, color: 'var(--fg-muted)' }}>will@email.com</p>
                        </div>
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <Badge variant="soft">Completed</Badge>
                    </Table.Cell>
                    <Table.Cell>Mar 20, 2026</Table.Cell>
                    <Table.Cell>
                      <span style={{ display: 'block', textAlign: 'right', fontWeight: 500 }}>
                        +$99.00
                      </span>
                    </Table.Cell>
                  </Table.Row>
                </Table.Body>
              </Table>
            </Card.Body>
          </Card>

          {/* Sidebar: Recent Activity */}
          <Card>
            <Card.Header>
              <Card.Title>Recent Activity</Card.Title>
              <Card.Description>Your team has been busy.</Card.Description>
            </Card.Header>
            <Card.Body>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  {
                    initials: 'OC',
                    name: 'Olivia Chen',
                    action: 'created a new project',
                    time: '2m ago',
                  },
                  {
                    initials: 'JW',
                    name: 'Jackson Wilson',
                    action: 'pushed to main',
                    time: '1h ago',
                  },
                  {
                    initials: 'SP',
                    name: 'Sofia Patel',
                    action: 'deployed to production',
                    time: '3h ago',
                  },
                  { initials: 'WK', name: 'William Kim', action: 'opened a PR', time: '5h ago' },
                  { initials: 'ER', name: 'Emma Rodriguez', action: 'merged a PR', time: '8h ago' },
                ].map((activity, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar fallback={activity.initials} />
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, fontWeight: 500 }}>{activity.name}</p>
                      <p style={{ fontSize: 12, color: 'var(--fg-muted)' }}>{activity.action}</p>
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--fg-muted)', flexShrink: 0 }}>
                      {activity.time}
                    </span>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
}
