import { rename, rmdir } from 'node:fs/promises';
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

// Astro writes src/pages/de/404.astro to de/404/index.html (only the root 404 becomes
// 404.html). Cloudflare Pages serves the nearest 404.html up the tree for a miss, so the
// German page has to be de/404.html to answer /de/* misses.
const de404 = {
  name: 'de-404',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      await rename(new URL('de/404/index.html', dir), new URL('de/404.html', dir));
      await rmdir(new URL('de/404/', dir));
    },
  },
};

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
      // /services is in the sitemap since R2 (FDR-005 gate open, SERVICES_LIVE in constants.ts).
      // /tags/ 302s to /articles while no article is published (public/_redirects):
      // drop that half of the filter together with those two redirect lines.
      // /contact/sent and /contact/error (EN + DE) are the form's redirect targets: noindex.
      filter: (page) => !/\/tags\/?$/.test(page) && !/\/contact\/(sent|error)\/?$/.test(page),
      // /privacy ↔ /de/datenschutz differ by name, so the integration cannot
      // pair them; inject the alternates so the sitemap matches the HTML hreflang.
      serialize: (item) => {
        const pair = LEGAL_PAIR.find((p) => item.url === p.url);
        if (pair) item.links = pair.links;
        return item;
      },
    }),
    de404,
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
