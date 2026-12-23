const REPO = 'rauschermate/matix-ui';
export const SKILL_DIR = `https://github.com/${REPO}/tree/master/skills/matix-migrate`;
const SKILL_RAW = `https://raw.githubusercontent.com/${REPO}/master/skills/matix-migrate`;
export const installCmd = `npx skills add ${REPO} --skill matix-migrate`;

// One prompt shape for every source system. The system line is the only difference,
// so the agent lands on the right reference file without a detour.
export function buildPrompt(system?: { name: string; guide: string }) {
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

export const SOURCE_SYSTEMS = [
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

export const generalPrompt = buildPrompt();

export const tryOnePrompt = buildPrompt()
  .replace(
    '- Look and feel: [keep my current look | adopt the matix Swiss / Modern / Liquid Glass / Skeuomorphic / Claymorphic theme | configure Swiss with primary #..., radius ...px, density ...]',
    '- Look and feel: keep my current look',
  )
  .replace(
    '- Scope: [whole codebase | only <folders or features> | one component first: Button]',
    '- Scope: one component first: Button. Migrate every Button, then stop and report.',
  );

export const pageMarkdown = [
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
