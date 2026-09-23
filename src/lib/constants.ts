import { t, type Lang } from '../i18n/ui';

export const SITE = {
  name: 'neurogenesis.dev',
  title: 'neurogenesis.dev',
  description:
    'Personal blog and project showcase — software engineering, science, biohacking, and building in public.',
  url: 'https://neurogenesis.dev',
  author: 'Luis Gordon',
  twitter: '@neurogenesisdev',
} as const;

/** Flip to true once /services is ready to be linked from the header. */
export const SERVICES_LIVE = false;

export interface NavLink {
  label: string;
  href: string;
}

/** Root path for a language: '/' for EN, '/de/' for DE (T3 adds the routes). */
export function langRoot(lang: Lang): string {
  return lang === 'en' ? '/' : `/${lang}/`;
}

/**
 * Routes that exist in English only (ADR-0038: articles EN-only; /now and /uses
 * have no DE version planned). LangSwitch sends these to /de/ with a hint.
 */
export const EN_ONLY_ROUTES: readonly string[] = [
  '/articles',
  '/blog',
  '/tags',
  '/changelog',
  '/newsletter',
  '/now',
  '/uses',
] as const;

/** True when `pathname` is one of the EN-only routes or lives under it. */
export function isEnOnlyPath(pathname: string): boolean {
  return EN_ONLY_ROUTES.some((root) => pathname === root || pathname.startsWith(root + '/'));
}

/** Primary nav for the header. Services is included only when SERVICES_LIVE. */
export function NAV_LINKS(lang: Lang = 'en'): NavLink[] {
  const strings = t(lang);
  const root = langRoot(lang);
  const links: NavLink[] = [];
  if (SERVICES_LIVE) links.push({ label: strings.nav.services, href: `${root}services` });
  links.push(
    { label: strings.nav.work, href: `${root}work` },
    // Articles are EN-only (ADR-0038): same target from both languages.
    { label: strings.nav.articles, href: '/articles' },
    { label: strings.nav.about, href: `${root}about` }
  );
  return links;
}

/**
 * Legacy prefixes that still count as "inside" a nav section until the detail
 * routes move (T6: /projects/<slug> → /work, T7: /blog/<slug> → /articles).
 */
const LEGACY_ROUTE_ALIASES: Record<string, readonly string[]> = {
  '/articles': ['/blog'],
  '/work': ['/projects'],
};

/** True when `pathname` is `href` or lives under it (or under one of its legacy aliases). */
export function isActivePath(pathname: string, href: string): boolean {
  const roots = [href, ...(LEGACY_ROUTE_ALIASES[href] ?? [])];
  return roots.some((root) => pathname === root || pathname.startsWith(root + '/'));
}

/** Contact is the single accent action in the header, kept separate from NAV_LINKS. */
export function CONTACT_LINK(lang: Lang = 'en'): NavLink {
  return { label: t(lang).nav.contact, href: `${langRoot(lang)}contact` };
}

export const SOCIAL_LINKS = {
  github: 'https://github.com/neurogenesisdev',
  twitter: 'https://x.com/neurogenesisdev',
  linkedin: 'https://www.linkedin.com/in/neurogenesisdev/',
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
