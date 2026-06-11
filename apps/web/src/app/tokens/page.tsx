import type { Metadata } from 'next';
import { TokensPage } from './tokens-page';

export const metadata: Metadata = {
  title: 'Tokens — matix/ui',
  description:
    'All design tokens — colors, spacing, radii, typography, shadows, motion, z-index — visualised with live previews for the active theme.',
};

export default function Page() {
  return <TokensPage />;
}
