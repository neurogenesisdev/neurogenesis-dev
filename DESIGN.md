---
version: 3
name: neurogenesis.dev
description: "Dark, quiet, instant. Linear's token architecture with a black and greyscale palette, one blue for the one action, nateherk-style fluted light behind the ground, dennissnellenberg-style page choreography and hairline discipline. v3, 2026-11-18: draft 2 (Luis's decisions of 2026-11-09) as implemented on the design-v3 branch; the token source of site-design-system.md v3."
colors:
  # The one accent, Linear's indigo (decided 2026-11-09). Buttons, the header Contact
  # link, the wordmark. Nothing else. check-design.mjs asserts it in the browser: its
  # ACCENT constant must change to rgb(94, 106, 210) in the same commit.
  primary: "#5E6AD2"
  on-primary: "#FFFFFF"
  # Elevation levels (Linear slots, neurogenesis values). Level 0 is the page; each
  # step is one surface sitting on the one below. Slight cool bias from level 1 up.
  bg-level-0: "#0A0A0A"
  bg-level-1: "#101112"
  bg-level-2: "#161718"
  bg-level-3: "#1C1D1F"
  bg-translucent: "rgba(255,255,255,0.05)"
  # Text ladder. quaternary is for decoration and disabled states only (3.4:1 on level 0).
  text-primary: "#F7F8F8"
  text-secondary: "#A3A3A3"
  text-tertiary: "#8A8F98"
  text-quaternary: "#62666D"
  # Hairlines: the text colour at low alpha, never a solid grey (Dennis). One rule for
  # every level because alpha composites onto whichever ground it sits on.
  border-primary: "rgba(255,255,255,0.08)"
  border-secondary: "rgba(255,255,255,0.14)"
  border-strong: "rgba(255,255,255,0.22)"
  # Header fill once the page has scrolled (level 0 at 80 %, behind a 20 px blur).
  header-bg: "rgba(10,10,10,0.80)"
  # Fluted-glass shader palette, darkest to lightest. No accent in the glass.
  shader-0: "#0A0A0A"
  shader-1: "#101316"
  shader-2: "#171C23"
  shader-3: "#242B36"
  # The one light surface: article and legal bodies (decided 2026-11-09). Hairline rule
  # applies with ink at 17.5 % alpha.
  reading-bg: "#FFFFFF"
  reading-ink: "#1C1D20"
  reading-ink-2: "#404040"
  reading-hairline: "rgba(28,29,32,0.175)"
  # Form validity only. Never decorative.
  success: "#27A644"
  danger: "#EB5757"
typography:
  display:
    fontFamily: Inter
    fontSize: 3.5rem
    fontWeight: 590
    lineHeight: 1.05
    letterSpacing: -0.022em
    fontFeature: '"cv01", "ss03"'
  title-1:
    fontFamily: Inter
    fontSize: 2rem
    fontWeight: 590
    lineHeight: 1.125
    letterSpacing: -0.022em
    fontFeature: '"cv01", "ss03"'
  title-2:
    fontFamily: Inter
    fontSize: 1.5rem
    fontWeight: 590
    lineHeight: 1.33
    letterSpacing: -0.012em
    fontFeature: '"cv01", "ss03"'
  title-3:
    fontFamily: Inter
    fontSize: 1.25rem
    fontWeight: 590
    lineHeight: 1.33
    letterSpacing: -0.012em
    fontFeature: '"cv01", "ss03"'
  title-4:
    fontFamily: Inter
    fontSize: 1.0625rem
    fontWeight: 590
    lineHeight: 1.4
    letterSpacing: -0.012em
    fontFeature: '"cv01", "ss03"'
  body-lg:
    fontFamily: Inter
    fontSize: 1.0625rem
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0em
  body:
    fontFamily: Inter
    fontSize: 0.9375rem
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: -0.011em
  body-sm:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: -0.013em
  label:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: 510
    lineHeight: 1.5
    letterSpacing: -0.013em
  caption:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: 510
    lineHeight: 1.4
    letterSpacing: 0.08em
  wordmark:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: 590
    lineHeight: 1
    letterSpacing: 0.3em
  mono:
    fontFamily: JetBrains Mono
    fontSize: 0.8125rem
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0em
  prose:
    fontFamily: Inter
    fontSize: 1.0625rem
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: 0em
spacing:
  base: 4px
  1: 4px
  2: 8px
  3: 12px
  4: 16px
  5: 20px
  6: 24px
  8: 32px
  12: 48px
  16: 64px
  24: 96px
  container-x: 1.5rem
  section-y: 6rem
  section-y-sm: 4rem
  page-max: 64rem
  prose-max: 38rem
  header-h: 4rem
  tap-min: 44px
