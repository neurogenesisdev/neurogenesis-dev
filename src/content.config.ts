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
  }).refine(
    (data) => !data.updatedDate || data.updatedDate >= data.date,
    { message: 'updatedDate must not be before date', path: ['updatedDate'] }
  ),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './content/projects' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    url: z.string().url().optional(),
    github: z.string().url().optional(),
    tech: z.array(z.string()).min(1),
    status: z.enum(['active', 'shipped', 'archived', 'planned']),
    order: z.number(),
    slug: z.string().optional(),
  }),
});

export const collections = { blog, projects };
