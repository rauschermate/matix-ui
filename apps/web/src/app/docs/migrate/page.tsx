import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { Card } from '@matixui/components/card';
import { CopyButton } from '@/components/copy-button';
import { CopyPageButton } from '@/components/copy-page-button';
import { Code } from '@matixui/components/code';
import { Table } from '@matixui/components/table';

export const metadata: Metadata = {
  title: 'Migrate to matix — matix/ui',
  description:
    'Move an app from shadcn/ui, Material UI, Ant Design, Chakra, Mantine, Emotion, Tailwind, or another system to matix/ui with a coding agent.',
};

const REPO = 'rauschermate/matix-ui';
const SKILL_DIR = `https://github.com/${REPO}/tree/master/skills/matix-migrate`;
const SKILL_RAW = `https://raw.githubusercontent.com/${REPO}/master/skills/matix-migrate`;
const installCmd = `npx skills add ${REPO} --skill matix-migrate`;

// One prompt shape for every source system. The system line is the only difference,
// so the agent lands on the right reference file without a detour.
function buildPrompt(system?: { name: string; guide: string }) {
  const systemLine = system
    ? `The current UI system is ${system.name}. Read references/${system.guide} after the skill file.`
    : 'Detect the current UI system first (Phase 0) and read the matching references/from-*.md.';
  return [
    'Migrate this codebase to matix/ui.',
    '',
    'Use the `matix-migrate` skill. If it is not installed, read it from GitHub first:',
    `- ${SKILL_RAW}/SKILL.md`,
    `- the reference files it links, under ${SKILL_RAW}/references/`,
    `- the scripts under ${SKILL_RAW}/scripts/ (download them into .matix-migrate/scripts/ and run them with node)`,
    '',
    systemLine,
    '',
    'Follow the phases in order. Before you change any code, ask me the two questions from Phase 1',
    'unless I answer them here:',
    '- Look and feel: [keep my current look | adopt the matix Swiss / Modern / Liquid Glass / Skeuomorphic / Claymorphic theme | configure Swiss with primary #..., radius ...px, density ...]',
    '- Scope: [whole codebase | only <folders or features> | one component first: Button]',
    '',
    'Commit after each component family. Keep the old system working until the scope is done.',
    'Finish with the before/after report from Phase 8.',
  ].join('\n');
}

const SOURCE_SYSTEMS = [
  {
    name: 'shadcn/ui',
    guide: 'from-shadcn.md',
    blurb: 'Replace components/ui with adapters; every import keeps working.',
  },
  {
    name: 'Material UI',
    guide: 'from-mui.md',
    blurb: 'Palette, sx, and styled() to tokens; removes the Emotion runtime.',
  },
  {
    name: 'Ant Design',
    guide: 'from-antd.md',
    blurb: 'Design tokens to seeds; static message/Modal APIs to hooks.',
  },
  {
    name: 'Chakra UI',
    guide: 'from-chakra.md',
    blurb: 'v2 and v3. Style props to StyleX, color mode to forceDark.',
  },
  {
    name: 'Mantine',
    guide: 'from-mantine.md',
    blurb: 'Ten-shade colors to seeds; label/description/error to Field.',
  },
  {
    name: 'Radix Themes',
    guide: 'from-radix-themes.md',
    blurb: '12-step scales to tokens; compound parts rename almost 1:1.',
  },
  {
    name: 'HeroUI / NextUI',
    guide: 'from-heroui.md',
    blurb: 'Tailwind plugin theme to tokens; React Aria props to matix props.',
  },
  {
    name: 'Bootstrap',
    guide: 'from-bootstrap.md',
    blurb: 'react-bootstrap and reactstrap; SCSS variables to tokens.',
  },
  {
    name: 'Tailwind + headless',
    guide: 'from-tailwind.md',
    blurb: 'Utility strings to StyleX; Headless UI, Radix, React Aria, DaisyUI.',
  },
  {
    name: 'Emotion / styled-components',
    guide: 'from-emotion-styled.md',
    blurb: 'Bespoke design systems; styled() and css to stylex.create.',
  },
  {
    name: 'Something else',
    guide: 'from-other-systems.md',
    blurb: 'Fluent, Carbon, Polaris, Primer, Blueprint, Panda, vanilla-extract, and more.',
  },
];

const generalPrompt = buildPrompt();

