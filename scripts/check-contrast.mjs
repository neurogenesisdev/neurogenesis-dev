// WCAG contrast gate for the design tokens in src/styles/global.css.
// Exits 1 if any text pair falls below its threshold: 4.5:1 (AA, normal text)
// by default, 3.0:1 for pairs labelled "secondary" (muted/large text).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const MIN_RATIO = 4.5;

const css = readFileSync(
  join(process.cwd(), 'src', 'styles', 'global.css'),
  'utf-8'
);

const tokens = {};
for (const [, name, hex] of css.matchAll(
  /--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g
)) {
  tokens[name] ??= hex;
}

// [foreground, background, threshold?, label?] — token names or literal hex.
// One entry for every text/band pair the design system uses (site-design-system.md §2–§5).
// There is no accent text on any band: links take the band's text colour + underline.
const pairs = [
  // Intro band: a long intro (/services) runs far down the fade, so both ends are gated.
  // Only paper-0 is used on it; paper-1 would fail on the grey end. The end is #707070
  // since R5; the lightest grey that keeps paper-0 at 4.5:1 is #737373.
  ['paper-0', 'band-intro-from'],
  ['paper-0', 'band-intro-to', 4.5, 'intro gradient end'],
  // Content band (off-white): headings and links ink-0, body and meta ink-1.
  ['ink-0', 'band-content'],
  ['ink-1', 'band-content'],
  // Reading band (white). ink-2 only as input placeholder and disabled pagination.
  ['ink-0', 'band-reading'],
  ['ink-1', 'band-reading'],
  ['ink-2', 'band-reading', 4.5, 'placeholder'],
  // Cards and inputs on the content band are surface-0.
  ['ink-0', 'surface-0'],
  ['ink-1', 'surface-0'],
  // Booking band (navy): heading paper-0, line paper-1 (muted), white button label.
  ['paper-0', 'band-booking'],
  ['paper-1', 'band-booking', 4.5, 'muted on navy'],
  ['#ffffff', 'band-booking', 4.5, 'white on navy'],
  // Footer band: paper-0 headings and left column, paper-1 links.
  ['paper-0', 'band-footer'],
  ['paper-1', 'band-footer'],
  // Accent button on every band: white label on the fill (one accent, no hover shade).
  ['#ffffff', 'accent'],
  // The button and the wordmark against what they sit on (non-text / logotype, 3:1).
  ['accent', 'bg-0', 3.0, 'wordmark on header'],
  ['accent', 'band-content', 3.0, 'button on content'],
  ['accent', 'band-reading', 3.0, 'button on reading'],
  ['accent', 'band-booking', 3.0, 'button on booking'],
  // Header and mobile menu (bg-0): nav paper-1, active paper-0, separator paper-2.
  ['paper-0', 'bg-0'],
  ['paper-1', 'bg-0'],
  ['paper-2', 'bg-0', 3.0, 'secondary'],
  // Code blocks and the search modal (bg-1) inside the light bands.
  ['paper-0', 'bg-1'],
  ['paper-1', 'bg-1'],
  // Callout and inline code in articles: ink on the content off-white (same pairs as the
  // content band above; listed so a token change cannot miss them).
  ['ink-1', 'band-content', 4.5, 'callout'],
];

function resolve(ref) {
  if (ref.startsWith('#')) return ref;
  const hex = tokens[ref];
  if (!hex) throw new Error(`Unknown colour token: --color-${ref}`);
  return hex;
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(fg, bg) {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

let failed = 0;
for (const [fg, bg, min = MIN_RATIO, label = ''] of pairs) {
  const value = ratio(resolve(fg), resolve(bg));
  const ok = value >= min;
  if (!ok) failed++;
  const tag = label ? ` [${label}, min ${min}:1]` : '';
  console.log(
    `${ok ? 'PASS' : 'FAIL'}  ${value.toFixed(2)}:1  ${fg} (${resolve(fg)}) on ${bg} (${resolve(bg)})${tag}`
  );
}

if (failed > 0) {
  console.error(`Contrast check: ${failed} pair(s) below threshold`);
  process.exit(1);
}
console.log(`Contrast check: all ${pairs.length} pairs pass`);
