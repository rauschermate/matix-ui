import 'server-only';
import { getAllDocs } from './get-docs';

export interface SearchEntry {
  title: string;
  description: string;
  url: string;
  section: string;
  keywords?: string;
}

export const STATIC_ENTRIES: SearchEntry[] = [
  {
    title: 'Introduction',
    description: 'What matix/ui is and why we built it',
    url: '/docs/introduction',
    section: 'Getting Started',
  },
  {
    title: 'Installation',
    description: 'Install matix/ui and wire up StyleX',
    url: '/docs/installation',
    section: 'Getting Started',
  },
  {
    title: 'Migrate to matix',
    description:
      'Move an app from shadcn, MUI, Ant Design, Chakra, Mantine, or Tailwind with an agent',
    url: '/docs/migrate',
    section: 'Getting Started',
    keywords:
      'migration migrate skill agent shadcn mui material antd chakra mantine radix heroui bootstrap tailwind emotion styled-components',
  },
  {
    title: 'Color',
    description: 'How a ramp is built from one seed, and which step each token uses',
    url: '/docs/color',
    section: 'Foundation',
    keywords: 'palette ramp scale primary base swatch oklab seed token contrast',
  },
  {
    title: 'Theming',
    description: 'Customize tokens and create your own themes',
    url: '/guides/theming',
    section: 'Guides',
    keywords: 'tokens colors themes dark light',
  },
  {
    title: 'For Platform Teams',
    description: 'Adopt matix/ui as a foundation for internal design systems',
    url: '/guides/for-platform-teams',
    section: 'Guides',
  },
  {
    title: 'Right-to-left',
    description: 'Arabic, Hebrew, and other right-to-left languages',
    url: '/guides/rtl',
    section: 'Guides',
    keywords: 'rtl direction arabic hebrew dir DirectionProvider',
  },
  {
    title: 'Icons',
    description: 'Use your icon library and replace the built-in icons',
    url: '/guides/icons',
    section: 'Guides',
    keywords: 'icon lucide heroicons phosphor svg chevron stroke custom',
  },
  {
    title: 'AI chat',
    description: 'Build a chat screen from the AI Elements and connect it to a chat backend',
    url: '/guides/ai-chat',
    section: 'Guides',
    keywords: 'ai chat llm assistant useChat sdk stream markdown model selector reasoning tool',
  },
  {
    title: 'Performance',
    description: 'Bundle size, runtime cost, and optimization patterns',
    url: '/guides/performance',
    section: 'Guides',
    keywords: 'bundle size speed',
  },
  {
    title: 'Tokens',
    description: 'All design tokens — colors, spacing, radii, typography, shadows, motion, z-index',
    url: '/tokens',
    section: 'Reference',
    keywords: 'palette tokens colors spacing radii typography shadows motion z-index',
  },
  {
    title: 'Customize',
    description: 'Interactive theme builder',
    url: '/customize',
    section: 'Reference',
    keywords: 'theme builder playground',
  },
  {
    title: 'Blocks',
    description: 'Copy-pasteable page sections and layouts',
    url: '/blocks',
    section: 'Blocks',
  },
  {
    title: 'Top Nav Blocks',
    description: 'Header and top navigation patterns',
    url: '/blocks#top-nav-app',
    section: 'Blocks',
    keywords: 'header navigation navbar',
  },
  {
    title: 'App Shell Blocks',
    description: 'Dashboard with a collapsible sidebar, charts, and a table',
    url: '/blocks#app-shell',
    section: 'Blocks',
    keywords: 'sidebar app shell layout rail drawer dashboard chart table',
  },
  {
    title: 'AI Chat Block',
    description: 'A chat screen with a streamed reply, reasoning, a tool call, and sources',
    url: '/blocks#ai-chat',
    section: 'Blocks',
    keywords: 'ai chat assistant conversation llm prompt stream reasoning tool sources model',
  },
  {
    title: 'Left Nav Blocks',
    description: 'Sidebar and left rail navigation patterns',
    url: '/blocks#sidebar-sectioned',
    section: 'Blocks',
    keywords: 'sidebar rail navigation',
  },
];

export function getSearchIndex(): SearchEntry[] {
  const componentEntries: SearchEntry[] = getAllDocs().map((doc) => ({
    title: doc.title,
    description: doc.description,
    url: `/docs/${doc.slug}`,
    section: 'Components',
    keywords: doc.slug,
  }));

  return [...STATIC_ENTRIES, ...componentEntries];
}
