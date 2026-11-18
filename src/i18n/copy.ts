// Page and module copy, EN + DE (design system §1.4: copy has one source).
// Every string is verbatim from freelance-practice/business/web-presence.md:
//   "Design rules + copy for the site-wide sweep (2026-09-27)", "/services copy — T5" and
//   "R5 — /about rewrite, home hero, /contact email (2026-09-28)", or from
//   site-design-system.md v2 §5 (booking band, "What I do" heading). Never reword to fit a
//   layout or a check. EN copy is in American spelling (design system §6).
// Exceptions, each marked where it occurs:
//   - the booking heading is the design system's proposal (v2 §5), pending Luis's approval;
//   - the Automation card is the short version from the visual reset (2026-09-24), which
//     supersedes web-presence card 2;
//   - the 404 strings and the contact-form error line are the design system's proposals
//     (§6, §7), pending Luis's approval;
//   - strings marked "carried over" predate the sweep and have no entry in web-presence.md.
// `SiteCopy` is the contract: a key missing in one language fails `npm run check`.
// Wording rules: no claimed experience, no plural "clients"/"Kunden", no "agency"/"Agentur", Sie.
import type { Lang } from './ui';

export interface IntroCopy {
  title: string;
  line: string;
}

export interface CardCopy {
  title: string;
  description: string;
}

export interface QaCopy {
  question: string;
  answer: string;
}

export type SocialKey = 'linkedin' | 'github' | 'instagram' | 'x' | 'facebook';

export interface SiteCopy {
  /** Shared by home and /services. */
  offers: { title: string; cards: CardCopy[]; link: string };
  home: {
    /** The hero (DESIGN.md v3): the role line as H1, one sentence under it, the scroll cue. */
    hero: { role: string; line: string; cue: string };
    demo: { title: string; lead: string; tiles: { src: string; alt: string }[]; link: string };
    projects: { title: string; link: string };
  };
  services: {
    expansion: string;
    price: string;
    process: { title: string; steps: string[] };
  };
  /** The navy band on home, /services and /contact: identical everywhere. */
  booking: { title: string; line: string };
  projects: IntroCopy & { empty: string };
  articles: IntroCopy;
  newsletter: IntroCopy & {
    form: {
      heading: string;
      /** Sentence before the privacy link. */
      privacyNote: string;
      privacyLabel: string;
      /** Shown after a submit. */
      success: string;
      error: string;
    };
  };
  about: {
    city: string;
    whatIDoTitle: string;
    /** Paragraphs. */
    whatIDo: string[];
    name: { title: string; text: string };
    interests: { title: string; items: string[] };
    socials: { title: string; items: { key: SocialKey; name: string; line: string }[] };
  };
  contact: {
    /** /contact H1. */
    title: string;
    /** /contact intro line. */
    line: string;
    /** /contact, above the form; `{email}` is where the address goes. */
    emailLine: string;
    /** /contact form (design system §7). `error` holds `{email}` where the address goes. */
    form: { name: string; email: string; message: string; send: string; success: string; error: string };
  };
  faq: IntroCopy & { items: QaCopy[] };
  legal: {
    impressum: string;
    privacy: string;
    /** Label before the date in the intro line. */
    updated: string;
  };
  notFound: IntroCopy;
}