rounded:
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
components:
  # Only the schema sub-tokens live here; hover, border, focus and transition behaviour
  # is specified in prose under Components, Motion and Choreography.
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    height: 40px
    padding: "0 {spacing.5}"
  button-secondary:
    backgroundColor: "{colors.bg-level-1}"
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    height: 40px
    padding: "0 {spacing.5}"
  header:
    backgroundColor: "{colors.header-bg}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.label}"
    height: "{spacing.header-h}"
  # Wordmark text and border are the accent (see Components); as a logotype it is exempt
  # from the text-contrast rule, so the colour is stated in prose, not here.
  wordmark:
    backgroundColor: "transparent"
    typography: "{typography.wordmark}"
    rounded: "{rounded.sm}"
  hero:
    backgroundColor: "{colors.bg-level-0}"
    textColor: "{colors.text-primary}"
    typography: "{typography.display}"
  surface-hover:
    backgroundColor: "{colors.bg-translucent}"
  glass:
    backgroundColor: "{colors.shader-0}"
  glass-flute-1:
    backgroundColor: "{colors.shader-1}"
  glass-flute-2:
    backgroundColor: "{colors.shader-2}"
  glass-flute-3:
    backgroundColor: "{colors.shader-3}"
  marquee:
    backgroundColor: "{colors.bg-level-0}"
    textColor: "{colors.text-primary}"
    typography: "{typography.display}"
  marquee-dash:
    textColor: "{colors.text-quaternary}"
  section:
    backgroundColor: "{colors.bg-level-1}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.body}"
    padding: "{spacing.section-y} 0"
  card:
    backgroundColor: "{colors.bg-level-1}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.title-3}"
    rounded: "{rounded.lg}"
    padding: "{spacing.6}"
  card-hover:
    backgroundColor: "{colors.bg-level-2}"
    textColor: "{colors.text-primary}"
  step:
    backgroundColor: "{colors.bg-level-2}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.caption}"
    rounded: "{rounded.lg}"
    padding: "{spacing.6}"
  popover:
    backgroundColor: "{colors.bg-level-3}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.xl}"
    padding: "{spacing.4}"
  input:
    backgroundColor: "{colors.bg-level-1}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    height: 40px
    padding: "0 {spacing.3}"
  form-message-ok:
    textColor: "{colors.success}"
    typography: "{typography.body-sm}"
  form-message-error:
    textColor: "{colors.danger}"
    typography: "{typography.body-sm}"
  hairline:
    backgroundColor: "{colors.border-primary}"
    height: 1px
  hairline-secondary:
    backgroundColor: "{colors.border-secondary}"
    height: 1px
  hairline-strong:
    backgroundColor: "{colors.border-strong}"
    height: 1px
  project-row:
    backgroundColor: "{colors.bg-level-0}"
    textColor: "{colors.text-primary}"
    typography: "{typography.title-4}"
    rounded: "{rounded.md}"
    padding: "{spacing.4}"
  meta:
    textColor: "{colors.text-tertiary}"
    typography: "{typography.caption}"
  tag:
    backgroundColor: "transparent"
    textColor: "{colors.text-tertiary}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: "0 {spacing.2}"
  prose-dark:
    backgroundColor: "{colors.bg-level-0}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.prose}"
    width: "{spacing.prose-max}"
  prose-light:
    backgroundColor: "{colors.reading-bg}"
    textColor: "{colors.reading-ink}"
    typography: "{typography.prose}"
    width: "{spacing.prose-max}"
  prose-light-rule:
    backgroundColor: "{colors.reading-hairline}"
    height: 1px
  prose-light-muted:
    backgroundColor: "{colors.reading-bg}"
    textColor: "{colors.reading-ink-2}"
    typography: "{typography.body-sm}"
  code:
    backgroundColor: "{colors.bg-level-2}"
    textColor: "{colors.text-primary}"
    typography: "{typography.mono}"
    rounded: "{rounded.md}"
    padding: "{spacing.4}"
  footer:
    backgroundColor: "{colors.bg-level-0}"
    textColor: "{colors.text-tertiary}"
    typography: "{typography.body-sm}"
    padding: "{spacing.16} 0"
