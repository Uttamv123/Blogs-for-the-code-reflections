import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import remarkHtml from 'remark-html';

const BLOGS_DIR = path.join(process.cwd(), 'content', 'blogs', 'ai-automation');

/**
 * Returns all blog slugs for static generation.
 */
export function getAllSlugs() {
  const entries = fs.readdirSync(BLOGS_DIR, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

/**
 * Reads, parses, and renders a single blog post by slug.
 * Returns { frontmatter, contentHtml } or null if not found.
 */
export async function getBlogPost(slug) {
  const filePath = path.join(BLOGS_DIR, slug, 'index.md');

  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, 'utf-8');
  const { data: frontmatter, content } = matter(raw);

  const processed = await remark().use(remarkHtml, { sanitize: false }).process(content);
  const contentHtml = processed.toString();

  return { frontmatter, contentHtml };
}
