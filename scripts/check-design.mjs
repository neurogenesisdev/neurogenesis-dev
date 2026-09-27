// Design-system gate over the built site (site-design-system.md §8, point 2).
// Reads every HTML page in dist/ and fails (exit 1) when a page breaks a band rule:
//   1. the first band is the intro band, the last one the footer;
//   2. no two adjacent bands share a band class;
//   3. every contact section sits on band-reading;
//   4. at most two accent buttons per page (inside <main>; the header's Contact
//      button-link is site chrome and not counted);
//   5. no retired token or string anywhere in dist/ (HTML, CSS, JS).
// Bands are the elements Band.astro renders: <section|footer class="band band-<tone>">.
// Run after a build; `npm run lint` expects dist/ to be current.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = join(process.cwd(), 'dist');
const TONES = ['intro', 'content', 'reading', 'footer'];
const MAX_ACCENT_BUTTONS = 2;

// Retired by the R3 sweep. Matched case-insensitively in every text file of dist/.
const FORBIDDEN = [
  '#16263B',
  'accent-text',
  'Folgt in Kürze',
  'Stay in the loop',
  'Book a 30-minute call',
  '30-Minuten-Erstgespräch',
];
// The design system lists "30-minute call", meaning the old button label. The settled copy
// keeps the phrase in running text (price line, process step 1, FAQ 1), so it is forbidden
// where a label lives: inside links and buttons.
const FORBIDDEN_IN_ACTIONS = ['30-minute call'];

// Pagefind's own UI and index are third-party output, not pages of the site.
const SKIP_DIRS = new Set(['pagefind']);
const TEXT_FILE = /\.(html|css|js|mjs|json|xml|txt|svg|webmanifest)$/;

if (!existsSync(DIST)) {
  console.error('check-design: dist/ not found — build first.');
  process.exit(1);
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (!(dir === DIST && SKIP_DIRS.has(name))) out.push(...walk(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

const classTokens = (tag) => (/\bclass="([^"]*)"/.exec(tag)?.[1] ?? '').split(/\s+/);

/** Bands of a page in document order: [{ tone, tag }]. */
function bands(html) {
  const found = [];
  for (const [tag] of html.matchAll(/<(?:section|footer)\b[^>]*>/g)) {
    const tokens = classTokens(tag);
    if (!tokens.includes('band')) continue;
    const tone = TONES.find((t) => tokens.includes(`band-${t}`));
    found.push({ tone: tone ?? 'unknown', tag });
  }
  return found;
}

function checkPage(html) {
  const errors = [];
  const list = bands(html);

  if (list.length === 0) return ['no bands found'];
  if (list.some((b) => b.tone === 'unknown')) errors.push('a band without a band-<tone> class');

  // The spec words rule 1 as "first <section>": no section may come before the intro band.
  const firstSection = /<section\b[^>]*>/.exec(html)?.[0];
  if (!firstSection || !classTokens(firstSection).includes('band-intro')) {
    errors.push('the first <section> is not the intro band');
  }
  if (list[0].tone !== 'intro') errors.push(`first band is "${list[0].tone}", expected "intro"`);
  if (list.at(-1).tone !== 'footer') errors.push(`last band is "${list.at(-1).tone}", expected "footer"`);
  for (const tone of ['intro', 'footer']) {
    const count = list.filter((b) => b.tone === tone).length;
    if (count !== 1) errors.push(`${count} ${tone} bands, expected 1`);
  }

  list.forEach((band, i) => {
    if (i > 0 && band.tone === list[i - 1].tone) {
      errors.push(`bands ${i} and ${i + 1} are both "${band.tone}"`);
    }
  });

  for (const [tag] of html.matchAll(/<[a-z][^>]*\bdata-module="contact"[^>]*>/g)) {
    if (!classTokens(tag).includes('band-reading')) errors.push('contact section is not on band-reading');
  }

  const main = /<main\b[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1] ?? '';
  const buttons = [...main.matchAll(/<(?:a|button)\b[^>]*>/g)].filter(([tag]) =>
    classTokens(tag).includes('bg-accent')
  ).length;
  if (buttons > MAX_ACCENT_BUTTONS) {
    errors.push(`${buttons} accent buttons, at most ${MAX_ACCENT_BUTTONS} allowed`);
  }

  for (const [, inner] of html.matchAll(/<(?:a|button)\b[^>]*>([\s\S]*?)<\/(?:a|button)>/g)) {
    for (const phrase of FORBIDDEN_IN_ACTIONS) {
      if (inner.toLowerCase().includes(phrase.toLowerCase())) {
        errors.push(`"${phrase}" inside a link or button`);
      }
    }
  }

  return errors;
}

const rel = (file) => relative(DIST, file).split(sep).join('/');
const files = walk(DIST);
const pages = files.filter((f) => f.endsWith('.html'));
let failed = 0;

for (const file of pages) {
  const html = readFileSync(file, 'utf-8');
  const errors = checkPage(html);
  const order = bands(html).map((b) => b.tone).join(' → ');
  if (errors.length > 0) {
    failed += errors.length;
    console.error(`FAIL  ${rel(file)}  [${order}]`);
    for (const error of errors) console.error(`        ${error}`);
  } else {
    console.log(`PASS  ${rel(file)}  [${order}]`);
  }
}

for (const file of files.filter((f) => TEXT_FILE.test(f))) {
  const text = readFileSync(file, 'utf-8').toLowerCase();
  for (const phrase of FORBIDDEN) {
    if (text.includes(phrase.toLowerCase())) {
      failed++;
      console.error(`FAIL  ${rel(file)}  contains retired "${phrase}"`);
    }
  }
}

if (pages.length === 0) {
  console.error('check-design: no HTML pages in dist/');
  process.exit(1);
}
if (failed > 0) {
  console.error(`Design check: ${failed} problem(s) in ${pages.length} page(s)`);
  process.exit(1);
}
console.log(`Design check: ${pages.length} pages pass`);
