import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    excerpt: z.string(),
    tags: z.array(z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)).min(1),
    published: z.boolean().default(false),
    /** Kept in the repo, left out of every production build (content-filters.ts). */
    draft: z.boolean().default(false),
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
  ),
});

/** One string per site language (ADR-0038: EN at /, DE under /de/). */
const localized = z.object({ en: z.string(), de: z.string() });

// Projects: the /projects list (T6, renamed from /work in R2). Frontmatter only — there are no detail pages.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './content/projects' }),
  schema: z.object({
    /** Display name per language (proper nouns may repeat). */
    title: localized,
    /** One or two sentences per language. */
    summary: localized,
    /** Reverse-chronological sort key. */
    year: z.number().int().min(2000),
    role: localized,
    /**
     * Display names (Astro, n8n, …); rendered as non-linkable pills. Three to five, all on
     * one level: language, framework, platform/host or core tool — never CI, libraries or
     * config details (design system v2 §5).
     */
    tags: z.array(z.string()).min(3).max(5),
    links: z.array(z.object({ label: z.string(), href: z.url() })).default([]),
    /** Optional dark media tile under the entry; omitted → nothing renders. */
    media: z
      .object({ src: z.string(), alt: localized, caption: localized.optional() })
      .optional(),
    published: z.boolean().default(false),
    /** Tiebreak inside one year, lower first. */
    order: z.number().int().default(0),
  }),
});

const legal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/legal' }),
  schema: z.object({
    title: z.string(),
    updated: z.coerce.date(),
  }),
});

export const collections = { blog, projects, legal };
