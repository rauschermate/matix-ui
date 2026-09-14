'use client';

import { Button } from '@matix/components/button';

export function TopNavMinimalBlock() {
  return (
    <div className="example-frame">
      <MinimalNav />
      <div style={{ padding: 64, maxWidth: 720, margin: '0 auto', textAlign: 'center' }}>
        <h1 style={{ fontSize: 48, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
          Ship faster with matix/ui
        </h1>
        <p
          style={{
            color: 'var(--colors-fg-muted, var(--fg-muted))',
            marginTop: 20,
            fontSize: 18,
            lineHeight: 1.6,
          }}
        >
          A minimal landing-page top nav: centered brand, a few links, primary CTA.
        </p>
      </div>
    </div>
  );
}

function MinimalNav() {
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        background: 'var(--colors-bg-base, var(--bg-base))',
        borderBottom: '1px solid var(--colors-border-subtle, var(--border-subtle))',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          gap: 24,
          padding: '14px 24px',
          maxWidth: 1200,
          margin: '0 auto',
        }}
      >
        <nav style={{ display: 'flex', gap: 24 }}>
          <NavLink>Product</NavLink>
          <NavLink>Pricing</NavLink>
          <NavLink>Docs</NavLink>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifySelf: 'center' }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background:
                'linear-gradient(135deg, var(--mtx-primary-700, var(--colors-primary, var(--primary))), var(--mtx-primary-400, var(--colors-primary-hover, var(--primary-hover))))',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--colors-on-primary, var(--primary-fg))',
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            M
          </div>
          <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: '-0.01em' }}>Matix</div>
        </div>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Button variant="ghost" size="sm">
            Sign in
          </Button>
          <Button variant="solid" size="sm">
            Get started
          </Button>
        </div>
      </div>
    </header>
  );
}

function NavLink({ children }: { children: React.ReactNode }) {
  return (
    <a
      href="#"
      style={{
        fontSize: 14,
        color: 'var(--colors-fg-muted, var(--fg-muted))',
        textDecoration: 'none',
        fontWeight: 500,
      }}
    >
      {children}
    </a>
  );
}
