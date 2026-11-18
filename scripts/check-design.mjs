// Design-system gate over the built site (site-design-system.md v3 §8; tokens in DESIGN.md).
// Part 1 reads every HTML page in dist/ and fails (exit 1) when a page breaks a rule:
//   1. the first band is the intro band, the last one the footer;
//   2. no two adjacent bands share a band class or an elevation level (the footer sits
//      behind a hairline and is exempt from the level rule);
//   3. the booking band sits on /, /services and /contact (EN + DE), once, and nowhere
//      else; it holds the Booking module and nothing else does;
//   4. at most two buttons per page (inside <main>; the header's Contact button-link is
//      site chrome and not counted);
//   5. no retired token or string anywhere in dist/ (HTML, CSS, JS), no "30-minute"
//      inside a link or button;
//   6. the result pages (/contact/sent, /contact/error, EN + DE) are the one exception to
//      "H1 + one line": intro with the H1 only → the message on level 1 → footer;
//   7. the home pages (EN + DE) open with the full-viewport hero over the ambient layer.
// Part 2 opens every page in headless Chromium and compares computed colours: wordmark
// border, wordmark text, header Contact and every button must all render the accent.
// Bands are the elements Band.astro renders: <section|footer class="band band-<tone>">.
// Run after a build; `npm run lint` expects dist/ to be current.
// The browser is the system Chromium, driven over the DevTools protocol with Node's own
// WebSocket: no dependency. CHROME_BIN overrides the binary. It runs with its sandbox: the
// flag that disabled it is retired (vault rule, 2026-11-18).
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { delimiter, extname, join, normalize, relative, sep } from 'node:path';

const DIST = join(process.cwd(), 'dist');
const TONES = ['intro', 'level-0', 'level-1', 'booking', 'reading', 'footer'];
// Elevation level of each tone (DESIGN.md v3, Layout): two adjacent sections never share one.
const LEVEL = { intro: 0, 'level-0': 0, 'level-1': 1, booking: 2, reading: 'white', footer: 0 };
const HOME_PAGES = new Set(['index.html', 'de/index.html']);
const MAX_BUTTONS = 2;
// Paths in dist/ that carry the booking band.
const BOOKING_PAGES = new Set([
  'index.html',
  'de/index.html',
  'services/index.html',
  'de/services/index.html',
  'contact/index.html',
  'de/contact/index.html',
]);
// Where the contact function redirects to (design system §5, R5).
const RESULT_PAGES = new Set([
  'contact/sent/index.html',
  'contact/error/index.html',
  'de/contact/sent/index.html',
  'de/contact/error/index.html',
]);
// The accent, Linear's indigo #5E6AD2 (DESIGN.md v3, decided 2026-11-09). Changing
// --color-accent in global.css means changing this line too.
const ACCENT = 'rgb(94, 106, 210)';

// Retired by the R3 sweep and by v2. Matched case-insensitively in every text file of dist/.
const FORBIDDEN = [
  'accent-text',
  'accent-hover',
  // v2 bands and tokens retired by v3 (2026-11-18).
  'band-content',
  'band-intro-from',
  'band-intro-to',
  'surface-0',
  'hairline-dark',
  '#16263b',
  '#eeeae6',
  '#1f6feb',
  'rgb(31, 111, 235)',
  'Folgt in Kürze',
  'Stay in the loop',
  'Book a 30-minute call',
  '30-Minuten-Erstgespräch',
];
// The old button label. The settled copy keeps "30-minute call" in running text (price
// line, process step 1, FAQ 1), so the phrase is forbidden where a label lives: inside
// links and buttons. Lower-cased, it also matches the German "30-Minuten-…".
const FORBIDDEN_IN_ACTIONS = ['30-minute'];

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

