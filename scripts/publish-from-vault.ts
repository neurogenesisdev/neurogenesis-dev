import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, basename, resolve, extname } from 'node:path';
import { globSync } from 'glob';
import matter from 'gray-matter';
import { z } from 'zod';

// ── Types ──────────────────────────────────────────

interface VaultConfig {
  vaultPath: string;
  publishPath: string;
  attachmentsPath: string;
}

interface ConversionResult {
  slug: string;
  status: 'added' | 'updated' | 'skipped';
  reason?: string;
}

// ── CLI Argument Parsing ───────────────────────────

function parseArgs(): { vaultPath: string | null; force: boolean } {
  const args = process.argv.slice(2);
  let vaultPath: string | null = null;
  let force = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--vault' && args[i + 1]) {
      vaultPath = args[i + 1];
      i++;
    } else if (args[i] === '--force') {
      force = true;
    }
  }

  return { vaultPath, force };
}

// ── Config Loading ─────────────────────────────────

function loadConfig(cliVaultPath: string | null): VaultConfig {
  const configPath = join(process.cwd(), '.vault-config.json');

  // Defaults
  let config: VaultConfig = {
    vaultPath: '',
    publishPath: 'publish/blog',
    attachmentsPath: 'Attachments',
  };

  // Try loading .vault-config.json
  if (existsSync(configPath)) {
    try {
      const raw = readFileSync(configPath, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<VaultConfig>;
      config = { ...config, ...parsed };
    } catch (err) {
      console.error(`Error parsing .vault-config.json: ${err instanceof Error ? err.message : String(err)}`);
      process.exit(1);
    }
  }

  // CLI --vault flag overrides config file
  if (cliVaultPath) {
    config.vaultPath = cliVaultPath;
  }

  if (!config.vaultPath) {
    console.error(
      'Error: No vault path configured.\n\n' +
      'Options:\n' +
      '  1. Create .vault-config.json with { "vaultPath": "/path/to/vault" }\n' +
      '  2. Pass --vault /path/to/vault as a CLI argument\n\n' +
      'Example .vault-config.json:\n' +
      '  {\n' +
      '    "vaultPath": "/home/user/my-vault",\n' +
      '    "publishPath": "publish/blog",\n' +
      '    "attachmentsPath": "Attachments"\n' +
      '  }'
    );
    process.exit(1);
  }

  return config;
}

// ── Frontmatter Validation ─────────────────────────
// Uses the same Zod schema as src/content.config.ts to ensure
// converted MDX never violates the collection contract.

const blogFrontmatterSchema = z.object({
  title: z.string(),
  date: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  excerpt: z.string(),
  tags: z.array(z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)).min(1),
  published: z.boolean().default(false),
  cover: z.string().optional(),
  math: z.boolean().default(false),
  mermaid: z.boolean().default(false),
  series: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).optional(),
  seriesOrder: z.number().int().positive().optional(),
  publishDate: z.coerce.date().optional(),
}).refine(
  (data) => !data.updatedDate || data.updatedDate >= data.date,
  { message: 'updatedDate must not be before date', path: ['updatedDate'] }
).refine(
  (data) => {
    const hasSeries = data.series !== undefined;
    const hasOrder = data.seriesOrder !== undefined;
    return hasSeries === hasOrder;
  },
  { message: 'series and seriesOrder must both be present or both absent', path: ['series'] }
).refine(
  (data) => !data.publishDate || data.publishDate >= data.date,
  { message: 'publishDate must not be before date', path: ['publishDate'] }
);

function validateFrontmatter(data: Record<string, unknown>): string[] {
  const result = blogFrontmatterSchema.safeParse(data);
  if (result.success) return [];
  return result.error.issues.map(
    (issue) => `${issue.path.join('.')}: ${issue.message}`
  );
}

// ── Slug Utilities ─────────────────────────────────