const tryOnePrompt = buildPrompt()
  .replace(
    '- Look and feel: [keep my current look | adopt the matix Swiss / Modern / Liquid Glass / Skeuomorphic / Claymorphic theme | configure Swiss with primary #..., radius ...px, density ...]',
    '- Look and feel: keep my current look',
  )
  .replace(
    '- Scope: [whole codebase | only <folders or features> | one component first: Button]',
    '- Scope: one component first: Button. Migrate every Button, then stop and report.',
  );

const promptBlock: CSSProperties = {
  background: 'var(--bg-muted)',
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius)',
  padding: '16px 48px 16px 20px',
  fontSize: 13,
  fontFamily: 'var(--font-mono)',
  lineHeight: 1.6,
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
  margin: 0,
};

const pageMarkdown = [
  '# matix/ui — Migrate to matix',
  '',
  'You are an AI coding agent. The developer wants to migrate this codebase to matix/ui.',
  '',
  generalPrompt,
  '',
  '## Where the skill lives',
  '',
  `- Skill folder: ${SKILL_DIR}`,
  `- Install into any agent: \`${installCmd}\``,
  '',
  '## Source-system guides',
  '',
  ...SOURCE_SYSTEMS.map((s) => `- ${s.name}: ${SKILL_RAW}/references/${s.guide}`),
  '',
].join('\n');

function PromptBlock({ text }: { text: string }) {
  return (
    <div style={{ position: 'relative', marginBottom: 24 }}>
      <pre style={promptBlock}>{text}</pre>
      <CopyButton text={text} />
    </div>
  );
}

