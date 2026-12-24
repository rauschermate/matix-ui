import { GuidePage, guideMetadata } from '@/components/guide-page';
import { IconsDemo } from './icons-demo';

export const metadata = guideMetadata('icons');

export default function IconsGuidePage() {
  return <GuidePage slug="icons" demos={{ icons: IconsDemo }} />;
}
