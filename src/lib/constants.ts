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
  linkedin: 'https://www.linkedin.com/in/luis-gordon-5b70893bb/',
} as const;

export const GISCUS = {
  repo: 'Luis-Gordon/neurogenesis-dev' as const,
  repoId: 'R_kgDORAT5aQ',
  category: 'Blog Comments',
  categoryId: 'DIC_kwDORAT5ac4C5jpF',
  mapping: 'pathname' as const,
  theme: 'noborder_dark' as const,
} as const;
