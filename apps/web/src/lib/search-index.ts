import 'server-only';
import { getAllDocs } from './get-docs';

export interface SearchEntry {
  title: string;
  description: string;
  url: string;
  section: string;
  keywords?: string;
}

const STATIC_ENTRIES: SearchEntry[] = [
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
    url: '/blocks/top-nav',
    section: 'Blocks',
    keywords: 'header navigation navbar',
  },
  {
    title: 'Left Nav Blocks',
    description: 'Sidebar and left rail navigation patterns',
    url: '/blocks/left-nav',
    section: 'Blocks',
    keywords: 'sidebar rail navigation',
  },
  {
    title: 'Examples',
    description: 'Full application examples built with matix/ui',
    url: '/examples',
    section: 'Examples',
  },
  {
    title: 'Dashboard Example',
    description: 'Analytics dashboard with charts and tables',
    url: '/examples/dashboard',
    section: 'Examples',
  },
  {
    title: 'Authentication Example',
    description: 'Sign in and sign up flows',
    url: '/examples/authentication',
    section: 'Examples',
    keywords: 'login signup auth',
  },
  {
    title: 'Settings Example',
    description: 'User settings and preferences page',
    url: '/examples/settings',
    section: 'Examples',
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