function checkPage(html, path) {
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
    if (i === 0) return;
    const prev = list[i - 1];
    if (band.tone === prev.tone) {
      errors.push(`bands ${i} and ${i + 1} are both "${band.tone}"`);
    } else if (band.tone !== 'footer' && LEVEL[band.tone] === LEVEL[prev.tone]) {
      errors.push(`bands ${i} (${prev.tone}) and ${i + 1} (${band.tone}) share level ${LEVEL[band.tone]}`);
    }
  });

  const booking = list.filter((b) => b.tone === 'booking');
  const expected = BOOKING_PAGES.has(path) ? 1 : 0;
  if (booking.length !== expected) {
    errors.push(`${booking.length} booking band(s), expected ${expected} on this route`);
  }
  if (booking.some((b) => !b.tag.includes('data-module="booking"'))) {
    errors.push('a booking band without the Booking module');
  }
  for (const [tag] of html.matchAll(/<[a-z][^>]*\bdata-module="booking"[^>]*>/g)) {
    if (!classTokens(tag).includes('band-booking')) errors.push('Booking module is not on band-booking');
  }

  if (RESULT_PAGES.has(path)) {
    const order = list.map((b) => b.tone).join(' → ');
    if (order !== 'intro → level-1 → footer') {
      errors.push(`result page: bands are "${order}", expected "intro → level-1 → footer"`);
    }
    const inside = (tone) =>
      new RegExp(`<section\\b[^>]*\\bband-${tone}\\b[^>]*>([\\s\\S]*?)</section>`).exec(html)?.[1] ?? '';
    const intro = inside('intro');
    if (!/<h1\b/.test(intro)) errors.push('result page: no H1 in the intro');
    if (/<p\b/.test(intro)) errors.push('result page: the intro holds a line, expected the H1 only');
    if (!/<p\b[^>]*\bdata-result="(?:sent|error)"/.test(inside('level-1'))) {
      errors.push('result page: no message on the level-1 band');
    }
  }

  if (HOME_PAGES.has(path)) {
    const hero = /<section\b[^>]*\bid="hero"[^>]*>([\s\S]*?)<\/section>/.exec(html)?.[1] ?? '';
    if (!hero) errors.push('home: no hero section');
    if (!/\bmin-h-svh\b/.test(hero)) errors.push('home: the hero is not the full viewport (min-h-svh)');
    if (!/data-hero-ambient/.test(hero)) errors.push('home: the hero has no ambient layer');
    if (!/<video\b/.test(hero) || !/<img\b[^>]*ambient-poster/.test(hero)) errors.push('home: ambient layer without video and poster');
    if (!/class="marquee\b/.test(hero)) errors.push('home: no marquee under the hero');
  }

  const main = /<main\b[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1] ?? '';
  const buttons = [...main.matchAll(/<(?:a|button)\b[^>]*>/g)].filter(([tag]) => {
    const tokens = classTokens(tag);
    return tokens.includes('btn') || tokens.includes('bg-accent');
  }).length;
  if (buttons > MAX_BUTTONS) {
    errors.push(`${buttons} buttons, at most ${MAX_BUTTONS} allowed`);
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

if (pages.length === 0) {
  console.error('check-design: no HTML pages in dist/');
  process.exit(1);
}

for (const file of pages) {
  const html = readFileSync(file, 'utf-8');
  const errors = checkPage(html, rel(file));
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

// ── Part 2: computed colours in the browser ─────────────────────────────────

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function findBrowser() {
  const names = ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable'];
  const candidates = [
    process.env.CHROME_BIN,
    ...names.flatMap((name) => (process.env.PATH ?? '').split(delimiter).map((dir) => join(dir, name))),
  ];
  return candidates.find((path) => path && existsSync(path));
}

/** Serves dist/ on a free local port. */
function serve() {
  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    let file = join(DIST, path);
    if (!file.startsWith(DIST)) file = DIST;
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Starts headless Chromium and resolves with its DevTools port. */
async function launch(binary, profile) {
  const child = spawn(
    binary,
    [
      '--headless=new',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100; i++) {
    if (existsSync(portFile)) {
      const port = Number(readFileSync(portFile, 'utf-8').split('\n')[0]);
      if (port > 0) return { child, port };
    }
    if (child.exitCode !== null) break;
    await sleep(100);
  }
  child.kill();
  throw new Error(`${binary} did not open a DevTools port`);
}

/** One tab, driven over the DevTools protocol. */
async function openTab(port) {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error('DevTools socket failed'));
  });
  let id = 0;
  const pending = new Map();
  const listeners = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) pending.get(message.id)?.(message);
    else listeners.get(message.method)?.(message.params);
  };
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      pending.set(++id, resolve);
      socket.send(JSON.stringify({ id, method, params }));
    });
  const once = (method, ms) =>
    Promise.race([new Promise((resolve) => listeners.set(method, resolve)), sleep(ms)]);
  return { send, once, close: () => socket.close() };
}

