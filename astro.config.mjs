import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkMermaid from './src/plugins/remark-mermaid';
import rehypeKatex from 'rehype-katex';
import rehypeStripFirstH1 from './src/plugins/rehype-strip-first-h1';
import rehypeSidenotes from './src/plugins/rehype-sidenotes';

const SITE_URL = 'https://neurogenesis.dev';
const LEGAL_ALTERNATES = [
  { url: `${SITE_URL}/privacy/`, lang: 'en' },
  { url: `${SITE_URL}/de/datenschutz/`, lang: 'de' },
];
const LEGAL_PAIR = LEGAL_ALTERNATES.map(({ url }) => ({ url, links: LEGAL_ALTERNATES }));

export default defineConfig({
  site: 'https://neurogenesis.dev',
  // ADR-0038: EN at /, DE under /de/. No `fallback` — a missing DE page 404s
  // instead of silently serving EN under a /de/ URL.
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'de'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    mdx(),
    sitemap({
      // Emits xhtml:link alternates for every /x ↔ /de/x pair.
      i18n: { defaultLocale: 'en', locales: { en: 'en', de: 'de' } },
      // FDR-005 gate: /services stays out of the sitemap in both languages.
      // /tags/ 302s to /articles while no article is published (public/_redirects):
      // drop this half of the filter together with those two redirect lines.
      filter: (page) => !/\/(de\/)?services\/?$/.test(page) && !/\/tags\/?$/.test(page),
      // /privacy ↔ /de/datenschutz differ by name, so the integration cannot
      // pair them; inject the alternates so the sitemap matches the HTML hreflang.
      serialize: (item) => {
        const pair = LEGAL_PAIR.find((p) => item.url === p.url);
        if (pair) item.links = pair.links;
        return item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
    remarkPlugins: [remarkGfm, remarkMath, remarkMermaid],
    rehypePlugins: [
      rehypeStripFirstH1,
      rehypeSidenotes,
      rehypeKatex,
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
