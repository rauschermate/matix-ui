import type { MetadataRoute } from 'next';
import { getSearchIndex } from '@/lib/search-index';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = getSearchIndex().filter((entry) => !entry.url.includes('#'));
  return [{ url: SITE_URL }, ...pages.map((entry) => ({ url: `${SITE_URL}${entry.url}` }))];
}