// Runs in the page. Hidden elements count too: their colour is what shows once they do.
const READ_COLOURS = `(() => {
  const found = [];
  const add = (what, element, property) =>
    found.push({ what, value: element ? getComputedStyle(element)[property] : 'missing' });
  const mark = document.querySelector('header [data-wordmark]');
  add('wordmark text', mark, 'color');
  for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
    add('wordmark border ' + side.toLowerCase(), mark, 'border' + side + 'Color');
  }
  add('header Contact', document.querySelector('header a.btn'), 'backgroundColor');
  document.querySelectorAll('main .btn, main .bg-accent').forEach((button) => {
    add('button "' + button.textContent.trim() + '"', button, 'backgroundColor');
  });
  return JSON.stringify(found);
})()`;

async function checkColours() {
  const binary = findBrowser();
  if (!binary) {
    console.error('FAIL  colour check: no Chromium found (chromium, google-chrome or CHROME_BIN)');
    return 1;
  }
  const profile = mkdtempSync(join(tmpdir(), 'check-design-'));
  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  let browser;
  let problems = 0;
  try {
    browser = await launch(binary, profile);
    const tab = await openTab(browser.port);
    await tab.send('Page.enable');
    await tab.send('Network.enable');
    // Only dist/ is under test: third-party scripts (Turnstile on /contact) stay out.
    await tab.send('Network.setBlockedURLs', { urls: ['https://*'] });
    await tab.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });

    for (const file of pages) {
      const loaded = tab.once('Page.loadEventFired', 10_000);
      await tab.send('Page.navigate', { url: `${origin}/${rel(file)}` });
      await loaded;
      const reply = await tab.send('Runtime.evaluate', { expression: READ_COLOURS, returnByValue: true });
      const found = JSON.parse(reply.result?.result?.value ?? '[]');
      const wrong = found.filter((entry) => entry.value !== ACCENT);
      if (found.length === 0 || wrong.length > 0) {
        problems += Math.max(wrong.length, 1);
        console.error(`FAIL  ${rel(file)}  colours`);
        if (found.length === 0) console.error('        nothing to read: the page did not load');
        for (const entry of wrong) console.error(`        ${entry.what}: ${entry.value}, expected ${ACCENT}`);
      } else {
        const buttons = found.length - 6;
        console.log(
          `PASS  ${rel(file)}  ${ACCENT}: wordmark text, wordmark border, header Contact, ${buttons} button(s)`
        );
      }
    }
    tab.close();
  } catch (error) {
    problems++;
    console.error(`FAIL  colour check: ${error.message}`);
  } finally {
    browser?.child.kill();
    server.close();
    await sleep(200);
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
  return problems;
}

failed += await checkColours();

if (failed > 0) {
  console.error(`Design check: ${failed} problem(s) in ${pages.length} page(s)`);
  process.exit(1);
}
console.log(`Design check: ${pages.length} pages pass, one accent (${ACCENT})`);
