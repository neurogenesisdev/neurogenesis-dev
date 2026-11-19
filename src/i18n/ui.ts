// UI strings for the site shell (header, footer, buttons, language switch).
// `UiStrings` is the single contract: every locale must provide every key,
// so a missing DE key fails `npm run check` (tsc structural typing).
// Page copy lives in ./copy.ts — this file is shell chrome only.

export type Lang = 'en' | 'de';

export const LANGS: readonly Lang[] = ['en', 'de'] as const;
export const DEFAULT_LANG: Lang = 'en';

export interface UiStrings {
  nav: {
    /** The home page, named only by the page-transition curtain. */
    home: string;
    services: string;
    projects: string;
    articles: string;
    newsletter: string;
    about: string;
    contact: string;
  };
  footer: {
    /** Right-hand column headings (references/huberman-footer.png); the Contact column uses nav.contact. */
    updates: string;
    legal: string;
    faq: string;
    /** Label of the newsletter's email input. */
    email: string;
    impressum: string;
    privacy: string;
  };
  buttons: {
    book: string;
    subscribe: string;
  };
  langSwitch: {
    label: string;
    en: string;
    de: string;
  };
  /** The offer line: home intro line and /services H1 (web-presence.md T5). */
  offer: string;
}

const en: UiStrings = {
  nav: {
    home: 'Home',
    services: 'Services',
    projects: 'Projects',
    articles: 'Articles',
    newsletter: 'Newsletter',
    about: 'About',
    contact: 'Contact',
  },
  footer: {
    updates: 'Updates',
    legal: 'Legal',
    faq: 'FAQ',
    email: 'Email',
    impressum: 'Impressum',
    privacy: 'Privacy',
  },
  buttons: {
    book: 'Book a call',
    subscribe: 'Subscribe',
  },
  langSwitch: {
    label: 'Language',
    en: 'English',
    de: 'Deutsch',
  },
  offer: 'Websites and automations for independent professionals, small businesses and creators.',
};

const de: UiStrings = {
  nav: {
    home: 'Start',
    services: 'Leistungen',
    projects: 'Projekte',
    articles: 'Artikel',
    newsletter: 'Newsletter',
    about: 'Über mich',
    contact: 'Kontakt',
  },
  footer: {
    updates: 'Updates',
    // Proposed (v2 names the column in English only), Luis to approve.
    legal: 'Rechtliches',
    faq: 'FAQ',
    email: 'E-Mail',
    impressum: 'Impressum',
    privacy: 'Datenschutz',
  },
  buttons: {
    book: 'Gespräch buchen',
    subscribe: 'Abonnieren',
  },
  langSwitch: {
    label: 'Sprache',
    en: 'English',
    de: 'Deutsch',
  },
  offer: 'Websites und Automatisierungen für Selbstständige, kleine Unternehmen und Creator.',
};

export const ui: Record<Lang, UiStrings> = { en, de };

export function t(lang: Lang): UiStrings {
  return ui[lang];
}
