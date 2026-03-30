import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { globSync } from 'glob';
import matter from 'gray-matter';

const blogDir = join(process.cwd(), 'content', 'blog');
const pagesDir = join(process.cwd(), 'src', 'pages');

interface LintResult {
  file: string;
  line: number;
  level: 'error' | 'warning';
  message: string;
}

const results: LintResult[] = [];

// -- Gather known routes for link validation -----

function getStaticPages(): Set<string> {
  const pages = new Set<string>();

  function scanPages(dir: string, prefix: string) {
    if (!existsSync(dir)) return;
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        // Skip dynamic route directories
        if (entry.name.startsWith('[')) continue;
        scanPages(join(dir, entry.name), `${prefix}/${entry.name}`);
      } else if (entry.isFile()) {
        const name = entry.name
          .replace(/\.astro$/, '')
          .replace(/\.ts$/, '')
          .replace(/\.md$/, '')
          .replace(/\.mdx$/, '');
        if (name === 'index') {
          pages.add(prefix || '/');
        } else if (!name.startsWith('[')) {
          pages.add(`${prefix}/${name}`);
        }
      }
    }
  }

  scanPages(pagesDir, '');
  return pages;
}

interface BlogSlugInfo {
  slug: string;
  publishDate?: Date;
}

function getBlogSlugMap(): Map<string, BlogSlugInfo> {
  const slugMap = new Map<string, BlogSlugInfo>();
  const files = globSync('**/*.mdx', { cwd: blogDir });
  for (const file of files) {
    const fullPath = join(blogDir, file);
    const content = readFileSync(fullPath, 'utf-8');
    try {
      const { data } = matter(content);
      if (data.published) {
        const slug = file.replace(/\.mdx$/, '');
        slugMap.set(slug, {
          slug,
          publishDate: data.publishDate ? new Date(data.publishDate) : undefined,
        });
      }
    } catch {
      // Skip malformed frontmatter -- caught separately
    }
  }
  return slugMap;
}

/** Convenience wrapper for backward-compatible slug checks */
function getBlogSlugs(): Set<string> {
  return new Set(getBlogSlugMap().keys());
}

function getPublishedTags(): Set<string> {
  const tags = new Set<string>();
  const files = globSync('**/*.mdx', { cwd: blogDir });
  for (const file of files) {
    const fullPath = join(blogDir, file);
    const content = readFileSync(fullPath, 'utf-8');
    try {
      const { data } = matter(content);
      if (data.published && Array.isArray(data.tags)) {
        for (const tag of data.tags) {
          tags.add(String(tag));
        }
      }
    } catch {
      // Skip malformed frontmatter
    }
  }
  return tags;
}

function getPublishedSeries(): Set<string> {
  const series = new Set<string>();
  const files = globSync('**/*.mdx', { cwd: blogDir });
  for (const file of files) {
    const fullPath = join(blogDir, file);
    const content = readFileSync(fullPath, 'utf-8');
    try {
      const { data } = matter(content);
      if (data.published && data.series) {
        series.add(String(data.series));
      }
    } catch {
      // Skip malformed frontmatter
    }
  }
  return series;
}

const staticPages = getStaticPages();
const blogSlugMap = getBlogSlugMap();
const blogSlugs = new Set(blogSlugMap.keys());
const publishedTags = getPublishedTags();
const publishedSeries = getPublishedSeries();

function isValidInternalLink(href: string): boolean {
  // Normalize: remove trailing slash, query string, hash
  const clean =
    href
      .split('?')[0]
      .split('#')[0]
      .replace(/\/$/, '') || '/';

  // Check static pages
  if (staticPages.has(clean)) return true;

  // Check blog posts: /blog/{slug}
  const blogMatch = clean.match(/^\/blog\/(.+)$/);
  if (blogMatch) {
    const slug = blogMatch[1];
    // Pagination pages: validate page number is in valid range
    if (slug.startsWith('page/')) {
      const pageNum = parseInt(slug.replace('page/', ''), 10);
      const maxPage = Math.ceil(blogSlugs.size / 10);
      return !isNaN(pageNum) && pageNum >= 2 && pageNum <= maxPage;
    }
    // Series pages
    if (slug.startsWith('series/')) {
      const seriesName = slug.replace('series/', '');
      return publishedSeries.has(seriesName);
    }
    return blogSlugs.has(slug);
  }

  // Check tag pages: /tags/{tag}
  const tagMatch = clean.match(/^\/tags\/(.+)$/);
  if (tagMatch) {
    return publishedTags.has(tagMatch[1]);
  }

  // Check project pages: /projects/{slug}
  const projectMatch = clean.match(/^\/projects\/(.+)$/);
  if (projectMatch) {
    const projectDir = join(process.cwd(), 'content', 'projects');
    const projectFiles = globSync('**/*.mdx', { cwd: projectDir });
    const projectSlugs = new Set(
      projectFiles.map((f) => f.replace(/\.mdx$/, ''))
    );
    return projectSlugs.has(projectMatch[1]);
  }

  // Known routes that are dynamic but valid
  if (clean === '/rss.xml') return true;

  return false;
}

