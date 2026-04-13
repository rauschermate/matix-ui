import type { Metadata } from 'next';
import { ColorsPage } from './colors-page';

export const metadata: Metadata = {
  title: 'Colors — matix/ui',
  description: 'The default color palette used across matix/ui components.',
};

export default function Page() {
  return <ColorsPage />;
}
