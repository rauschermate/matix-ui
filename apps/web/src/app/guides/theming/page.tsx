import { GuidePage, guideMetadata } from '@/components/guide-page';
import { AppearanceDemo } from './appearance-demo';
import { DynamicSxDemo } from './dynamic-sx-demo';

export const metadata = guideMetadata('theming');

export default function ThemingPage() {
  return (
    <GuidePage slug="theming" demos={{ 'dynamic-sx': DynamicSxDemo, appearance: AppearanceDemo }} />
  );
}
