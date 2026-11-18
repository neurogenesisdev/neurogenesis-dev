// WCAG contrast gate for the design tokens in src/styles/global.css (DESIGN.md v3).
// Exits 1 if any text pair falls below its threshold: 4.5:1 (AA, normal text)
// by default, 3.0:1 for pairs labelled "secondary" (muted/large text) or non-text.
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
// One entry for every text/surface pair the design system uses (DESIGN.md v3, Colors and
// Components). Links take the surface's text colour + underline: there is no accent text.
// Contextual tokens (fg-*, line*, surface*) resolve to the pairs below per band (global.css).
const pairs = [
  // The dark levels: headings paper-0, body paper-1, meta and captions paper-2.
  // paper-3 is decoration only (marquee dots) and is held to 3:1 on level 0.
  ['paper-0', 'bg-0'],
  ['paper-1', 'bg-0'],
  ['paper-2', 'bg-0'],
  ['paper-3', 'bg-0', 3.0, 'decoration'],
  ['paper-0', 'bg-1'],
  ['paper-1', 'bg-1'],
  ['paper-2', 'bg-1'],
  ['paper-0', 'bg-2'],
  ['paper-1', 'bg-2'],
  ['paper-2', 'bg-2'],
  ['paper-0', 'bg-3'],
  ['paper-1', 'bg-3'],
  ['paper-2', 'bg-3'],
  // The white reading sheet and the cards on it: ink-0 headings and links, ink-1 body,
  // ink-2 only as placeholder and disabled pagination.
  ['ink-0', 'reading'],
  ['ink-1', 'reading'],
  ['ink-2', 'reading', 4.5, 'placeholder'],
  ['ink-0', 'reading-1'],
  ['ink-1', 'reading-1'],
  ['ink-0', 'reading-2'],
  ['ink-1', 'reading-2'],
  // Accent button on every surface: white label on the fill (one accent, no hover shade).
  ['#ffffff', 'accent'],
  // The button and the wordmark against what they sit on (non-text / logotype, 3:1).
  ['accent', 'bg-0', 3.0, 'wordmark on the header'],
  ['accent', 'bg-1', 3.0, 'button on level 1'],
  ['accent', 'bg-2', 3.0, 'button on the booking band'],
  ['accent', 'reading', 3.0, 'button on the reading sheet'],
  // Form validity messages on level 1 and on the reading sheet.
  ['success', 'bg-1', 3.0, 'secondary'],
  ['danger', 'bg-1', 3.0, 'secondary'],
  // Code blocks and the search modal inside the light sheet keep the dark palette.
  ['paper-0', 'bg-2', 4.5, 'code block'],
  ['paper-1', 'bg-2', 4.5, 'code block'],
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
