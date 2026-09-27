// Settled T5 copy shared by Home and /services (cards, process, About) (web-presence.md "/services copy — T5 (settled)";
// the Automation card uses the short version from the visual-reset brief, 2026-09-24).
// One source so the home cards and About teaser cannot drift from /services again.
import type { Lang } from './ui';

export interface OfferCard {
  title: string;
  description: string;
}

const CARDS: Record<Lang, OfferCard[]> = {
  en: [
    {
      title: 'Website',
      description:
        'Portfolio or business-card site, a site with online booking, a landing page for one offer, or a blog you publish on yourself. You tell me what you want, I build it – legal pages included. Fixed price.',
    },
    {
      title: 'Automation',
      description:
        'Your inbox sorted, with summaries and reply drafts. One video turned into scheduled posts for several platforms. An assistant for bookings and reminders – for you, not a chatbot for your customers. One workflow at a fixed price.',
    },
    {
      title: 'Maintenance & Support',
      description:
        'Updates and security, backups, small changes, and a check that your automations still run – with a short monthly note. If something breaks, I look at it within one working day. Monthly, cancel any time, no minimum term. Everything stays yours.',
    },
  ],
  de: [
    {
      title: 'Website',
      description:
        'Portfolio- oder Visitenkarten-Website, Website mit Online-Buchung, Landingpage für ein Angebot oder ein Blog, den Sie selbst pflegen. Sie sagen, was Sie wollen, ich setze es um – Impressum und Datenschutz inklusive. Festpreis.',
    },
    {
      title: 'Automatisierung',
      description:
        'Ihr Posteingang sortiert, mit Zusammenfassungen und Antwortentwürfen. Ein Video wird zu geplanten Posts für mehrere Plattformen. Ein Assistent für Termine und Erinnerungen – für Sie, kein Chatbot für Ihre Kundschaft. Ein Workflow zum Festpreis.',
    },
    {
      title: 'Wartung & Support',
      description:
        'Updates und Sicherheit, Backups, kleine Änderungen und die Kontrolle, dass Ihre Automatisierungen weiterlaufen – mit einer kurzen monatlichen Notiz. Wenn etwas ausfällt, sehe ich es mir innerhalb eines Werktags an. Monatlich, jederzeit kündbar, keine Mindestlaufzeit. Alles bleibt Ihres.',
    },
  ],
};

const ABOUT: Record<Lang, string> = {
  en: "I've been building websites and automations since 2025 – so far for my own projects, currently the first website for a client. In return, you get full attention, direct contact and a fair entry price.",
  de: 'Ich baue seit 2025 Websites und Automatisierungen – bisher für eigene Projekte, aktuell die erste Website für einen Kunden. Sie bekommen dafür volle Aufmerksamkeit, direkten Kontakt und einen fairen Einstiegspreis.',
};

export interface ProcessCopy {
  title: string;
  steps: string[];
}

// "How a project runs": one source for Home and /services (R2). Steps verbatim from
// web-presence.md T5; DE heading settled in R2.
const PROCESS: Record<Lang, ProcessCopy> = {
  en: {
    title: 'How a project runs',
    steps: [
      "Free 30-minute call: what you need, what's realistic.",
      'You work out what you want – with my questions and a short to-do list.',
      "Fixed price, in writing, with what's included and what isn't.",
      'Build, with a preview link and a written update every week.',
      'Handover: everything in your name. Maintenance & Support optional.',
    ],
  },
  de: {
    title: 'So läuft ein Projekt ab',
    steps: [
      'Kostenloses 30-Minuten-Gespräch: was Sie brauchen, was realistisch ist.',
      'Sie klären für sich, was Sie wollen – mit meinen Fragen und einer kurzen To-do-Liste.',
      'Festpreis, schriftlich, mit dem, was drin ist und was nicht.',
      'Umsetzung mit Vorschau-Link und jede Woche einem schriftlichen Update.',
      'Übergabe: alles in Ihrem Namen. Wartung & Support optional.',
    ],
  },
};

/** The three offer cards (Website / Automation / Maintenance & Support). */
export function offerCards(lang: Lang): OfferCard[] {
  return CARDS[lang];
}

/** "How a project runs": heading + five steps, shared by Home and /services. */
export function processCopy(lang: Lang): ProcessCopy {
  return PROCESS[lang];
}

/** The settled "About" paragraph. */
export function aboutText(lang: Lang): string {
  return ABOUT[lang];
}

export interface NewsletterCopy {
  title: string;
  lead: string;
}

/** Newsletter band heading + lead. EN-only (ADR-0038); rendered by NewsletterBand on home and posts (T7). */
export const NEWSLETTER_COPY: NewsletterCopy = {
  title: 'Stay in the loop',
  lead: 'Get new articles by email. No spam, unsubscribe anytime.',
};
