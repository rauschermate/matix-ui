import type { Metadata } from 'next';
import { CustomizePage } from './customize-page';

export const metadata: Metadata = {
  title: 'Customize — matix/ui',
  description: 'Customize the design tokens to match your brand.',
};

export default function Page() {
  return <CustomizePage />;
}
