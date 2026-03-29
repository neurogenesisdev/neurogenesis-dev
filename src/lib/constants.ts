export const SITE = {
  name: 'neurogenesis.dev',
  title: 'neurogenesis.dev',
  description:
    'Personal blog and project showcase — software engineering, science, biohacking, and building in public.',
  url: 'https://neurogenesis.dev',
  author: 'Luis Gordon',
  twitter: '@neurogenesisdev',
} as const;

export const NAV_LINKS = [
  { label: 'Blog', href: '/blog' },
  { label: 'Projects', href: '/projects' },
  { label: 'About', href: '/about' },
] as const;

export const SOCIAL_LINKS = {
  github: 'https://github.com/Luis-Gordon',
  twitter: 'https://x.com/neurogenesisdev',
} as const;

export const GISCUS = {
  repo: 'Luis-Gordon/neurogenesis-dev' as const,
  repoId: 'GISCUS_REPO_ID_HERE',
  category: 'Blog Comments',
  categoryId: 'GISCUS_CATEGORY_ID_HERE',
  mapping: 'pathname' as const,
  theme: 'noborder_dark' as const,
} as const;
