import { getGuideMarkdown } from '@/lib/docs-markdown';
import { getGuideSlugs } from '@/lib/guides';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return getGuideSlugs().map((slug) => ({ file: `${slug}.md` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  return new Response(getGuideMarkdown(file.replace(/\.md$/, '')), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
