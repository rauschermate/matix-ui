import { CodeBlock } from '@/components/code-block';
import { RtlDemo } from './rtl-demo';

export const metadata = {
  title: 'Right-to-left — matix/ui',
  description: 'Set up matix/ui for Arabic, Hebrew, Persian, and other right-to-left languages.',
};

const layoutExample = `// app/layout.tsx
import { DirectionProvider } from '@matixui/components/direction-provider';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <DirectionProvider direction="rtl">{children}</DirectionProvider>
      </body>
    </html>
  );
}`;

const ic = (text: string) => <code className="md-inline-code">{text}</code>;

export default function RtlGuidePage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Right-to-left</h1>
        <p className="docs-description">
          Set up matix/ui for Arabic, Hebrew, Persian, and other right-to-left languages.
        </p>
      </header>

      <div className="md-content">
        <h2 className="md-h2">Set the direction in two places</h2>
        <p className="md-p">
          The {ic('dir')} attribute mirrors the layout. matix styles use logical properties, such as{' '}
          {ic('paddingInlineStart')}, so they follow it. Base UI does not read the attribute. It
          reads the direction from {ic('DirectionProvider')}, so set both:
        </p>
        <CodeBlock lang="tsx">{layoutExample}</CodeBlock>
        <p className="md-p">
          If you leave out the provider, the layout mirrors, but these parts act as LTR:
        </p>
        <ul className="md-ul">
          <li className="md-li">
            Arrow keys move the wrong way in Tabs, RadioGroup, Menu, NavigationMenu, and Accordion.
          </li>
          <li className="md-li">The Slider moves opposite to the pointer and the arrow keys.</li>
          <li className="md-li">
            Popups placed on the {ic('inline-start')} or {ic('inline-end')} side open on the wrong
            side.
          </li>
        </ul>

        <h2 className="md-h2">Example</h2>
        <p className="md-p">
          These components sit in a {ic('dir="rtl"')} subtree with a provider. Try the arrow keys on
          the tabs and the calendar.
        </p>
        <RtlDemo />

        <h2 className="md-h2">What stays physical</h2>
        <ul className="md-ul">
          <li className="md-li">
            Drawer {ic('side')} and Toast {ic('position')} name a screen edge. Pick the edge for
            your layout.
          </li>
          <li className="md-li">
            {ic('Code')} and {ic('Code.Block')} render {ic('dir="ltr"')}, because code reads left to
            right. Pass {ic('dir')} to change it.
          </li>
        </ul>

        <h2 className="md-h2">One subtree in another direction</h2>
        <p className="md-p">
          Put {ic('dir')} on the subtree and wrap it in its own {ic('DirectionProvider')}. Overlays
          render in a portal in {ic('<body>')}, so they take the page direction. To keep an overlay
          in the subtree direction, pass {ic('container')} to its {ic('Portal')}.
        </p>
      </div>
    </article>
  );
}
