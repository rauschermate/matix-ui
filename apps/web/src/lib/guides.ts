import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter, stripFrontmatter } from './get-docs';

export interface Guide {
  slug: string;
  title: string;
  description: string;
  /** Full markdown body of `content.md`, frontmatter stripped. */
  body: string;
}

const GUIDES_ROOT = path.resolve(process.cwd(), 'src/app/guides');

const contentPath = (slug: string) => path.join(GUIDES_ROOT, slug, 'content.md');

export function getGuideSlugs(): string[] {
  return fs.readdirSync(GUIDES_ROOT).filter((name) => fs.existsSync(contentPath(name)));
}

export function getGuide(slug: string): Guide {
  const content = fs.readFileSync(contentPath(slug), 'utf-8');
  const { title = slug, description = '' } = parseFrontmatter(content);
  return { slug, title, description, body: stripFrontmatter(content) };
}
