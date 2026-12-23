import { GuidePage, guideMetadata } from '@/components/guide-page';
import { RtlDemo } from './rtl-demo';

export const metadata = guideMetadata('rtl');

export default function RtlGuidePage() {
  return <GuidePage slug="rtl" demos={{ rtl: RtlDemo }} />;
}
