import type { Metadata } from 'next';
import Link from 'next/link';
import { CodeBlock } from '@/components/code-block';
import { LiveScales } from './live-scales';

export const metadata: Metadata = {
  title: 'Color — matix/ui',
  description:
    'How matix/ui builds a colour ramp from a single seed, and which step each token uses.',
};

export default function ColorPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Color</h1>
        <p className="docs-description">
          Two seeds produce every colour in the system. Each one generates an eleven-step ramp, and
          every token is a step of that ramp — so changing a seed recolours the whole theme without
          touching anything else.
        </p>
      </header>

      <section className="docs-section" style={{ marginTop: 0 }}>
        <h2 className="docs-section-title">The ramps</h2>
        <p className="docs-section-description">
          These are live: they follow the theme and appearance pickers in the header. Hover a swatch
          to see which tokens land on that step.
        </p>
        <LiveScales />
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">How a ramp is built</h2>
        <p className="docs-section-description">
          A ramp is eleven <code className="md-inline-code">color-mix()</code> expressions over one
          seed variable, evaluated by the browser at paint time. Steps lighter than the seed mix it
          toward white, darker ones toward black, and the seed itself appears unchanged at its own
          step.
        </p>
        <CodeBlock>{`--mtx-primary-400: color-mix(in oklab, var(--seed) 76%, #ffffff);
--mtx-primary-500: var(--seed);
--mtx-primary-600: color-mix(in oklab, var(--seed) 88%, #000000);`}</CodeBlock>
        <p className="docs-section-description">
          Mixing happens in <strong>OKLab</strong>, never OKLCH. OKLCH interpolates the hue channel,
          so an anchor with any chroma at all drags the seed&rsquo;s hue toward its own — a lime
          seed mixed into zinc-950 lands on teal. OKLab scales the a/b pair instead, which preserves
          hue exactly.
        </p>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">Where the seed sits</h2>
        <p className="docs-section-description">
          A ramp only spreads evenly if the seed is mid-toned. Anchoring a near-black seed at step
          500 would leave everything below it bunched into a band of near-identical shades — half
          the scale wasted. So the seed anchors at the end it already occupies:
        </p>
        <div className="md-table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                <th className="md-th">Seed</th>
                <th className="md-th">Anchors at</th>
                <th className="md-th">Ramp runs</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="md-td">Mid-tone</td>
                <td className="md-td">
                  <code className="md-inline-code">500</code>
                </td>
                <td className="md-td">Both ways from the seed</td>
              </tr>
              <tr>
                <td className="md-td">Near-black (L &lt; 0.3)</td>
                <td className="md-td">
                  <code className="md-inline-code">950</code>
                </td>
                <td className="md-td">Lightens away from the seed</td>
              </tr>
              <tr>
                <td className="md-td">Near-white (L &gt; 0.9, low chroma)</td>
                <td className="md-td">
                  <code className="md-inline-code">50</code>
                </td>
                <td className="md-td">Darkens away from the seed</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="docs-section-description">
          Chroma gates the light end deliberately. A vivid yellow sits around L 0.90 but is nowhere
          near neutral, so it stays mid-toned rather than being treated as an off-white.
        </p>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">Which step each token uses</h2>
        <p className="docs-section-description">
          The colour you pick is the brand value. The button is the step next to it, which is both
          deeper and more reliable to put text on. Interactive states continue along the ramp.
        </p>
        <div className="md-table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                <th className="md-th">Token</th>
                <th className="md-th">Light</th>
                <th className="md-th">Dark</th>
                <th className="md-th">Painted by</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="md-td">
                  <code className="md-inline-code">primary</code>
                </td>
                <td className="md-td">600</td>
                <td className="md-td">400</td>
                <td className="md-td">Solid button and badge fill, checked control, focus ring</td>
              </tr>
              <tr>
                <td className="md-td">
                  <code className="md-inline-code">primaryHover</code>
                </td>
                <td className="md-td">700</td>
                <td className="md-td">300</td>
                <td className="md-td">Solid button on hover</td>
              </tr>
              <tr>
                <td className="md-td">
                  <code className="md-inline-code">primaryActive</code>
                </td>
                <td className="md-td">800</td>
                <td className="md-td">200</td>
                <td className="md-td">Solid button while pressed</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="docs-section-description">
          In dark appearance the button sits <em>lighter</em> than the seed rather than darker,
          because that is the direction with room to move against a dark page. A seed anchored at an
          end uses the ramp&rsquo;s extremes instead — 950 in light and 50 in dark — which is how a
          near-black primary keeps a near-black button in light and a near-white one in dark off a
          single ramp.
        </p>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">The on-colour</h2>
        <p className="docs-section-description">
          <code className="md-inline-code">onPrimary</code> is the text that sits on the fill. It is
          derived too, so a seed override cannot leave pale text on a pale fill. The browser reads
          the fill&rsquo;s own lightness and collapses to near-white or near-black around it:
        </p>
        <CodeBlock>{`oklch(from var(--fill) calc(0.145 + clamp(0, (0.58 - l) * infinity, 1) * 0.84) 0 h)`}</CodeBlock>
        <p className="docs-section-description">
          The <code className="md-inline-code">clamp</code> resolves to exactly 1 or 0, and the calc
          maps that onto zinc-50 or zinc-950 — the values the palette was designed around, since
          pure white on a dark fill glares. The threshold is 0.58 rather than the more obvious 0.65:
          measured across 60 Tailwind seeds, 0.65 hands 13 of them the worse of the two text colours
          and 0.58 only 3.
        </p>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">Using the ramp yourself</h2>
        <p className="docs-section-description">
          Every step ships as a custom property, so app code can reach the user&rsquo;s primary at a
          specific tint. No component reads these — they exist as an escape hatch.
        </p>
        <CodeBlock>{`.callout {
  background: var(--mtx-primary-50);
  border-left: 3px solid var(--mtx-primary-500);
  color: var(--mtx-primary-900);
}`}</CodeBlock>
        <p className="docs-section-description">
          To recolour a theme, override the seed rather than the derived tokens — see{' '}
          <Link href="/guides/theming">Theming</Link>. Derived colours need{' '}
          <code className="md-inline-code">color-mix()</code> and relative colour syntax: Chrome
          119, Safari 16.4, Firefox 128 and up.
        </p>
      </section>
    </article>
  );
}