---

# neurogenesis.dev design system (v3)

## Overview

A quiet, dark workshop. Near-black ground with faint fluted light moving slowly behind it,
one blue for the one action, type that does the talking, and motion that answers you
instantly but arrives slowly. The site advertises Luis Gordon's web development and
automation work to small businesses and independents, so it must read as careful and
fast before it reads as impressive. Nothing on the page is coloured except the accent,
screenshots and media.

Sources, all measured (see `design-refs/output/*/NOTES.md`):

- **linear.app** gives the architecture: role-named levels, text and border ladders,
  named speeds and eases, a tokenised z-index stack, non-standard Inter weight stops
  (510, 590), and the scrolled-header recipe. Architecture only; the values are ours.
- **dennissnellenberg.com** gives the page choreography (entrance stagger, scroll
  reveals, a curtain page transition that names the destination, the scrolling name) and the
  hairline discipline: two grounds, one accent, borders as the text colour at low alpha.
- **nateherk.com** gives the ambient layer (Paper Shaders Fluted Glass, recoloured for a
  dark ground and tuned down), the ease-out temperament, soft stacked shadows and
  positive-tracked captions.
- **The current site** (design system v2, 2026-09-27) gives what stays: self-hosted
  Inter and JetBrains Mono, the 64 rem container and 38 rem
  reading column, the booking section as the one call to action, max two buttons per
  page, no blue text links, EN/DE twins, and the design gate in `check-design.mjs`.

Feel: Dennis's structure in Linear's clothes. The page is built like
dennissnellenberg.com (full-screen hero with a role line, the name as a scrolling strip,
a plain description of the work once you scroll, hairlines, one accent) and coloured
like linear.app. The v2 bands borrowed from chriswillx.com (navy, off-white, brown) are
retired. Every effect below has a job; if it cannot be named it is cut.

## Colors

The palette is black, five greys and one blue.

