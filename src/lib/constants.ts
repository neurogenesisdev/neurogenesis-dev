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

/**
 * FDR-005 gate, open since R2 (2026-09-27): /services is in the header and footer nav and
 * indexable. `false` takes it out of the nav and sets noindex again; the sitemap has no
 * services filter any more (astro.config.mjs), so re-add one there if the gate ever closes.
 */
export const SERVICES_LIVE: boolean = true;

export interface NavLink {
  label: string;
  href: string;
}

/** Root path for a language: '/' for EN, '/de/' for DE (T3 adds the routes). */
export function langRoot(lang: Lang): string {
  return lang === 'en' ? '/' : `/${lang}/`;
}

/**
 * Primary nav, in the settled order (R2): Services · Projects · Articles · Newsletter · About.
 * Header, mobile menu and the footer Pages column all render this list.
 * Services is included only when SERVICES_LIVE.
 */
export function NAV_LINKS(lang: Lang = 'en'): NavLink[] {
  const strings = t(lang);
  const root = langRoot(lang);
  const links: NavLink[] = [];
  if (SERVICES_LIVE) links.push({ label: strings.nav.services, href: `${root}services` });
  links.push(
    { label: strings.nav.projects, href: `${root}projects` },
    // Articles and the newsletter are EN-only (ADR-0038): same target from both languages.
    { label: strings.nav.articles, href: '/articles' },
    { label: strings.nav.newsletter, href: '/newsletter' },
    { label: strings.nav.about, href: `${root}about` }
  );
  return links;
}

/** True when `pathname` is `href` or lives under it. */
export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + '/');
}

/** Contact is the single accent action in the header, kept separate from NAV_LINKS. */
export function CONTACT_LINK(lang: Lang = 'en'): NavLink {
  return { label: t(lang).nav.contact, href: `${langRoot(lang)}contact` };
}

export const SOCIAL_LINKS = {
  github: 'https://github.com/neurogenesisdev',
  twitter: 'https://x.com/neurogenesisdev',
  linkedin: 'https://www.linkedin.com/in/neurogenesisdev/',
  instagram: 'https://www.instagram.com/neurogenesisdev/',
  facebook: 'https://www.facebook.com/neurogenesisdev/',
  threads: 'https://www.threads.com/@neurogenesisdev',
} as const;

export const CONTACT_EMAIL = 'luiswg@neurogenesis.dev';
export const BOOKING_URL = 'https://cal.com/luiswg-neurogenesis';
export const LEGAL_NAME = 'Luis Gordon';
export const LEGAL_ADDRESS = ['Am Poloplatz 8', '60528 Frankfurt am Main', 'Deutschland'] as const;
