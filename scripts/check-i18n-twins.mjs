// i18n twin check (ADR-0038): every page in src/pages/de/ needs an English twin
// in src/pages/ and vice versa, except routes that are English-only by design.
// Exits 1 with the list of orphans; exits 0 silently when the tree is paired.
import { readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const PAGES = join(process.cwd(), 'src', 'pages');
const DE = join(PAGES, 'de');

// DE file → EN file when the names differ by design.
const PAIRS = {
  'datenschutz.astro': 'privacy.astro',
};

// EN files/dirs without a DE version (trailing slash = whole directory).
const EN_ONLY = [
  '404.astro',
  'changelog.astro',
  'newsletter.astro',
  'now.astro',
  'uses.astro',
  'rss.xml.ts',
  'articles/',
  'blog/',
  'tags/',
  'projects/', // legacy detail routes; removed in T6
];

function walk(base, skip, dir = base) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (skip && full === skip) continue;
    if (statSync(full).isDirectory()) out.push(...walk(base, skip, full));
    else out.push(relative(base, full).split(sep).join('/'));
  }
  return out;
}

const isEnOnly = (file) =>
  EN_ONLY.some((entry) => (entry.endsWith('/') ? file.startsWith(entry) : file === entry));

const en = new Set(walk(PAGES, DE));
const de = new Set(walk(DE));
const deToEn = (file) => PAIRS[file] ?? file;
const enToDe = (file) =>
  Object.entries(PAIRS).find(([, enFile]) => enFile === file)?.[0] ?? file;

const missingDe = [...en].filter((f) => !isEnOnly(f) && !de.has(enToDe(f)));
const missingEn = [...de].filter((f) => !en.has(deToEn(f)));

if (missingDe.length || missingEn.length) {
  for (const f of missingDe) console.error(`no DE twin: src/pages/${f} → src/pages/de/${enToDe(f)}`);
  for (const f of missingEn) console.error(`no EN twin: src/pages/de/${f} → src/pages/${deToEn(f)}`);
  console.error(
    '\nAdd the missing page, or list an English-only route in scripts/check-i18n-twins.mjs.'
  );
  process.exit(1);
}
