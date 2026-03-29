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