- **Primary (#5E6AD2):** the one accent, Linear's indigo. Primary buttons, the header
  Contact link, the wordmark text and border. Never a band, never running text, never a
  link, never in the ambient layer. White label on it (4.7:1). On level 0 the indigo
  itself measures 4.2:1, which is fine for the wordmark (WCAG exempts logotypes) and for
  the 2.5 px border, and is why it is never used for text.
- **Ground, levels 0 to 3 (#0A0A0A, #101112, #161718, #1C1D1F):** level 0 is the page
  and the hero. Level 1 is a card or a section that needs to read as a separate sheet.
  Level 2 is a card on a level-1 section, a code block, a hovered card. Level 3 is a
  popover or the mobile menu. Never skip a level; never put level 0 on level 1.
- **Text, primary to quaternary (#F7F8F8, #A3A3A3, #8A8F98, #62666D):** headings and
  links are primary; body is secondary; metadata, dates and captions are tertiary;
  quaternary is decoration (the marquee dash, disabled states) and is not for reading.
  Contrast on level 0: 18.6, 7.9, 6.1 and 3.4 to one (measured; quaternary fails AA for text).
- **Borders (white at 8 %, 14 %, 22 %):** every rule on the site is a hairline of the
  text colour at low alpha. Primary separates rows and outlines resting cards. Secondary
  outlines inputs, hovered cards and the scrolled header. Strong is a hovered input or
  secondary button. No solid grey borders anywhere.
- **Shader palette (#0A0A0A, #101316, #171C23, #242B36):** four greys from the page
  black to a cool slate, used only by the fluted-glass background. The lightest stop
  must stay darker than any text so the glass never competes with copy.
- **Reading surface (#FFFFFF with ink #1C1D20):** article and legal bodies read on
  white, the single light surface on the site. It follows the same hairline rule with
  ink at 17.5 % alpha, and the accent on it is the same indigo (4.7:1). Everything
  around the body (header, intro, newsletter, footer) stays on the dark levels, so the
  white sheet reads as paper laid on the desk, not as a second theme.
- **Success (#27A644) and danger (#EB5757):** form validity messages only.

Linear's light and glass themes are not adopted. One theme, dark.

## Typography

Inter Variable, self-hosted, with `cv01` and `ss03` on for the single-storey a and the
straight-legged R, which is the Linear cut of Inter. JetBrains Mono for code and tabular
data. Weights are variable-axis stops, not the 400/600/700 grid: **400 for reading, 510
for labels and buttons, 590 for every heading.** 680 is reserved and unused.

- **Display (3.5rem, 590, 1.05, −0.022em):** the hero name and the marquee only. On
  phones it falls to 2.25rem through `clamp(2.25rem, 6vw + 1rem, 3.5rem)`.
- **Title 1 to 4 (2 / 1.5 / 1.25 / 1.0625rem, 590):** section headings, card titles,
  list titles, eyebrow headings. Tracking tightens from −0.012em to −0.022em at 2rem,
  which is Linear's break and matches what the current site's −2.5 % was reaching for.
- **Body (0.9375rem, 1.6) and body-lg (1.0625rem):** interface copy and the offer line.
  **Prose (1.0625rem, 1.7)** is article text in the 38 rem column.
- **Label (0.875rem, 510):** buttons, nav links, form labels.
- **Caption (0.75rem, 510, +0.08em, uppercase):** eyebrows, dates, tags. The only
  letterspaced-up text besides the wordmark, following Nate's positive-tracked captions.
- **Wordmark (0.875rem, 590, +0.3em, uppercase):** "NEUROGENESIS DEV" in its 2.5 to
  3 px accent box, unchanged from v2.
- **Mono (0.8125rem):** inline code at 0.875em of its context, code blocks, tabular
  figures with `tabular-nums`.

Line length: prose 38 rem, interface copy no wider than 62 characters. Headings use
`text-wrap: balance`; German compounds keep `overflow-wrap: anywhere` in prose.

## Layout

- **Container 64 rem** with `clamp(1rem, 4vw, 2.5rem)` inline padding (Dennis's clamp
  model on Linear's page width). **Prose column 38 rem.** Header 4 rem, sticky.
- **Sections** are stacked full-width sheets on the elevation levels, replacing v2's
  five coloured bands. Vertical padding `clamp(4rem, 12vh, 6rem)` on desktop and 4 rem
  on phones. Two adjacent sections never share a level, which keeps the v2 adjacency
  rule and lets `check-design.mjs` keep enforcing it with level classes instead of tone
  classes.
- **Page skeleton**: hero on level 0 with the ambient layer → sections alternating level 1
  and level 0 → booking section on level 2 (the highest sheet on the page) behind a
  strong top hairline → footer on level 0 behind a hairline. The booking section stays on
  /, /services and /contact only, once each, and is the last section before the footer.
  Implemented as band tones `intro | level-0 | level-1 | booking | reading | footer`
  (`Band.astro`); `check-design.mjs` fails two adjacent bands on the same level.
- **Grid** is 12 columns inside the container; cards sit in three columns from 48 rem,
  one column below. Equal heights within a row.
- **Spacing** is a 4 px base; the usual steps are 8, 12, 16, 24, 32, 48, 64, 96 px. Use
  `gap`, not margins, between siblings.
- **Breakpoints** are Tailwind's (40, 48, 64, 80 rem) plus `xs 25rem` for the header.
  No per-width tuning beyond these.
- **Tap targets** at least 44 px. The sidenote float from 80 rem stays.
- **Z-index stack:** header 100, overlay 500, popover 600, search modal 700, toast 800,
  tooltip 1100, skip-nav 5000.

## Elevation & Depth

Depth comes from three things, in this order of importance: elevation levels, hairlines,
and the ambient glass. Shadows are rare.

- **Levels before shadows.** A card is level 1 with a primary hairline, not a shadow.
- **Soft stacked shadow (popovers, the search modal, the mobile menu only):**
  `0 1px 1px rgba(0,0,0,.15), 0 8px 24px -8px rgba(0,0,0,.5), 0 24px 48px -24px
  rgba(0,0,0,.6)`, Nate's three-layer softness in dark values. Nothing else casts.
- **Scrolled header:** transparent over the hero; once `html[data-scrolled]` is set, the
  header fills with `header-bg` behind `backdrop-filter: blur(20px)` and gains a
  secondary hairline underneath. 0.25 s ease-out.
- **Ambient layer (the home hero, and the hero only).** Measured on linear.app/intake
  on 2026-11-09: the "animation" there is a **15 s looping video**, 1920 × 1080, served
  as AV1 (623 KB), VP9 and H.264 sources, `autoplay muted loop playsinline inert`,
  `object-fit: cover` at **opacity 0.6**, fading in over 1 s on ease-out-cubic once
  `data-loaded` is set, with two SVG gradient masks (top 0–40 %, bottom 0–50 %) and an
  `::after` gradient that returns to level 0 over the last quarter. No canvas, no JS
  beyond setting the loaded flag. That is the recipe to copy, and it answers the portrait
  question: an abstract dark loop at 60 % behind a role line needs no face and looks
  identical on every device, because it is a file, not a shader.

  Production route (done 2026-11-18, `design-refs/tools/ambient/`): the loop is rendered
  offline in sandboxed headless Chromium from the Paper Shaders **warp** shader
  (`@paper-design/shaders` 0.0.82, Apache-2.0) in its `stripes` pattern, which gives the
  vertical ribbed light of Nate's fluted glass without his unlicensed port; the package's
  own `FlutedGlass` is an image filter and does not apply. 540 frames at 30 fps, the last
  3 s cross-faded into the first 3 s for a seamless 15 s loop, encoded AV1 / VP9 / H.264
  at 1920 × 1080 with the first frame as the JPEG poster (`public/media/ambient.*`).

  Render parameters (`configs/ambient.json`):

  ```
  colors: [shader-0, shader-1, shader-2, shader-3]   shape stripes   rotation 90
  shapeScale 0.08  proportion 0.7  softness 0.8
  distortion 0.12  swirl 0.25  swirlIterations 3   speed 0.25
  ```

  Nate's live shader ran at intensity 0.18, cursor strength 0.45, time scale 0.3 on a
  pale palette, which is what reads as too much. A quarter-speed drift on a palette whose
  lightest stop stays below every text colour turns distortion into texture, and a file
  has no pointer term at all. The layer is masked to level 0 before the hero ends, so the
  marquee below it never shares a viewport with a moving background.
  `prefers-reduced-motion` shows the poster frame only. It replaces the v2 intro gradient.

## Shapes

- **6 px** on buttons, inputs, inline code and the wordmark's inner box.
- **8 px** on code blocks and project rows.
- **12 px** on cards and media tiles; **16 px** on the search modal and popovers.
- **Full** on tags and the dot before the page-transition label. No circles elsewhere.
- Hairlines are 1 px. The wordmark border is 2.5 px (3 px from `xs`), the one thick
  stroke on the site.

## Components

**Button, primary.** Accent fill, white label at 510, 40 px tall, 20 px side padding,
6 px radius. Hover underlines the label at 4 px offset (v2 rule: a darker fill would be a
second blue); an optional 1 px lift is allowed. Max two buttons per page inside `main`;
the header Contact is chrome and not counted. Label EN "Book a call", DE „Gespräch
buchen".

**Button, secondary.** Translucent fill, primary text, secondary hairline; hover goes to
the strong hairline. For the rare second action (e.g. "All services →" if it must be a
button; it normally stays a text link).

**Header.** 4 rem, sticky, z 100, transparent then blurred as above. Wordmark left,
nav links in label type at text-secondary, hover to text-primary over 0.16 s; Contact
as the primary button at 32 px height; EN/DE switch; mobile menu on level 3.

**Hero.** Home: full viewport (`min-height: 100svh`, header included) on level 0
over the ambient layer, like dennissnellenberg.com, nateherk.com and linear.app/intake.
Other pages: content height, no ambient layer. Layout follows Dennis and the intake
page, not v2's centred block: left-aligned inside the container, text sitting in the
lower half. Eyebrow in caption type at text-tertiary (name and city, e.g. "Luis Gordon
· Berlin"); **H1 is the role line** in display type, two short lines at most; one
sentence in body-lg at text-secondary under it; no button (the booking section follows).
The three target groups leave the hero and become the first section below it ("What I
do"), which is where Dennis puts his description too. A small scroll cue at the bottom
right of the text in caption type. The foot of the screen, about two sevenths of the
viewport (`min-height: 28svh`, more on wide screens), is the name marquee (revised 2026-11-19 after
staging: Luis wants the name inside the first screen as on dennissnellenberg.com). Copy
is drafted outside this file (copy.ts / web-presence.md).

**Marquee.** The name in display weight at `18vw`, text-primary, across the foot of the
hero: at that size "Luis Gordon" is a little wider than the screen, so the name never
reads twice in one view (Luis, second staging round 2026-11-19: several repeats on one
screen looked like a placeholder; Dennis's name is longer and set larger). Repeats are
separated by an en dash at text-quaternary with 0.25 em of air on both sides, Dennis's
hyphen; two identical copies of the strip so a −50 % translation loops without a seam.
The strip is at least 28 svh tall and grows with the type on wide screens. Two motions
(revised 2026-11-19 after staging, where the scroll-only version stood still): the track
drifts left on a clock, one copy per 40 s (≈ 90 px/s on desktop), and the first viewport
of scroll pushes the strip a further 20 vw left (CSS scroll timeline), so scrolling
visibly speeds it up. The ambient layer is masked out before the foot of the hero, so
the name moves over plain level 0, never over the moving loop. The strip is
`overflow: clip`, not hidden: a hidden overflow is a scroll container and a view
timeline inside it measures the strip's own, never-changing scroll (the staging bug).
Static under reduced motion. Mobile: same, at the clamped size. If the page feels busy,
the drift goes first, then the strip, never the ambient layer.

**Card.** Level 1, primary hairline, 12 px radius, 24 px padding, title in title-3,
body in body at text-secondary. Hover: border to secondary, ground to level 2, 0.16 s.
Three across from 48 rem.

**Project row.** Full-width link, 16 px padding, bottom hairline. Date range in caption
at text-tertiary on the left; title in title-4 with ↗, summary in body, three to five
tags. Hover: translucent ground, 0.16 s; the title gets an underline, nothing turns blue.

**Steps.** Level 2 boxes on a level 1 section (the inverse of cards), number in caption,
equal height, stack on phones.

**Booking section.** Level 2 with a strong top hairline (level 1 would collide with the
section above it on every page where it sits last); centred title-1, one line at
text-secondary, the primary button. The one call to action; no email in it.

**Forms.** Level 1 inputs, secondary hairline, focus moves the border to text-primary
and adds a 2 px accent ring at 2 px offset. Validity in success and danger only.
Turnstile invisible.

**Footer.** Level 0, top hairline, page list in label at text-primary, three columns
with caption headings, full-width hairline, © and six icons at text-tertiary.

### Motion

One temperament: **ease-out.** Everything you cause responds on the first frame and
settles; everything that enters arrives and settles; the few things that leave ease in.

- Speeds: `quick .1s` (colour on links, focus rings), `regular .16s` (buttons, cards,
  rows, nav), `slow .25s` (header fill, menu open), `reveal .7s` (sections entering on
  scroll), `entrance 1s` (hero and page load), `curtain .65s / .7s` (the page-transition
  curtain in and out), `drift 40s` (one marquee cycle). Nothing else.
- Curves: `ease-out-quint cubic-bezier(.23,1,.32,1)` for anything that moves or fades;
  `ease-out-quad cubic-bezier(.25,.46,.45,.94)` for colour-only changes;
  `ease-out-expo cubic-bezier(.16,1,.3,1)` for entrances; `ease-in-out-quart
  cubic-bezier(.76,0,.24,1)` for the page-transition curtain only (Dennis's curve: the
  curtain both arrives and leaves). `ease-in-quart` is retired with the cover.
  Tailwind's default `cubic-bezier(.4,0,.2,1)` is retired.
- `prefers-reduced-motion`: keep opacity fades, drop every translation, stop the
  marquee and the glass. Fewer and gentler, not off.

### Choreography

- **Page load.** Header and wordmark are present at once. The ambient video fades in
  over 1 s as it loads; the eyebrow, H1 and sentence rise 24 px and fade in over 1 s on
  ease-out-expo with a 0.08 s stagger after a 0.2 s delay. Nothing waits for the video;
  the hero text is readable at opacity 1 in the no-JS build and over the poster frame.
- **Scroll reveals.** Each section's heading and first row of children rise 2 em and
  fade over 0.7 s on ease-out-expo when the section is 10 % into the viewport, once.
  Native CSS scroll-driven animation or one IntersectionObserver; no scroll library,
  no smooth-scroll hijack.
- **Page transition.** Astro's `<ClientRouter>` with a curtain (the dennissnellenberg.com
  model, adopted 2026-11-19 after the plain cover-and-reveal was judged too quick and
  mute on staging): a level-0 curtain with curved top and bottom edges rises from below
  over 0.65 s on ease-in-out-quart while the next page loads; the destination's name
  (Home, Services, Projects, …, else the page's H1) fades in with a 6 px accent dot and
  holds 0.25 s; the curtain lifts away upwards over 0.7 s and the hero entrances start
  again behind it. About two seconds in all. The root view transition has no animation
  of its own; the swap happens behind the curtain. Contact and the footer links load
  fully (Turnstile), without a curtain. Skipped under reduced motion.
- **Marquee** as specified above: a slow drift, sped up by the first viewport of scroll.
- **Ambient layer** as specified above; a video loop, or the live shader as fallback.
- **Not adopted:** magnetic buttons, Locomotive-style smooth scroll, the spinning-globe
  and loader animations, Linear's dot plot.

## Do's and Don'ts

- **Do** name every colour by role and pour values into slots; **don't** add a hex that
  has no token.
- **Do** keep one accent for one action; **don't** use blue for links, bands, icons or
  the glass.
- **Do** separate with hairlines of the text colour; **don't** use solid grey borders or
  shadows on resting cards.
- **Do** make hovers answer on the first frame at 0.16 s; **don't** reuse Tailwind's
  symmetric default curve or go past 0.25 s on anything the user triggers.
- **Do** keep the ambient layer darker than the text and masked out before the marquee;
  **don't** let two moving layers share a viewport.
- **Do** keep two buttons per page, the booking section once, EN and DE twins, self-hosted
  fonts and the design gate; **don't** add client JS beyond the glass, the marquee, the
  reveals and the router.
- **Do** keep `check-design.mjs` (levels, ACCENT = the indigo, hero rule) and
  `check-contrast.mjs` (the pairs per level and on the reading sheet) green; they are the
  acceptance gate of `site-design-system.md` v3, whose token source is this file.

Decided 2026-11-09 (Luis): reading surface white as the single light exception;
accent Linear indigo `#5E6AD2`; home hero full viewport; page transitions built as
drafted and judged on staging; marquee kept but scroll-driven; the site follows
dennissnellenberg.com's structure in linear.app's palette.

Implemented 2026-11-18 (branch `design-v3`): tokens in `global.css` with contextual
`fg-*`, `line*` and `surface*` utilities set per band; `Hero.astro` + `Marquee.astro`;
fixed header with the scroll-driven fill; `ClientRouter` with the curtain transition
(2026-11-19); scroll reveals; the ambient loop rendered offline (see Elevation & Depth).

Still open:

1. **Hero copy:** the role line and the sentence in `copy.ts` are proposals (EN
   "Freelance web developer & automation engineer", DE "Freiberuflicher Web- &
   Automatisierungsentwickler"); Luis decides, then web-presence.md follows.
2. **Page transition and marquee:** judged on staging 2026-11-19. Luis liked the levels
   and the transition, wanted the name in the first screen, the marquee moving and a
   slower transition that names the destination; all three are in. Second look pending.
3. **Portrait:** not needed for this hero. When a photo exists it goes on /about, as v2
   already places it.