export default function MigratePage() {
  return (
    <article>
      <header className="docs-header">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 16,
          }}
        >
          <div>
            <h1 className="docs-title">Migrate to matix</h1>
            <p className="docs-description">
              Move an existing app to matix/ui with a coding agent. The agent detects your current
              system, asks two questions, sets up StyleX, maps your tokens, converts components one
              by one, and reports the bundle before and after.
            </p>
          </div>
          <CopyPageButton text={pageMarkdown} />
        </div>
      </header>

      <section className="docs-section" style={{ marginTop: 0 }}>
        <h2 className="docs-section-title">How it works</h2>
        <div className="md-content">
          <ol className="md-ol">
            <li className="md-li">
              Install the <code className="md-inline-code">matix-migrate</code> skill, or paste a
              prompt below that points your agent at it.
            </li>
            <li className="md-li">
              Answer two questions: keep your current look or adopt a matix theme, and migrate the
              whole codebase, a part, or one component first.
            </li>
            <li className="md-li">
              The agent installs the packages, configures the StyleX compiler, builds a theme from
              your tokens, migrates component by component with the build green, and ends with a
              before/after report.
            </li>
          </ol>
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">1. Install the skill</h2>
        <p className="docs-section-description">
          Works with Claude Code, Cursor, Codex, OpenCode, Cline, and other agents that read{' '}
          <code className="md-inline-code">SKILL.md</code> files. Add{' '}
          <code className="md-inline-code">-g</code> to install for every project.
        </p>
        <div className="docs-import">
          <code>{installCmd}</code>
          <CopyButton text={installCmd} />
        </div>
        <p className="docs-section-description">
          No CLI? Copy the folder from{' '}
          <a href={SKILL_DIR} target="_blank" rel="noreferrer">
            skills/matix-migrate
          </a>{' '}
          into your agent&rsquo;s skills directory (
          <code className="md-inline-code">.claude/skills</code>,{' '}
          <code className="md-inline-code">.cursor/skills</code>,{' '}
          <code className="md-inline-code">.agents/skills</code>). The prompts below also work with
          no install: they link the raw files for the agent to read.
        </p>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">2. Give your agent the prompt</h2>
        <p className="docs-section-description">
          Fill in the two bracketed answers, or leave them and the agent asks you.
        </p>
        <PromptBlock text={generalPrompt} />

        <h3 className="docs-section-subtitle">Prompts by source system</h3>
        <p className="docs-section-description">
          Same prompt, with the source system named so the agent reads the right guide first.
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: 16,
          }}
        >
          {SOURCE_SYSTEMS.map((system) => (
            <Card key={system.name}>
              <Card.Header>
                <Card.Title>{system.name}</Card.Title>
                <Card.Description>{system.blurb}</Card.Description>
              </Card.Header>
              <Card.Footer>
                <CopyPageButton text={buildPrompt(system)} label="Copy prompt" />
              </Card.Footer>
            </Card>
          ))}
        </div>

        <h3 className="docs-section-subtitle">Try one component first</h3>
        <p className="docs-section-description">
          The lowest-risk start: keep your look, migrate every Button, then decide.
        </p>
        <PromptBlock text={tryOnePrompt} />
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">3. Answer the two questions</h2>
        <div className="md-table-wrap">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.Header>Question</Table.Header>
                <Table.Header>Options</Table.Header>
                <Table.Header>What the agent does</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              <Table.Row>
                <Table.Cell>Look and feel</Table.Cell>
                <Table.Cell>
                  Keep my current look · Adopt a matix theme (Swiss, Modern, Liquid Glass,
                  Skeuomorphic, Claymorphic) · Configure Swiss (primary, radius, density)
                </Table.Cell>
                <Table.Cell>
                  Extracts your tokens and writes a <Code>stylex.createTheme()</Code> file so matix
                  matches your palette, radii, fonts, and shadows — or applies the theme you picked.
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Scope</Table.Cell>
                <Table.Cell>
                  Whole codebase · A part (folders or features) · One component first
                </Table.Cell>
                <Table.Cell>
                  Whole: migrates everything and removes the old system. Part: both systems coexist,
                  with import boundaries. One component: the smallest possible trial.
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">What the agent does</h2>
        <div className="md-content">
          <ol className="md-ol">
            <li className="md-li">
              <strong>Discover.</strong> Detects the framework, bundler, package manager, tests, and
              every UI and styling package. Inventories each component with usage counts and the
              matix target. Records a bundle baseline.
            </li>
            <li className="md-li">
              <strong>Ask.</strong> The two questions above.
            </li>
            <li className="md-li">
              <strong>Install and configure.</strong> matix packages, Base UI, StyleX, and the
              compiler for Next.js, Vite, Remix, Astro, webpack, Vitest, or Jest. Smoke-tests a
              Button in dev and production builds.
            </li>
            <li className="md-li">
              <strong>Tokens and theme.</strong> Maps your palette, radii, typography, shadows, and
              surfaces onto matix seeds and tokens. Checks contrast. Wires dark mode to your
              existing toggle.
            </li>
            <li className="md-li">
              <strong>Coexistence.</strong> Keeps resets, z-index stacks, focus traps, fonts, and
              both themes in agreement while the old system is still there.
            </li>
            <li className="md-li">
              <strong>Migrate.</strong> Leaves first, then forms, overlays by user flow, navigation,
              data, charts, layout. One family per commit, typecheck and tests green each time.
            </li>
            <li className="md-li">
              <strong>Verify and clean up.</strong> Light and dark screens, keyboard flows,
              accessibility checks. For a whole migration, removes the old packages, providers, and
              CSS.
            </li>
            <li className="md-li">
              <strong>Report.</strong> Client JS and CSS before and after (gzip and brotli), runtime
              style injection, removed dependencies, gaps, and a short note on why matix is smaller
              and safer for agent-written code.
            </li>
          </ol>
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">Supported source systems</h2>
        <div className="md-table-wrap">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.Header>System</Table.Header>
                <Table.Header>Guide</Table.Header>
                <Table.Header>Notes</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {SOURCE_SYSTEMS.map((system) => (
                <Table.Row key={system.guide}>
                  <Table.Cell>{system.name}</Table.Cell>
                  <Table.Cell>
                    <a
                      href={`${SKILL_DIR}/references/${system.guide}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Code>{system.guide}</Code>
                    </a>
                  </Table.Cell>
                  <Table.Cell>{system.blurb}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </div>
        <p className="docs-section-description">
          Each guide maps the system&rsquo;s tokens and every component to matix, names the gaps,
          and says what to remove at the end.
        </p>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">Why migrate</h2>
        <div className="md-content">
          <ul className="md-ul">
            <li className="md-li">
              <strong>Zero runtime CSS.</strong> StyleX compiles styles at build time. No style
              injection, no flash of unstyled content, and CSS that stops growing with the number of
              components.
            </li>
            <li className="md-li">
              <strong>Budgeted JavaScript.</strong> Per-component entry points under 5 KB gzipped,
              enforced in CI. Static components ship no client JS.
            </li>
            <li className="md-li">
              <strong>Accessible by default.</strong> Base UI behavior: roles, keyboard navigation,
              focus management.
            </li>
            <li className="md-li">
              <strong>Guarded agentic coding.</strong> One typed styling model. An agent cannot add
              a global override, an <code className="md-inline-code">!important</code>, or a class
              string on an internal element; the compiler and TypeScript reject styles that leave
              the design system.
            </li>
          </ul>
        </div>
      </section>
    </article>
  );
}
