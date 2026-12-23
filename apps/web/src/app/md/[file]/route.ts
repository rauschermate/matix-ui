import { getDocMarkdown, getMarkdownSlugs } from '@/lib/docs-markdown';

// Next.js cannot serve `/docs/<slug>.md` next to the `/docs/[slug]` page, so
// the files build here and scripts/place-markdown.mjs moves them to `/docs`.
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return getMarkdownSlugs().map((slug) => ({ file: `${slug}.md` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  return new Response(getDocMarkdown(file.replace(/\.md$/, '')), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