const en: SiteCopy = {
  offers: {
    title: 'What I offer',
    cards: [
      {
        title: 'Website',
        description:
          'Portfolio or business-card site, a site with online booking, a landing page for one offer, or a blog you publish on yourself. You tell me what you want, I build it – legal pages included. Fixed price.',
      },
      {
        // Short version (visual reset 2026-09-24).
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
    link: 'All services →',
  },
  home: {
    // Proposed with design system v3 (2026-11-18), Luis to approve: a role line in the
    // dennissnellenberg.com manner replaces the three-group offer line in the hero; the
    // offer line stays the /services H1 (ui.ts).
    hero: {
      role: 'Freelance web developer & automation engineer',
      line: 'Websites and workflows for small businesses and independents – built, explained and kept running by one person.',
      cue: 'Scroll',
    },
    demo: {
      title: 'Automation in action',
      lead: 'One workflow that runs today: the inbox sorts itself.',
      // Placeholders until T8. EN alt texts carried over.
      tiles: [
        { src: '/media/demo-inbox-poster.png', alt: 'Demo inbox after the workflow has labeled every mail' },
        { src: '/media/n8n-canvas-poster.png', alt: 'The n8n workflow canvas that sorts the demo inbox' },
      ],
      link: 'How it works →',
    },
    projects: { title: 'Projects', link: 'All projects →' },
  },
  services: {
    expansion:
      "You tell me what you need; I build it and take care of the technical side. Impressum, privacy policy, search-engine basics and accessibility are built in from the start. Website and automation come from one person – you talk directly to the one who builds it. Everything runs in your name and belongs to you; if you'd rather not deal with it yourself, I'll look after it.",
    price: 'Prices on request – fixed price after a free 30-minute call and a short follow-up.',
    process: {
      title: 'How a project runs',
      steps: [
        "Free 30-minute call: what you need, what's realistic.",
        'You work out what you want – with my questions and a short to-do list.',
        "Fixed price, in writing, with what's included and what isn't.",
        'Build, with a preview link and a written update every week.',
        'Handover: everything in your name. Maintenance & Support optional.',
      ],
    },
  },
  booking: {
    // Proposed in design system v2 §5, Luis to approve.
    title: 'Have a project in mind?',
    line: 'Free, 30 minutes. I usually reply within one working day.',
  },
  projects: {
    title: 'Projects',
    line: 'Own projects so far. Client work follows after launch, with permission.',
    empty: 'Nothing published yet.', // carried over
  },
  articles: {
    title: 'Articles',
    line: "The first articles are in the works. Sign up below and I'll email you when one is out.",
  },
  newsletter: {
    title: 'Newsletter',
    line: 'No schedule, no filler: one email when I publish an article or something changes here. English only.',
    form: {
      heading: 'Get the next article by email',
      // carried over
      privacyNote: 'Your email is stored by ConvertKit.',
      privacyLabel: 'Privacy policy',
      success: "You're subscribed! Check your inbox to confirm.",
      error: 'Something went wrong. Please try again.',
    },
  },
  about: {
    city: 'Frankfurt am Main',
    whatIDoTitle: 'What I do',
    whatIDo: [
      "I build websites and automations for independent professionals, small businesses and creators – on my own, and by choice. Self-taught: freeCodeCamp's free curriculum got me started in 2025; since January 2026 I've been building for real – this site, the automation stack behind it, and my first client website.",
      "No team behind me, and none needed. The admin and grunt work that eats a solo developer's week – inbox, drafts, boilerplate – runs on automations I built for myself first. What's left is what you're actually paying for: the thinking, the building, and one person who answers for the result.",
    ],
    name: {
      title: 'The name',
      text: 'Neurogenesis is the growth of new neurons – in adults mostly in the hippocampus, the part of the brain tied to learning and memory. The prefix also points to neural networks, the technique behind the AI models I use and, in automations, offer: artificial and biological networks share one idea – learning by strengthening the right connections. Genesis is creation. The name is the job description: keep learning, keep creating.',
    },
    interests: {
      title: 'Interests',
      items: [
        'Automation and AI – how one person does what used to take a team',
        'Neuroscience, psychology, philosophy – what I read, listen to and watch most',
        'Languages – German and English natively, French, Italian, learning Japanese',
        'Optimization – of body and mind (sleep, light, training, supplements, habits) and of everything else I run: hardware, software, routines',
        'Running (5 km a day) and calisthenics',
        'Music – I sing, accompanying myself on piano and guitar',
      ],
    },
    socials: {
      title: 'Socials',
      items: [
        { key: 'linkedin', name: 'LinkedIn', line: 'professional profile' },
        { key: 'github', name: 'GitHub', line: 'code and configs' },
        { key: 'instagram', name: 'Instagram', line: 'mostly quiet' },
        { key: 'x', name: 'X', line: 'short thoughts and insights' },
        { key: 'facebook', name: 'Facebook', line: "if that's where you are" },
      ],
    },
  },
  contact: {
    title: 'Contact',
    line: 'A question, a project, or just a hello – write to me or book a call. I usually reply within one working day.',
    emailLine: 'Prefer your own mail app? {email} – same inbox, same reply time.',
    form: {
      name: 'Name',
      email: 'Email',
      message: 'Message',
      send: 'Send message',
      success: "Thanks, your message is in my inbox. I'll reply within one working day.",
      // Proposed in design system §7, Luis to approve.
      error: 'Something went wrong. Please email me directly at {email}.',
    },
  },
  faq: {
    title: 'FAQ',
    line: 'Questions people ask before the first call. More will follow from real inquiries.',
    items: [
      {
        question: 'What does a website cost?',
        answer:
          'Prices on request: a fixed price after a free 30-minute call and a short follow-up, once the scope is clear. No hourly surprises.',
      },
      {
        question: 'How long does it take?',
        answer:
          'Usually 6–8 weeks from the written scope, if texts and photos arrive in the first two weeks. Without them, placeholders.',
      },
      {
        question: 'Who owns the site?',
        answer:
          "You. Domain, accounts and code are in your name from day one; I'm a member, not the owner. You can leave any time.",
      },
      {
        question: 'Can I edit it myself?',
        answer:
          "Text and images, yes; the handover note shows how. If you'd rather not, Maintenance & Support covers it.",
      },
      {
        question: 'What do you need from me?',
        answer:
          "A 45-minute call, your answers to a short question list, then texts and photos within two weeks. That's it.",
      },
      {
        question: 'Do you host the site?',
        answer:
          "No. It runs in your own account (Cloudflare Pages), you pay the provider directly, and there's no hosting fee to me.",
      },
    ],
  },
  legal: {
    impressum: 'Impressum',
    privacy: 'Privacy',
    updated: 'Last updated',
  },
  // Proposed in design system §6, Luis to approve.
  notFound: {
    title: 'Page not found',
    line: "This page doesn't exist (anymore). Try the menu above.",
  },
};

const de: SiteCopy = {
  offers: {
    title: 'Was ich anbiete',
    cards: [
      {
        title: 'Website',
        description:
          'Portfolio- oder Visitenkarten-Website, Website mit Online-Buchung, Landingpage für ein Angebot oder ein Blog, den Sie selbst pflegen. Sie sagen, was Sie wollen, ich setze es um – Impressum und Datenschutz inklusive. Festpreis.',
      },
      {
        // Short version (visual reset 2026-09-24).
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
    link: 'Alle Leistungen →',
  },
  home: {
    // Proposed with design system v3 (2026-11-18), Luis to approve.
    hero: {
      role: 'Freiberuflicher Web- & Automatisierungsentwickler',
      line: 'Websites und Workflows für kleine Unternehmen und Selbstständige – gebaut, erklärt und am Laufen gehalten von einer Person.',
      cue: 'Scrollen',
    },
    demo: {
      title: 'Automatisierung in Aktion',
      lead: 'Ein Workflow, der heute läuft: der Posteingang sortiert sich selbst.',
      // Placeholders until T8.
      tiles: [
        { src: '/media/demo-inbox-poster.png', alt: 'Demo: Posteingang wird automatisch sortiert' },
        { src: '/media/n8n-canvas-poster.png', alt: 'n8n-Workflow' },
      ],
      link: 'So funktioniert es →',
    },
    projects: { title: 'Projekte', link: 'Alle Projekte →' },
  },
  services: {
    expansion:
      'Sie sagen, was Sie brauchen – ich baue es und kümmere mich um die Technik. Impressum, Datenschutzerklärung, Suchmaschinen-Grundlagen und Barrierefreiheit sind von Anfang an eingebaut. Website und Automatisierung kommen aus einer Hand – Sie sprechen direkt mit dem, der es baut. Alles läuft in Ihrem Namen und gehört Ihnen; wenn Sie sich nicht selbst darum kümmern möchten, übernehme ich das.',
    price:
      'Preise auf Anfrage – Festpreis nach einem kostenlosen 30-Minuten-Gespräch und einer kurzen Rücksprache.',
    process: {
      title: 'So läuft ein Projekt ab',
      steps: [
        'Kostenloses 30-Minuten-Gespräch: was Sie brauchen, was realistisch ist.',
        'Sie klären für sich, was Sie wollen – mit meinen Fragen und einer kurzen To-do-Liste.',
        'Festpreis, schriftlich, mit dem, was drin ist und was nicht.',
        'Umsetzung mit Vorschau-Link und jede Woche einem schriftlichen Update.',
        'Übergabe: alles in Ihrem Namen. Wartung & Support optional.',
      ],
    },
  },
  booking: {
    // Proposed in design system v2 §5, Luis to approve.
    title: 'Sie haben ein Projekt im Kopf?',
    line: 'Kostenlos, 30 Minuten. Antwort in der Regel innerhalb von 1 Werktag.',
  },
  projects: {
    title: 'Projekte',
    line: 'Bisher eigene Projekte. Kundenarbeiten folgen nach dem Launch, mit Erlaubnis.',
    empty: 'Noch nichts veröffentlicht.', // carried over
  },
  articles: {
    title: 'Artikel',
    line: 'Die ersten Artikel sind in Arbeit. Tragen Sie sich unten ein, ich melde mich, sobald einer erscheint.',
  },
  newsletter: {
    title: 'Newsletter',
    line: 'Kein Rhythmus, kein Füllstoff: eine E-Mail, wenn ein Artikel erscheint oder sich hier etwas ändert. Nur auf Englisch.',
    form: {
      heading: 'Den nächsten Artikel per E-Mail',
      // Luis, 2026-09-27 (S2 prompt).
      privacyNote: 'Ihre E-Mail wird bei Kit gespeichert.',
      privacyLabel: 'Datenschutzerklärung',
      success: 'Fast geschafft: Bitte bestätigen Sie Ihre Anmeldung über den Link in der E-Mail.',
      error: 'Das hat nicht geklappt. Bitte versuchen Sie es noch einmal.',
    },
  },
  about: {
    city: 'Frankfurt am Main',
    whatIDoTitle: 'Was ich mache',
    whatIDo: [
      'Ich baue Websites und Automatisierungen für Selbstständige, kleine Unternehmen und Creator – allein, und mit Absicht. Autodidakt: Der kostenlose Lehrplan von freeCodeCamp war 2025 der Einstieg; seit Januar 2026 baue ich richtig – diese Website, die Automatisierungen dahinter und meine erste Website für einen Kunden.',
      'Kein Team im Hintergrund, und keins nötig. Die Verwaltungs- und Fleißarbeit, die einem Solo-Entwickler die Woche frisst – Posteingang, Entwürfe, Standardcode – läuft über Automatisierungen, die ich zuerst für mich selbst gebaut habe. Was bleibt, ist das, wofür Sie tatsächlich bezahlen: das Denken, das Bauen und eine Person, die für das Ergebnis geradesteht.',
    ],
    name: {
      title: 'Der Name',
      text: 'Neurogenese ist das Entstehen neuer Nervenzellen – bei Erwachsenen vor allem im Hippocampus, dem Teil des Gehirns, der für Lernen und Gedächtnis zuständig ist. Die Vorsilbe verweist auch auf neuronale Netze, die Technik hinter den KI-Modellen, die ich nutze und in Automatisierungen anbiete: Künstliche und biologische Netze teilen eine Idee – Lernen, indem die richtigen Verbindungen gestärkt werden. Genesis ist Schöpfung. Der Name ist die Stellenbeschreibung: weiterlernen, weiter erschaffen.',
    },
    interests: {
      title: 'Interessen',
      items: [
        'Automatisierung und KI – wie eine Person schafft, was früher ein Team brauchte',
        'Neurowissenschaft, Psychologie, Philosophie – was ich am meisten lese, höre und schaue',
        'Sprachen – Deutsch und Englisch als Muttersprachen, Französisch, Italienisch, dabei Japanisch zu lernen',
        'Optimierung – von Körper und Kopf (Schlaf, Licht, Training, Supplemente, Gewohnheiten) und von allem anderen, das ich betreibe: Hardware, Software, Abläufe',
        'Laufen (täglich 5 km) und Calisthenics',
        'Musik – ich singe und begleite mich selbst am Klavier und an der Gitarre',
      ],
    },
    socials: {
      title: 'Socials',
      items: [
        { key: 'linkedin', name: 'LinkedIn', line: 'berufliches Profil' },
        { key: 'github', name: 'GitHub', line: 'Code und Konfigurationen' },
        { key: 'instagram', name: 'Instagram', line: 'meist still' },
        { key: 'x', name: 'X', line: 'kurze Gedanken und Einsichten' },
        { key: 'facebook', name: 'Facebook', line: 'falls Sie dort unterwegs sind' },
      ],
    },
  },
  contact: {
    title: 'Kontakt',
    line: 'Eine Frage, ein Projekt oder einfach ein Hallo – schreiben Sie mir oder buchen Sie ein Gespräch. Antwort in der Regel innerhalb von 1 Werktag.',
    emailLine: 'Lieber im eigenen Mailprogramm? {email} – gleicher Posteingang, gleiche Antwortzeit.',
    form: {
      name: 'Name',
      email: 'E-Mail',
      message: 'Nachricht',
      send: 'Nachricht senden',
      success: 'Danke, Ihre Nachricht ist angekommen. Ich antworte innerhalb von 1 Werktag.',
      // Proposed in design system §7, Luis to approve.
      error: 'Da ist etwas schiefgegangen. Bitte schreiben Sie mir direkt an {email}.',
    },
  },
  faq: {
    title: 'FAQ',
    line: 'Fragen, die vor dem ersten Gespräch kommen. Weitere folgen aus echten Anfragen.',
    items: [
      {
        question: 'Was kostet eine Website?',
        answer:
          'Preise auf Anfrage: ein Festpreis nach einem kostenlosen 30-Minuten-Gespräch und einer kurzen Rücksprache, sobald der Umfang klar ist. Keine Stundenzählerei.',
      },
      {
        question: 'Wie lange dauert es?',
        answer:
          'In der Regel 6–8 Wochen ab dem schriftlichen Umfang, wenn Texte und Fotos in den ersten zwei Wochen kommen. Ohne sie: Platzhalter.',
      },
      {
        question: 'Wem gehört die Website?',
        answer:
          'Ihnen. Domain, Konten und Code laufen von Anfang an auf Ihren Namen; ich bin Mitglied, nicht Inhaber. Sie können jederzeit gehen.',
      },
      {
        question: 'Kann ich sie selbst bearbeiten?',
        answer:
          'Texte und Bilder, ja; die Übergabe-Notiz zeigt wie. Wenn Sie das lieber abgeben: Wartung & Support.',
      },
      {
        question: 'Was brauchen Sie von mir?',
        answer:
          'Ein 45-Minuten-Gespräch, Ihre Antworten auf eine kurze Fragenliste, dann Texte und Fotos innerhalb von zwei Wochen. Mehr nicht.',
      },
      {
        question: 'Hosten Sie die Website?',
        answer:
          'Nein. Sie läuft in Ihrem eigenen Konto (Cloudflare Pages), Sie zahlen den Anbieter direkt, und an mich geht keine Hosting-Gebühr.',
      },
    ],
  },
  legal: {
    impressum: 'Impressum',
    privacy: 'Datenschutz',
    updated: 'Stand',
  },
  // Proposed in design system §6, Luis to approve.
  notFound: {
    title: 'Seite nicht gefunden',
    line: 'Diese Seite gibt es nicht (mehr). Versuchen Sie es über das Menü oben.',
  },
};

const copy: Record<Lang, SiteCopy> = { en, de };

export function c(lang: Lang): SiteCopy {
  return copy[lang];
}

/**
 * Article furniture outside the inventory (tag, series and pagination pages). Articles are
 * EN-only (ADR-0038), so there is no DE set. All strings carried over.
 */
export const ARTICLES_EN = {
  tags: {
    title: 'Tags',
    line: 'Browse all topics. Select a tag to see related posts.',
    empty: 'No tags yet.',
    all: '← All tags',
  },
  tagged: (tag: string): string => `Posts tagged '${tag}'`,
  series: (series: string): string => `Series: ${series}`,
  seriesCount: (n: number): string => `${n} ${n === 1 ? 'post' : 'posts'} in this series`,
  postCount: (n: number): string => `${n} ${n === 1 ? 'post' : 'posts'}`,
  page: (current: number, total: number): string => `Page ${current} of ${total}`,
  allArticles: '← All articles',
  emptyPage: 'No posts on this page.',
} as const;
