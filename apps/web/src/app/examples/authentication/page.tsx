'use client';

import { Card } from '@matix/components/card';
import { Button } from '@matix/components/button';
import { Input } from '@matix/components/input';
import { Checkbox } from '@matix/components/checkbox';
import { Separator } from '@matix/components/separator';
import { Tabs } from '@matix/components/tabs';
import { pageSx } from './page.styles';

export default function AuthenticationExample() {
  return (
    <div
      className="example-frame"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100vh - var(--header-height))',
        padding: 24,
      }}
    >
      <div style={{ width: 420, maxWidth: '100%' }}>
        <Card>
          <Tabs.Root defaultValue="login">
            <Tabs.List>
              <Tabs.Tab value="login">Login</Tabs.Tab>
              <Tabs.Tab value="signup">Sign Up</Tabs.Tab>
            </Tabs.List>

            {/* Login Panel */}
            <Tabs.Panel value="login">
              <div style={{ padding: '24px 0 0' }}>
                <h2
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    marginBottom: 4,
                  }}
                >
                  Welcome back
                </h2>
                <p style={{ fontSize: 14, color: 'var(--fg-muted)', marginBottom: 24 }}>
                  Enter your credentials to access your account.
                </p>

                <form onSubmit={(e) => e.preventDefault()}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                      <label
                        style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}
                      >
                        Email
                      </label>
                      <Input type="email" placeholder="you@example.com" />
                    </div>
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          marginBottom: 6,
                        }}
                      >
                        <label style={{ fontSize: 13, fontWeight: 500 }}>Password</label>
                        <a
                          href="#"
                          style={{ fontSize: 13, color: 'var(--fg-muted)' }}
                          onClick={(e) => e.preventDefault()}
                        >
                          Forgot?
                        </a>
                      </div>
                      <Input type="password" placeholder="Enter your password" />
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <Checkbox /> Remember me
                    </label>
                    <Button variant="solid" type="submit" sx={pageSx.fullWidth}>
                      Sign In
                    </Button>
                  </div>
                </form>

                <div style={{ position: 'relative', margin: '24px 0' }}>
                  <Separator />
                  <span
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      transform: 'translate(-50%, -50%)',
                      background: 'var(--bg-base)',
                      padding: '0 12px',
                      fontSize: 12,
                      color: 'var(--fg-muted)',
                    }}
                  >
                    or continue with
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <Button variant="outline">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                    </svg>
                    GitHub
                  </Button>
                  <Button variant="outline">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    Google
                  </Button>
                </div>
              </div>
            </Tabs.Panel>

            {/* Signup Panel */}
            <Tabs.Panel value="signup">
              <div style={{ padding: '24px 0 0' }}>
                <h2
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    marginBottom: 4,
                  }}
                >
                  Create an account
                </h2>
                <p style={{ fontSize: 14, color: 'var(--fg-muted)', marginBottom: 24 }}>
                  Enter your information to get started.
                </p>

                <form onSubmit={(e) => e.preventDefault()}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div>
                        <label
                          style={{
                            display: 'block',
                            fontSize: 13,
                            fontWeight: 500,
                            marginBottom: 6,
                          }}
                        >
                          First name
                        </label>
                        <Input placeholder="John" />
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
                          Last name
                        </label>
                        <Input placeholder="Doe" />
                      </div>
                    </div>
                    <div>
                      <label
                        style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}
                      >
                        Email
                      </label>
                      <Input type="email" placeholder="you@example.com" />
                    </div>
                    <div>
                      <label
                        style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}
                      >
                        Password
                      </label>
                      <Input type="password" placeholder="Create a strong password" />
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <Checkbox /> I agree to the Terms of Service and Privacy Policy
                    </label>
                    <Button variant="solid" type="submit" sx={pageSx.fullWidth}>
                      Create Account
                    </Button>
                  </div>
                </form>
              </div>
            </Tabs.Panel>
          </Tabs.Root>
        </Card>
      </div>
    </div>
  );
}
