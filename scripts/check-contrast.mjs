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

// [foreground, background, threshold?, label?] — token names or literal hex
// accent-text (#6CA8FF) is dark-band-only: on surface-0/surface-1 it lands near 2.2:1.
// Links on light/muted bands use ink-0 + underline instead (ObfuscatedEmail tone="light",
// About link on Home). Do not add an accent-text-on-surface pair expecting it to pass.
const pairs = [
  ['accent-text', 'bg-0'],
  ['accent-text', 'bg-1'],
  ['#ffffff', 'accent'],
  ['#ffffff', 'accent-hover'],
  ['ink-1', 'surface-0'],
  ['paper-1', 'bg-0'],
  ['paper-2', 'bg-0', 3.0, 'secondary'],
  // Visual reset bands (Band.astro): navy / off-white / white / grey, charcoal footer.
  ['paper-0', 'navy'],
  ['paper-1', 'navy'], // meta text / leads on navy intros (Work, articles, posts, legal)
  ['paper-0', 'navy-1'],
  ['accent-text', 'navy'],
  ['ink-0', 'offwhite'],
  ['ink-1', 'offwhite'],
  ['ink-0', 'grey'],
  ['ink-1', 'grey'],
  ['ink-0', 'surface-0'],
  ['ink-2', 'surface-0'], // figcaption on the white band only; ink-2 fails on offwhite/grey
  // Callout tints on the white reading band (Callout.astro: accent/10, amber-400/10 over surface-0), ink body text.
  ['ink-1', '#e9f1fd', 4.5, 'callout note'],
  ['ink-1', '#fef9e9', 4.5, 'callout warning'],
  // About hero (HeroBand height="content"): headings and body text run down the whole fade,
  // so gate its grey end. paper-1 (the city line) stays at the top, on bg-0 (pair above).
  ['paper-0', 'bg-3'],
  ['paper-0', 'charcoal'],
  ['paper-1', 'charcoal'],
  // Header logo: accent text on bg-0. Logotype text is exempt from 1.4.3 (WCAG); gate at 3:1.
  ['accent', 'bg-0', 3.0, 'logotype'],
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
