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
 * Primary nav, in the settled order: Services · Projects · Articles · Newsletter · About.
 * Header and mobile menu render this list. Services is included only when SERVICES_LIVE.
 * /articles and /newsletter have DE twins since R3; the articles themselves stay EN-only.
 */
export function NAV_LINKS(lang: Lang = 'en'): NavLink[] {
  const strings = t(lang);
  const root = langRoot(lang);
  const links: NavLink[] = [];
  if (SERVICES_LIVE) links.push({ label: strings.nav.services, href: `${root}services` });
  links.push(
    { label: strings.nav.projects, href: `${root}projects` },
    { label: strings.nav.articles, href: `${root}articles` },
    { label: strings.nav.newsletter, href: `${root}newsletter` },
    { label: strings.nav.about, href: `${root}about` }
  );
  return links;
}

/** Footer, left column (design system §5): the primary nav without the newsletter. */
export function FOOTER_PAGES(lang: Lang = 'en'): NavLink[] {
  const newsletter = `${langRoot(lang)}newsletter`;
  return NAV_LINKS(lang).filter((link) => link.href !== newsletter);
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
} as const;

/**
 * /about layout (design system §5, R5): two variants until Luis has chosen from the
 * screenshots in .shots/r5/.
 *   A  intro = headshot, name, city; What I do, The name, Interests on off-white
 *   B  all of that in the intro band
 * Socials sit on white in both.
 */
export type AboutLayout = 'A' | 'B';
export const ABOUT_LAYOUT: AboutLayout = 'A';

/**
 * Intro band of layout A from md up (phones keep the 88px photo beside the name), two
 * sub-variants until Luis has chosen from .shots/r5/about-intro-*:
 *   right   name + city on the left edge of the 608px text column, the 240px headshot to
 *           their right
 *   center  name + city centred on the page axis, the 240px headshot to their left
 * The gap is 32px in both; photo and name block share one horizontal axis.
 */
export type AboutIntroLayout = 'right' | 'center';
export const ABOUT_INTRO: AboutIntroLayout = 'center';

export const CONTACT_EMAIL = 'luiswg@neurogenesis.dev';
/**
 * Cloudflare Turnstile site key for the /contact widget, from the build variable
 * PUBLIC_TURNSTILE_SITE_KEY (GitHub repository variable). The widget runs in Invisible mode
 * (design system §7). Unset or empty → Cloudflare's always-pass invisible test key, which
 * only a test secret accepts: a build without the variable cannot send mail through the
 * production function.
 */
export const TURNSTILE_SITE_KEY: string =
  import.meta.env.PUBLIC_TURNSTILE_SITE_KEY || '1x00000000000000000000BB';
export const BOOKING_URL = 'https://cal.com/luiswg-neurogenesis';
export const LEGAL_NAME = 'Luis Gordon';
export const LEGAL_ADDRESS = ['Am Poloplatz 8', '60528 Frankfurt am Main', 'Deutschland'] as const;
/**
 * "Stand" of the Impressum, shown in its intro line. The text lives in ImpressumPage.astro and
 * has no `updated` field of its own; this is the date the German text was last changed
 * (first published, commit 92a47f5). Update it together with the text.
 */
export const IMPRESSUM_UPDATED = new Date('2026-09-14');

/** Legal dates in the intro line: EN "25 September 2026", DE "25.09.2026". */
export function formatLegalDate(date: Date, lang: Lang): string {
  return lang === 'de'
    ? date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' })
    : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
