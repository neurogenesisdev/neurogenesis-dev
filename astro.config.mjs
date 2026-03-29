import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import remarkGfm from 'remark-gfm';
import rehypeStripFirstH1 from './src/plugins/rehype-strip-first-h1';
import rehypeSidenotes from './src/plugins/rehype-sidenotes';

export default defineConfig({
  site: 'https://neurogenesis.dev',
  integrations: [mdx(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeStripFirstH1,
      rehypeSidenotes,
      [rehypeAutolinkHeadings, {
        behavior: 'prepend',
        properties: {
          className: ['anchor-link'],
          ariaHidden: true,
          tabIndex: -1,
        },
        content: {
          type: 'element',
          tagName: 'span',
          properties: { className: ['anchor-icon'] },
          children: [{ type: 'text', value: '#' }],
        },
      }],
    ],
  },
});
