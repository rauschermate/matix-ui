'use client';

import { Card } from '@matix/components/card';
import { Button } from '@matix/components/button';
import { Input } from '@matix/components/input';
import { Textarea } from '@matix/components/textarea';
import { Switch } from '@matix/components/switch';
import { Select, SelectItem } from '@matix/components/select';
import { Tabs } from '@matix/components/tabs';
import { Separator } from '@matix/components/separator';
import { Avatar } from '@matix/components/avatar';
import { Badge } from '@matix/components/badge';

export default function SettingsExample() {
  return (
    <div className="example-frame">
      <div className="example-frame-bar">
        <h2>Settings</h2>
        <Avatar fallback="MX" />
      </div>

      <div className="example-frame-content" style={{ maxWidth: 800 }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 4 }}>
            Settings
          </h1>
          <p style={{ fontSize: 14, color: 'var(--fg-muted)' }}>
            Manage your account settings and preferences.
          </p>
        </div>

        <Tabs.Root defaultValue="profile">
          <Tabs.List>
            <Tabs.Tab value="profile">Profile</Tabs.Tab>
            <Tabs.Tab value="notifications">Notifications</Tabs.Tab>
            <Tabs.Tab value="appearance">Appearance</Tabs.Tab>
          </Tabs.List>

          {/* Profile Tab */}
          <Tabs.Panel value="profile">
            <div style={{ marginTop: 24 }}>
              <Card>
                <Card.Header>
                  <Card.Title>Profile</Card.Title>
                  <Card.Description>
                    This is how others will see you on the platform.
                  </Card.Description>
                </Card.Header>
                <Card.Body>
                  <form onSubmit={(e) => e.preventDefault()}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: 13,
                            fontWeight: 500,
                            marginBottom: 6,
                          }}
                        >
                          Display name
                        </label>
                        <div style={{ maxWidth: 360 }}>
                          <Input defaultValue="matix" />
                        </div>
                        <p style={{ fontSize: 12, color: 'var(--fg-muted)', marginTop: 6 }}>
                          This is your public display name.
                        </p>
                      </div>
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: 13,
                            fontWeight: 500,
                            marginBottom: 6,
                          }}
                        >
                          Email
                        </label>
                        <div style={{ maxWidth: 360 }}>
                          <Input type="email" defaultValue="hello@matix.dev" />
                        </div>
                      </div>
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: 13,
                            fontWeight: 500,
                            marginBottom: 6,
                          }}
                        >
                          Bio
                        </label>
                        <div style={{ maxWidth: 480 }}>
                          <Textarea defaultValue="Building high-performance UI components." />
                        </div>
                        <p style={{ fontSize: 12, color: 'var(--fg-muted)', marginTop: 6 }}>
                          Brief description for your profile. URLs are hyperlinked.
                        </p>
                      </div>
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: 13,
                            fontWeight: 500,
                            marginBottom: 6,
                          }}
                        >
                          Role
                        </label>
                        <div style={{ maxWidth: 240 }}>
                          <Select defaultValue="developer">
                            <SelectItem value="developer">Developer</SelectItem>
                            <SelectItem value="designer">Designer</SelectItem>
                            <SelectItem value="manager">Manager</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </Select>
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 24 }}>
                      <Button variant="solid">Save changes</Button>
                      <Button variant="ghost">Cancel</Button>
                    </div>
                  </form>
                </Card.Body>
              </Card>
            </div>
          </Tabs.Panel>

          {/* Notifications Tab */}
          <Tabs.Panel value="notifications">
            <div style={{ marginTop: 24 }}>
              <Card>
                <Card.Header>
                  <Card.Title>Notifications</Card.Title>
                  <Card.Description>
                    Choose what notifications you want to receive.
                  </Card.Description>
                </Card.Header>
                <Card.Body>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                    {[
                      {
                        label: 'Push notifications',
                        description: 'Receive push notifications on your device.',
                        defaultChecked: true,
                      },
                      {
                        label: 'Email notifications',
                        description: 'Receive email notifications for important updates.',
                        defaultChecked: true,
                      },
                      {
                        label: 'Marketing emails',
                        description: 'Receive emails about new features and updates.',
                        defaultChecked: false,
                      },
                      {
                        label: 'Social notifications',
                        description: 'Receive notifications when someone follows you.',
                        defaultChecked: true,
                      },
                      {
                        label: 'Security alerts',
                        description: 'Get notified about security-related events.',
                        defaultChecked: true,
                      },
                    ].map((item, i) => (
                      <div key={i}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '16px 0',
                          }}
                        >
                          <div>
                            <p style={{ fontSize: 14, fontWeight: 500 }}>{item.label}</p>
                            <p style={{ fontSize: 13, color: 'var(--fg-muted)' }}>
                              {item.description}
                            </p>
                          </div>
                          <Switch defaultChecked={item.defaultChecked} />
                        </div>
                        {i < 4 && <Separator />}
                      </div>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </div>
          </Tabs.Panel>

          {/* Appearance Tab */}
          <Tabs.Panel value="appearance">
            <div style={{ marginTop: 24 }}>
              <Card>
                <Card.Header>
                  <Card.Title>Appearance</Card.Title>
                  <Card.Description>Customize the appearance of the application.</Card.Description>
                </Card.Header>
                <Card.Body>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    <div>
                      <label
                        style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}
                      >
                        Theme
                      </label>
                      <div style={{ maxWidth: 240 }}>
                        <Select defaultValue="system">
                          <SelectItem value="light">Light</SelectItem>
                          <SelectItem value="dark">Dark</SelectItem>
                          <SelectItem value="system">System</SelectItem>
                        </Select>
                      </div>
                      <p style={{ fontSize: 12, color: 'var(--fg-muted)', marginTop: 6 }}>
                        Select the theme for the application.
                      </p>
                    </div>
                    <div>
                      <label
                        style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}
                      >
                        Font
                      </label>
                      <div style={{ maxWidth: 240 }}>
                        <Select defaultValue="system">
                          <SelectItem value="system">System</SelectItem>
                          <SelectItem value="inter">Inter</SelectItem>
                          <SelectItem value="geist">Geist</SelectItem>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div>
                          <p style={{ fontSize: 14, fontWeight: 500 }}>Reduce motion</p>
                          <p style={{ fontSize: 13, color: 'var(--fg-muted)' }}>
                            Disable animations throughout the application.
                          </p>
                        </div>
                        <Switch />
                      </div>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </div>
          </Tabs.Panel>
        </Tabs.Root>
      </div>
    </div>
  );
}
