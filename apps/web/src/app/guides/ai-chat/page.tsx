import { GuidePage, guideMetadata } from '@/components/guide-page';
import { StreamedCodeDemo } from './streamed-code-demo';

export const metadata = guideMetadata('ai-chat');

export default function AiChatGuidePage() {
  return <GuidePage slug="ai-chat" demos={{ 'streamed-code': StreamedCodeDemo }} />;
}
