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

const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './content/projects' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    url: z.string().url().optional(),
    github: z.string().url().optional(),
    tech: z.array(z.string()).min(1),
    status: z.enum(['active', 'shipped', 'archived', 'planned']),
    order: z.number(),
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
