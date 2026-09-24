// UI strings for the site shell (header, footer, buttons, language switch).
// `UiStrings` is the single contract: every locale must provide every key,
// so a missing DE key fails `npm run check` (tsc structural typing).
// Page copy stays in content/ — this file is shell chrome only.

export type Lang = 'en' | 'de';

export const LANGS: readonly Lang[] = ['en', 'de'] as const;
export const DEFAULT_LANG: Lang = 'en';

export interface UiStrings {
  nav: {
    services: string;
    work: string;
    articles: string;
    about: string;
    contact: string;
  };
  footer: {
    /** Column headings (references/huberman-footer.png). */
    pages: string;
    updates: string;
    legal: string;
    newsletter: string;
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
  /** One-line offer under the wordmark in the header and in the home hero (web-presence.md T5). */
  offer: string;
}

const en: UiStrings = {
  nav: {
    services: 'Services',
    work: 'Work',
    articles: 'Articles',
    about: 'About',
    contact: 'Contact',
  },
  footer: {
    pages: 'Pages',
    updates: 'Updates',
    legal: 'Legal',
    newsletter: 'Newsletter',
    impressum: 'Impressum',
    privacy: 'Privacy',
  },
  buttons: {
    book: 'Book a 30-minute call',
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
    services: 'Leistungen',
    work: 'Projekte',
    articles: 'Artikel',
    about: 'Über mich',
    contact: 'Kontakt',
  },
  footer: {
    pages: 'Seiten',
    updates: 'Updates',
    legal: 'Rechtliches',
    newsletter: 'Newsletter',
    impressum: 'Impressum',
    privacy: 'Datenschutz',
  },
  buttons: {
    book: '30-Minuten-Erstgespräch buchen',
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
