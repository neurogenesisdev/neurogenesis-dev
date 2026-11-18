import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { globSync } from 'glob';
import matter from 'gray-matter';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

interface PostMeta {
  title: string;
  excerpt: string;
  cover?: string;
  published?: boolean;
  draft?: boolean;
}

const blogDir = join(process.cwd(), 'content', 'blog');
const outputDir = join(process.cwd(), 'public', 'og');
const manifestPath = join(outputDir, '.manifest.json');
const fontsDir = join(process.cwd(), 'public', 'fonts');

// Satori requires TTF/OTF — uses static Inter TTF (AC-6: self-hosted, no external CDN)
// inter-400.ttf and inter-600.ttf are static weight cuts (not variable font)
const font400Path = join(fontsDir, 'inter-400.ttf');
const font600Path = join(fontsDir, 'inter-600.ttf');

if (!existsSync(font400Path) || !existsSync(font600Path)) {
  console.error(
    'ERROR: Inter TTF fonts not found in public/fonts/ (need inter-400.ttf and inter-600.ttf)'
  );
  process.exit(1);
}

const font400Data = readFileSync(font400Path);
const font600Data = readFileSync(font600Path);

// Ensure output directory exists
if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true });
}

// Load existing manifest for idempotency
let manifest: Record<string, string> = {};
if (existsSync(manifestPath)) {
  manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
}
const newManifest: Record<string, string> = {};

// Part of the cache hash so a template recolour invalidates cached images
const ACCENT = '#5E6AD2';

const files = globSync('**/*.mdx', { cwd: blogDir });

let generated = 0;
let skipped = 0;

for (const file of files) {
  const fullPath = join(blogDir, file);
  const content = readFileSync(fullPath, 'utf-8');
  const { data } = matter(content) as unknown as { data: PostMeta };

  // Only generate for published, non-draft posts without a manual cover (AC-2)
  if (!data.published || data.draft) continue;
  if (data.cover) {
    skipped++;
    continue;
  }

  const slug = file.replace(/\.mdx$/, '');
  const title = String(data.title ?? '').slice(0, 80);
  const excerpt = String(data.excerpt ?? '').slice(0, 120);

  // Hash title+excerpt for idempotency
  const hash = createHash('sha256')
    .update(`${title}|${excerpt}|${ACCENT}`)
    .digest('hex')
    .slice(0, 16);

  if (manifest[slug] === hash && existsSync(join(outputDir, `${slug}.png`))) {
    newManifest[slug] = hash;
    skipped++;
    continue;
  }

  // Satori JSX-like template (AC-4: title, excerpt, branding, dark bg)
  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px',
          backgroundColor: '#09090b',
          color: '#fafafa',
          fontFamily: 'Inter',
        },
        children: [
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      fontSize: title.length > 50 ? '40px' : '48px',
                      fontWeight: 600,
                      lineHeight: 1.2,
                      letterSpacing: '-0.02em',
                      color: '#fafafa',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    },
                    children: title,
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      fontSize: '24px',
                      lineHeight: 1.4,
                      color: '#a1a1aa',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    },
                    children:
                      excerpt +
                      (data.excerpt && data.excerpt.length > 120
                        ? '...'
                        : ''),
                  },
                },
              ],
            },
          },
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: { fontSize: '20px', color: ACCENT },
                    children: 'neurogenesis.dev',
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: { fontSize: '20px', color: '#71717a' },
                    children: 'Luis Gordon',
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: 'Inter',
          data: font400Data,
          weight: 400,
          style: 'normal' as const,
        },
        {
          name: 'Inter',
          data: font600Data,
          weight: 600,
          style: 'normal' as const,
        },
      ],
    }
  );

  // Convert SVG to PNG via resvg
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width' as const, value: 1200 },
  });
  const pngData = resvg.render();
  const pngBuffer = pngData.asPng();

  // Ensure output subdirectory exists (handles nested slugs)
  const slugParts = slug.split('/');
  if (slugParts.length > 1) {
    const subDir = join(outputDir, ...slugParts.slice(0, -1));
    if (!existsSync(subDir)) {
      mkdirSync(subDir, { recursive: true });
    }
  }

  const outputFile = join(outputDir, `${slug}.png`);
  writeFileSync(outputFile, pngBuffer);
  newManifest[slug] = hash;
  generated++;
}

// Remove images of posts that are no longer published (drafted or deleted), so a stale
// public/og/<slug>.png never reaches dist/.
for (const slug of Object.keys(manifest)) {
  if (!(slug in newManifest)) rmSync(join(outputDir, `${slug}.png`), { force: true });
}

// Write updated manifest
writeFileSync(manifestPath, JSON.stringify(newManifest, null, 2));

console.log(
  `OG images: ${generated} generated, ${skipped} skipped -> ${outputDir}`
);