function fileToSlug(filePath: string): string {
  return basename(filePath, '.md')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function sanitizeImageSlug(slug: string): string {
  return slug
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ── Obsidian Syntax Transformers ───────────────────

/**
 * Strip Obsidian comments: %%...%%
 * Handles both inline and multi-line comments.
 * AC-14
 */
function stripComments(content: string): string {
  return content.replace(/%%[\s\S]*?%%/g, '');
}

/**
 * Transform wikilinks to plain text.
 * [[Page Name]] → Page Name
 * [[Page Name|display]] → display
 * AC-11
 */
function transformWikilinks(content: string): string {
  // Match wikilinks but NOT image embeds (![[...)
  return content.replace(/(?<!!)\[\[([^\]]+)\]\]/g, (_match, inner: string) => {
    const pipeIndex = inner.indexOf('|');
    if (pipeIndex !== -1) {
      return inner.slice(pipeIndex + 1).trim();
    }
    return inner.trim();
  });
}

/**
 * Transform Obsidian callouts to Astro Callout components.
 * > [!type] Title
 * > Content
 * → <Callout type="type">
 *   **Title**
 *   Content
 *   </Callout>
 *
 * Supported types: tip, warning, info, note. Unknown → note.
 * AC-12
 */
function transformCallouts(content: string): string {
  const SUPPORTED_TYPES = new Set(['tip', 'warning', 'info', 'note']);

  const calloutRegex = /^> \[!(\w+)\](?: (.+))?\n((?:> .*(?:\n|$))*)/gm;

  return content.replace(calloutRegex, (_match, rawType: string, title: string | undefined, body: string) => {
    const type = SUPPORTED_TYPES.has(rawType.toLowerCase()) ? rawType.toLowerCase() : 'note';

    const bodyLines = body
      .split('\n')
      .map((line) => line.replace(/^> ?/, ''))
      .filter((line, idx, arr) => {
        if (idx === arr.length - 1 && line.trim() === '') return false;
        return true;
      })
      .join('\n')
      .trim();

    let inner = '';
    if (title && title.trim()) {
      inner += `**${title.trim()}**\n`;
    }
    if (bodyLines) {
      inner += bodyLines;
    }

    return `<Callout type="${type}">\n${inner}\n</Callout>\n`;
  });
}

/**
 * Transform ==highlighted text== to <mark>highlighted text</mark>.
 * AC-13
 */
function transformHighlights(content: string): string {
  return content.replace(/==(.*?)==/g, '<mark>$1</mark>');
}

/**
 * Strip #inline-tags (not inside code blocks or headings).
 * AC-15
 */
function stripInlineTags(content: string): string {
  const lines = content.split('\n');
  let inCodeBlock = false;
  const result: string[] = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      result.push(line);
      continue;
    }

    if (inCodeBlock || line.match(/^#{1,6}\s/)) {
      result.push(line);
      continue;
    }

    // Split on inline code spans to preserve them
    const parts = line.split(/(`[^`]+`)/);
    const transformed = parts.map((part, idx) => {
      if (idx % 2 === 1) return part;
      return part.replace(/(?<=[^\w&[])#[a-zA-Z][\w-]*/g, '').replace(/^#[a-zA-Z][\w-]*/g, '');
    });
    result.push(transformed.join(''));
  }

  return result.join('\n');
}

/**
 * Transform image embeds: ![[image.png]] → ![](/images/{slug}/image.png)
 * Also handles ![[image.png|alt text]] → ![alt text](/images/{slug}/image.png)
 *
 * Validates source path is within attachments directory.
 * Copies image to public/images/{slug}/.
 * AC-16
 */
function transformImageEmbeds(
  content: string,
  slug: string,
  vaultPath: string,
  attachmentsPath: string,
  warnings: string[]
): string {
  const imageExtensions = new Set(['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.avif']);

  return content.replace(/!\[\[([^\]]+)\]\]/g, (_match, inner: string) => {
    const pipeIndex = inner.indexOf('|');
    let imageName: string;
    let altText: string;

    if (pipeIndex !== -1) {
      imageName = inner.slice(0, pipeIndex).trim();
      altText = inner.slice(pipeIndex + 1).trim();
    } else {
      imageName = inner.trim();
      altText = '';
    }

    const ext = extname(imageName).toLowerCase();
    if (!imageExtensions.has(ext)) {
      return altText || imageName;
    }

    // Security: reject path traversal
    if (imageName.includes('..') || imageName.startsWith('/')) {
      warnings.push(`Rejected image embed with path traversal: ${imageName}`);
      return `![${altText || imageName}]()`;
    }

    const attachmentsDir = join(vaultPath, attachmentsPath);
    const sourcePath = join(attachmentsDir, imageName);

    const resolvedSource = resolve(sourcePath);
    const resolvedAttachments = resolve(attachmentsDir);
    if (!resolvedSource.startsWith(resolvedAttachments)) {
      warnings.push(`Image source resolves outside attachments directory: ${imageName}`);
      return `![${altText || imageName}]()`;
    }

    if (!existsSync(resolvedSource)) {
      warnings.push(`Image file not found: ${imageName} (looked in ${attachmentsDir})`);
      return `![${altText || imageName}]()`;
    }

    const safeSlug = sanitizeImageSlug(slug);
    const destDir = join(process.cwd(), 'public', 'images', safeSlug);
    const destPath = join(destDir, basename(imageName));

    if (!existsSync(destDir)) {
      mkdirSync(destDir, { recursive: true });
    }
    copyFileSync(resolvedSource, destPath);

    return `![${altText}](/images/${safeSlug}/${basename(imageName)})`;
  });
}

/**
 * Auto-detect mermaid and math content blocks.
 * Sets frontmatter flags if content contains the relevant syntax.
 * AC-17
 */
function autoDetectFlags(content: string, data: Record<string, unknown>): void {
  if (/```mermaid\b/m.test(content) && data.mermaid === undefined) {
    data.mermaid = true;
  }

  const hasMath = /\$\$[\s\S]+?\$\$/m.test(content) || /(?<!\$)\$(?!\$)(?!\s)(.+?)(?<!\s)\$(?!\$)/m.test(content);
  if (hasMath && data.math === undefined) {
    data.math = true;
  }
}

// ── Main Conversion Pipeline ───────────────────────

function applyTransforms(
  content: string,
  slug: string,
  vaultPath: string,
  attachmentsPath: string,
  warnings: string[]
): string {
  let result = content;
  result = stripComments(result);
  result = transformCallouts(result);
  result = transformWikilinks(result);
  result = transformHighlights(result);
  result = stripInlineTags(result);
  result = transformImageEmbeds(result, slug, vaultPath, attachmentsPath, warnings);
  return result;
}

function main(): void {
  const { vaultPath: cliVaultPath, force } = parseArgs();
  const config = loadConfig(cliVaultPath);

  const publishDir = join(config.vaultPath, config.publishPath);
  const blogOutputDir = join(process.cwd(), 'content', 'blog');

  if (!existsSync(publishDir)) {
    console.error(`Publish directory not found: ${publishDir}`);
    console.error(`Ensure your vault has a "${config.publishPath}" directory.`);
    process.exit(1);
  }

  const files = globSync('**/*.md', { cwd: publishDir });

  if (files.length === 0) {
    console.log('0 posts found in publish directory. Nothing to do.');
    process.exit(0);
  }

  const results: ConversionResult[] = [];
  const processedSlugs = new Map<string, string>();
  let hasErrors = false;

  const existingPosts = new Set(
    globSync('**/*.mdx', { cwd: blogOutputDir }).map((f) => f.replace(/\.mdx$/, ''))
  );

  for (const file of files) {
    const fullPath = join(publishDir, file);
    const raw = readFileSync(fullPath, 'utf-8');

    let data: Record<string, unknown>;
    let content: string;
    try {
      const parsed = matter(raw);
      data = parsed.data;
      content = parsed.content;
    } catch (err) {
      console.error(`ERROR: ${file} — Failed to parse frontmatter: ${err instanceof Error ? err.message : String(err)}`);
      results.push({ slug: file, status: 'skipped', reason: 'invalid frontmatter' });
      hasErrors = true;
      continue;
    }

    if (!data.published) {
      results.push({ slug: file, status: 'skipped', reason: 'published: false' });
      continue;
    }

    const errors = validateFrontmatter(data);
    if (errors.length > 0) {
      console.error(`ERROR: ${file} — Validation failed:`);
      for (const err of errors) {
        console.error(`  - ${err}`);
      }
      results.push({ slug: file, status: 'skipped', reason: 'validation errors' });
      hasErrors = true;
      continue;
    }

    const slug = fileToSlug(file);
    if (processedSlugs.has(slug)) {
      console.warn(`WARN: ${file} — Slug "${slug}" collides with another vault post (${processedSlugs.get(slug)}). Skipping.`);
      results.push({ slug, status: 'skipped', reason: `slug collision with vault post ${processedSlugs.get(slug)}` });
      continue;
    }
    processedSlugs.set(slug, file);

    if (existingPosts.has(slug) && !force) {
      const existingPath = join(blogOutputDir, `${slug}.mdx`);
      const existingContent = readFileSync(existingPath, 'utf-8');
      if (!existingContent.includes('{/* vault-source */}') && !existingContent.includes('<!-- vault-source -->')) {
        console.warn(`WARN: ${file} — Slug "${slug}" collides with existing manual post. Use --force to overwrite.`);
        results.push({ slug, status: 'skipped', reason: 'slug collision with manual post' });
        continue;
      }
    }

    const warnings: string[] = [];

    autoDetectFlags(content, data);

    const transformed = applyTransforms(content, slug, config.vaultPath, config.attachmentsPath, warnings);

    const frontmatterLines: string[] = [];
    frontmatterLines.push(`title: ${JSON.stringify(String(data.title))}`);

    const date = new Date(data.date as string);
    frontmatterLines.push(`date: ${date.toISOString().slice(0, 10)}`);

    if (data.updatedDate) {
      const updatedDate = new Date(data.updatedDate as string);
      frontmatterLines.push(`updatedDate: ${updatedDate.toISOString().slice(0, 10)}`);
    }

    frontmatterLines.push(`excerpt: ${JSON.stringify(String(data.excerpt))}`);

    const tags = (data.tags as string[]).map((t) => JSON.stringify(t));
    frontmatterLines.push(`tags: [${tags.join(', ')}]`);

    frontmatterLines.push(`published: true`);

    if (data.cover) {
      frontmatterLines.push(`cover: ${JSON.stringify(String(data.cover))}`);
    }
    if (data.math) {
      frontmatterLines.push(`math: true`);
    }
    if (data.mermaid) {
      frontmatterLines.push(`mermaid: true`);
    }
    if (data.series) {
      frontmatterLines.push(`series: ${JSON.stringify(String(data.series))}`);
    }
    if (data.seriesOrder !== undefined) {
      frontmatterLines.push(`seriesOrder: ${Number(data.seriesOrder)}`);
    }
    if (data.publishDate) {
      const publishDate = new Date(data.publishDate as string);
      frontmatterLines.push(`publishDate: ${publishDate.toISOString().slice(0, 10)}`);
    }

    const mdxContent = [
      '---',
      ...frontmatterLines,
      '---',
      '{/* vault-source */}',
      '',
      transformed.trim(),
      '',
    ].join('\n');

    const outputPath = join(blogOutputDir, `${slug}.mdx`);
    const isUpdate = existsSync(outputPath);

    writeFileSync(outputPath, mdxContent);
    results.push({ slug, status: isUpdate ? 'updated' : 'added' });

    for (const w of warnings) {
      console.warn(`WARN: ${file} — ${w}`);
    }
  }

  const added = results.filter((r) => r.status === 'added').length;
  const updated = results.filter((r) => r.status === 'updated').length;
  const skipped = results.filter((r) => r.status === 'skipped');

  console.log('\n--- Publish Summary ---');
  console.log(`Added:   ${added}`);
  console.log(`Updated: ${updated}`);
  console.log(`Skipped: ${skipped.length}`);

  if (skipped.length > 0) {
    for (const s of skipped) {
      console.log(`  - ${s.slug}: ${s.reason}`);
    }
  }

  if (hasErrors) {
    console.error('\nSome posts had errors. Fix the issues above and re-run.');
    process.exit(1);
  }

  console.log(`\nDone. ${added + updated} post(s) written to content/blog/.`);
}

main();
