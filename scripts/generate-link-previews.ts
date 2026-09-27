import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { globSync } from 'glob';
import matter from 'gray-matter';

interface PreviewData {
  title: string;
  excerpt: string;
}

const blogDir = join(process.cwd(), 'content', 'blog');
const outputPath = join(process.cwd(), 'public', 'link-previews.json');

const manifest: Record<string, PreviewData> = {};

// Recursive glob to match Astro's glob({ pattern: '**/*.mdx' }) behavior
const files = globSync('**/*.mdx', { cwd: blogDir });

for (const file of files) {
  const fullPath = join(blogDir, file);
  const content = readFileSync(fullPath, 'utf-8');
  const { data } = matter(content);

  if (!data.published || data.draft || !data.title) continue;

  // Derive slug from path to match Astro content collection IDs
  const slug = file.replace(/\.mdx$/, '');
  manifest[slug] = {
    title: String(data.title),
    excerpt: String(data.excerpt ?? '').slice(0, 120),
  };
}

writeFileSync(outputPath, JSON.stringify(manifest, null, 2));
console.log(`Link previews: ${Object.keys(manifest).length} entries → ${outputPath}`);