// -- Lint each MDX file ---------------------------

const REQUIRED_FIELDS = ['title', 'date', 'excerpt', 'tags'];

const files = globSync('**/*.mdx', { cwd: blogDir });

if (files.length === 0) {
  console.log('No content files to lint.');
  process.exit(0);
}

for (const file of files) {
  const fullPath = join(blogDir, file);
  const relPath = relative(process.cwd(), fullPath);
  const content = readFileSync(fullPath, 'utf-8');
  const lines = content.split('\n');

  // Parse frontmatter
  let data: Record<string, unknown>;
  try {
    const parsed = matter(content);
    data = parsed.data;
  } catch (err) {
    results.push({
      file: relPath,
      line: 1,
      level: 'error',
      message: `Failed to parse frontmatter: ${err instanceof Error ? err.message : String(err)}`,
    });
    continue;
  }

  // AC-27: Required frontmatter fields
  for (const field of REQUIRED_FIELDS) {
    if (
      data[field] === undefined ||
      data[field] === null ||
      data[field] === ''
    ) {
      results.push({
        file: relPath,
        line: 1,
        level: 'error',
        message: `Missing required frontmatter field: ${field}`,
      });
    }
  }

  // Find where frontmatter ends
  let frontmatterEnd = 0;
  if (lines[0] === '---') {
    for (let i = 1; i < lines.length; i++) {
      if (lines[i] === '---') {
        frontmatterEnd = i;
        break;
      }
    }
  }

  // AC-28: Image alt text validation (body only)
  for (let i = frontmatterEnd + 1; i < lines.length; i++) {
    const line = lines[i];
    // Markdown image without alt: ![](url) or ![ ](url)
    if (/!\[\s*\]\(/.test(line)) {
      results.push({
        file: relPath,
        line: i + 1,
        level: 'warning',
        message: 'Image missing alt text',
      });
    }
    // HTML img without alt
    if (/<img\s/i.test(line) && !line.includes('alt=')) {
      results.push({
        file: relPath,
        line: i + 1,
        level: 'warning',
        message: '<img> tag missing alt attribute',
      });
    }
  }

  // AC-29: Internal link validation (body only)
  for (let i = frontmatterEnd + 1; i < lines.length; i++) {
    const line = lines[i];

    // Match markdown links [text](href) and HTML href="..."
    const mdLinkRegex = /\[([^\]]*)\]\(([^)]+)\)/g;
    const htmlHrefRegex = /href=["']([^"']+)["']/g;

    let match: RegExpExecArray | null;

    function checkLink(href: string, lineNum: number) {
      if (!href.startsWith('/')) return;
      if (!isValidInternalLink(href)) {
        results.push({
          file: relPath,
          line: lineNum,
          level: 'error',
          message: `Broken internal link: ${href}`,
        });
        return;
      }
      // Warn if linking to a scheduled (future publishDate) post
      const blogLinkMatch = href.split('?')[0].split('#')[0].replace(/\/$/, '').match(/^\/blog\/(.+)$/);
      if (blogLinkMatch) {
        const targetSlug = blogLinkMatch[1];
        const info = blogSlugMap.get(targetSlug);
        if (info?.publishDate && info.publishDate > new Date()) {
          results.push({
            file: relPath,
            line: lineNum,
            level: 'warning',
            message: `Link to scheduled post '${href}' -- post not visible until ${info.publishDate.toISOString().slice(0, 10)}`,
          });
        }
      }
    }

    while ((match = mdLinkRegex.exec(line)) !== null) {
      checkLink(match[2], i + 1);
    }

    while ((match = htmlHrefRegex.exec(line)) !== null) {
      checkLink(match[1], i + 1);
    }
  }
}

// -- Report results -------------------------------

const errors = results.filter((r) => r.level === 'error');
const warnings = results.filter((r) => r.level === 'warning');

if (results.length === 0) {
  console.log(
    `lint:content: ${files.length} files checked, all clean.`
  );
  process.exit(0);
}

for (const result of results) {
  const prefix = result.level === 'error' ? 'ERROR' : 'WARN';
  console.log(
    `${prefix}: ${result.file}:${result.line} -- ${result.message}`
  );
}

console.log(
  `\nlint:content: ${errors.length} error(s), ${warnings.length} warning(s) in ${files.length} file(s)`
);

// AC-30: Non-zero exit on errors (warnings alone are OK)
if (errors.length > 0) {
  process.exit(1);
}
