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
  github: 'https://github.com/neurogenesisdev',
  twitter: 'https://x.com/neurogenesisdev',
  linkedin: 'https://www.linkedin.com/in/luis-gordon-5b70893bb/',
} as const;

export const GISCUS = {
  repo: 'neurogenesisdev/neurogenesis-dev' as const,
  repoId: 'R_kgDORAT5aQ',
  category: 'Blog Comments',
  categoryId: 'DIC_kwDORAT5ac4C5jpF',
  mapping: 'pathname' as const,
  theme: 'noborder_dark' as const,
} as const;

export const CONTACT_EMAIL = 'luiswg@neurogenesis.dev';
export const BOOKING_URL = 'https://cal.com/luiswg-neurogenesis';
export const LEGAL_NAME = 'Luis Gordon';
export const LEGAL_ADDRESS = ['Am Poloplatz 8', '60528 Frankfurt am Main', 'Deutschland'] as const;
