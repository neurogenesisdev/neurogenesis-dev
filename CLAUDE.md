# neurogenesis.dev

Astro blog on Cloudflare Pages — clean minimal dark design (Linear/Vercel/Raycast aesthetic).

## CRITICAL Constraints
- **NEVER** commit secrets — use `wrangler secret put` or environment variables
- **NEVER** include real secrets in plan files, specs, or memory notes — use placeholders and reference the runtime secrets file path
- **NEVER** add inline styles — Tailwind/CSS custom properties only
- **NEVER** add client-side JS unless explicitly needed (Astro islands)
- **ALWAYS** validate content schemas with Zod in `content.config.ts`
- **ALWAYS** self-host fonts (no external CDN requests)
- **ALWAYS** deploy staging first, verify, then production

## Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Astro dev server (localhost:4321) |
| `npm run build` | Production build |
| `npm run preview` | Preview production build locally |
| `npm run typecheck` | tsc --noEmit |
| `npm run lint` | eslint src/ |
| `npm run lint:fix` | eslint src/ --fix |
| `npm run check` | Astro diagnostics (template types, missing imports) |
| `npm run deploy:staging` | Build + deploy to staging |
| `npm run deploy` | Build + deploy to production |

## Deployment

- **Platform**: Cloudflare Pages via Wrangler
- **Domain**: neurogenesis.dev (DNS on Cloudflare)
- **Flow**: staging deploy → verify → production deploy

## Session Workflow

`/session-start` → implement → `/check` → `/session-end "summary"` → deploy if needed → commit and push.

**Lesson capture**: Before finishing a session, check for non-obvious debugging insights worth preserving — run `/vault-insight "description"`.

## Tooling

Full reference: `neurogenesis-dev/tools/_index.md`. Plugin/MCP availability depends on current environment config.

### Project Commands
| Command | When to Use |
|---------|-------------|
| `/session-start` | Beginning of every session — loads context |
| `/session-end "summary"` | End of every session — quality gates, vault updates, commit prep |
| `/check` | Before deploying or committing — runs typecheck → lint → astro check → build |
| `/review` | Review uncommitted changes against project conventions |
| `/spec-create` | Designing a new feature or increment — creates spec with parallel researchers |
| `/spec-review` | After spec draft — cross-AI review (Codex + Gemini, up to 3 iterations) |
| `/plan-review` | After plan draft — cross-AI plan review |
| `/vault-insight "desc"` | Captured a non-obvious debugging insight worth preserving (vault-manager plugin) |
| `/vault-decision "desc"` | Capture an architectural decision as an ADR (vault-manager plugin) |
| `/vault-refresh [scope]` | Periodic vault maintenance — features, tools, backlog, wikilinks, codemap, indexes (vault-manager plugin) |
| `/vault-validate [scope]` | Read-only schema check; reports violations without writing (vault-manager plugin) |

**Vault plugin commands**: `/vault-insight`, `/vault-decision`, `/vault-refresh`, `/vault-validate` are provided by the `vault-manager` plugin (canonical source: `/home/hive-admin/projects/flashcard-tools/plugins/vault-manager/`). See [[tools/vault-manager-plugin]] for the local reference.

### Key Skills (auto-invoked when relevant)
| Skill | When to Use |
|-------|-------------|
| `frontend-design` | **Any UI/component work** — creates distinctive, production-grade interfaces. Use for new pages, components, visual redesigns |
| `brainstorming` | Before any creative work — features, components, modifications. Explores intent before implementation |
| `writing-plans` | Multi-step task with a spec or requirements — creates implementation plan |
| `executing-plans` | Have a written plan to execute — guides implementation with review checkpoints |
| `test-driven-development` | Implementing any feature or bugfix — write tests first |
| `systematic-debugging` | Any bug, test failure, or unexpected behavior — before proposing fixes |
| `subagent-driven-development` | Plan has independent tasks — parallelize with subagents |
| `verification-before-completion` | About to claim work is done — run verification first |
| `chrome-devtools` | Browser debugging, performance audits, a11y testing, network inspection |
| `vault-note` | Creating/updating knowledge vault notes (features, decisions, sessions, lessons) |
| `claude-api` | Building apps with Claude API or Anthropic SDK |

### MCP Servers
| Server | When to Use |
|--------|-------------|
| `cloudflare` | **Check deployment status**, list workers, query analytics — use after deploys or to verify CF Pages state |
| `chrome-devtools` | **Visual debugging** — navigate pages, take screenshots, inspect DOM/network, Lighthouse audits, a11y checks |
| `github` | PRs, issues, code search, branch management — use for any GitHub operations |
| `context7` | **Library docs lookup** — query current docs for Astro, Tailwind, any framework. Use instead of guessing API syntax |
| `serena` | **Semantic code analysis** — find symbols, trace references, understand architecture without reading full files |
| `playwright` | **Browser test automation** — end-to-end testing, form filling, screenshot comparison |

### CLI Tools
| Tool | When to Use |
|------|-------------|
| `ob sync --path neurogenesis-dev/` | **Sync vault to Obsidian cloud** — after vault changes, before ending session |
| `ob publish --path neurogenesis-dev/` | Publish vault to Obsidian Publish site |
| `rtk gain` | Check token savings analytics (meta command — use directly) |
| `codex` / `gemini` | Cross-AI review — invoked by `/spec-review` and `/plan-review`, rarely used directly |
| `gh` | GitHub CLI — PRs, issues, releases |
| `curl -s http://localhost:8888/health` | Mem0 health check — expect `{"status":"ok","initialized":true}` |
| `cd /opt/mem0 && docker compose ps` | Check all 3 Mem0 services (mem0, postgres, neo4j) |
| `cd /opt/mem0 && docker compose logs mem0 --tail 20` | Debug Mem0 server issues |

## Documentation

| Document | Location |
|----------|----------|
| Knowledge vault | `neurogenesis-dev/CLAUDE.md` (full navigation index) |
| Requirements | `neurogenesis-dev/requirements/_index.md` |
| Backlog | `neurogenesis-dev/backlog/_index.md` |
| Mem0 operational guide | `neurogenesis-dev/tools/mem0-memory.md` |
| Mem0 server + config | `/opt/mem0/` (server.py, config.json, docker-compose.yaml) — system-level, outside repo |
| Mem0 ingestion + hook scripts | `tools/mem0-ingest/` |

Detailed tool documentation: `neurogenesis-dev/tools/_index.md`

## Repository Structure

```
neurogenesis-dev/
├── astro.config.mjs          # MDX, sitemap, Tailwind v4 (Vite), shiki, rehype-autolink
├── src/
│   ├── content.config.ts     # Content collection schemas (blog, projects)
│   ├── components/           # Astro components (.astro)
│   ├── layouts/              # BaseLayout, PostLayout
│   ├── pages/                # File-based routing
│   ├── styles/               # global.css (Tailwind v4 + custom properties)
│   └── lib/                  # Utility functions
├── content/
│   ├── blog/                 # MDX blog posts
│   └── projects/             # Project entries (YAML)
├── public/                   # Static assets, fonts, favicon, manifest
├── references/               # Visual references (screenshots) — match, don't describe
├── scripts/                  # Build scripts (icon generation)
├── neurogenesis-dev/       # Obsidian knowledge vault
│   └── CLAUDE.md             # Vault navigation (see Documentation above)
├── tools/                    # Build and review runner scripts
└── .claude/rules/            # Glob-scoped convention rules (5 files)
```

<!--
This snippet is installed manually into a project's root CLAUDE.md per the
vault-manager plugin README. It enables automatic DECISION:/LESSON: marker
capture to the vault inbox without any hook infrastructure.

Source: plugins/vault-manager/claude-md-snippet.md
Spec:   memogenesis-vault/specifications/vault-manager-plugin.md § 4.4
-->

## Vault marker capture (vault-manager plugin)

When you write a line beginning with `DECISION:` or `LESSON:` in any response, you MUST also append a one-line entry to the vault inbox in the same turn, before completing the response.

**Resolving the vault inbox path (runtime discovery, every append):**

1. Check for `.claude/vault-manager.local.md` at project root. If it exists and contains a `vault_path` key, use that path.
2. Otherwise use the explicit glob `neurogenesis-dev/_inbox/` — the vault folder in this repo is `neurogenesis-dev/` (it contains a top-level `_index.md`). Do not fall back to a generic `*-vault/` scan; this repo's vault folder does not end in `-vault`.
3. **Vault folder exists** (or explicit `vault_path` from step 1) → append to `neurogenesis-dev/_inbox/session-candidates.md`.
4. **Vault folder missing** → do not attempt the append. Report inline: `Cannot auto-capture marker: neurogenesis-dev/ vault directory not found. Run /vault-decision or /vault-insight manually if capture is needed.` Continue with the response.

The `vault_path` override in `.claude/vault-manager.local.md` remains the portable escape hatch for other projects that share this globally installed plugin.

**Entry format:**
`- [DECISION|LESSON] YYYY-MM-DD HH:MM UTC: <one-sentence summary of the marker>`

Use UTC to avoid confusion when sessions span midnight or cross timezones.

**If the inbox file does not exist**, create it with this header before appending:

```
# Session Candidates — draft

Decisions and lessons flagged during sessions, awaiting review at /session-end.
```

**Marker usage:**
- `DECISION:` — architectural or design choice with rationale (trade-off, pattern adoption, pivot)
- `LESSON:` — non-obvious constraint, integration quirk, pitfall, or "gotcha" discovered

At `/session-end`, vault-manager reviews this file and prompts you to create ADRs or lesson notes for approved entries.

## Agent notes (2026-09-14)
- Inside the Claude Code sandbox `git status` lists home dotfiles (`.bashrc`, `.zshrc`, `.mcp.json`, …) as untracked in the project root. They are not in the repo. Never `git add -A`; add files by name.
- `npm run build` fails in the sandbox (tsx IPC socket). Gate: `node --import tsx scripts/generate-link-previews.ts && node --import tsx scripts/copy-katex-assets.ts && node --import tsx scripts/generate-og-images.ts && astro build && npx pagefind --site dist && npm run check && npm run lint`.
- `npm run check` has one known pre-existing error in `src/plugins/rehype-sidenotes.ts` (`ariaHidden` typing). Any other error is a real failure. Backlog: fix it.
- The build rewrites `public/katex/katex.min.css` after a katex update; commit that change with the dependency bump, not with feature work.
- `/services` gate (FDR-005) is open since R2 (2026-09-27): `SERVICES_LIVE = true` in `src/lib/constants.ts` puts Services in the header/footer nav and drops the noindex on `/services` and `/de/services`; the sitemap no longer filters them. Setting it back to `false` hides the link and restores noindex, but the sitemap filter in `astro.config.mjs` must then be re-added by hand.
- `/work` was renamed to `/projects` in R2 (`/work*` 301s in `public/_redirects`); the page component is still `src/components/pages/Work.astro`.

## Agent notes (2026-09-27, R3 sweep)
- Design system: `~/dev/freelance-practice/business/site-design-system.md`. Every page is intro band → content band(s) → footer, built from the modules in `src/components/` (`Band`, `Intro`, `AboutIntro`, `Cards`, `Steps`, `Booking`, `Newsletter`, `ProjectList`, `List`, `Footer`). Pages compose modules and never restyle them.
- Band tones are `intro | content | reading | booking | footer` (`.band-*` in `global.css`); see the v2 notes below. The light-grey band and `accent-text` are gone; the accent is for buttons, the header Contact link and the wordmark only. Links take the band's text colour + underline.
- All page copy lives in `src/i18n/copy.ts` (typed, EN + DE); shell strings in `src/i18n/ui.ts`. Page files under `src/pages/` only pass `lang`. Legal body text stays where it was (`ImpressumPage.astro`, `privacy.astro`, `datenschutz.md`).
- `npm run lint` now ends with `scripts/check-design.mjs`, which reads `dist/` — build first. It forbids "30-minute" inside links and buttons only: the settled copy uses the phrase in running text.
- `src/pages/de/404.astro` is moved to `dist/de/404.html` by the `de-404` hook in `astro.config.mjs` (Cloudflare Pages serves the nearest `404.html`).
- The newsletter form needs `PUBLIC_CONVERTKIT_FORM_ID`; without it a local build renders the "coming soon" fallback. For screenshots: `PUBLIC_CONVERTKIT_FORM_ID=0000000 npx astro build`.

## Agent notes (2026-09-27, S2 contact form)
- `/contact` posts to the Pages Function `functions/api/contact.ts` (honeypot → validation → Turnstile siteverify → Brevo) and is answered with a 303 to `/contact/sent` or `/contact/error` (`/de/contact/…`). Those four pages are noindex and filtered out of the sitemap in `astro.config.mjs`.
- Secrets `BREVO_API_KEY` and `TURNSTILE_SECRET_KEY` are Cloudflare Pages secrets (production + preview), never in the repo. `PUBLIC_TURNSTILE_SITE_KEY` is a GitHub repository variable; unset, the build uses Cloudflare's always-pass test site key.
- `wrangler pages deploy dist` compiles `./functions` from the working directory, so deploys must run from the repo root. Check: `npx wrangler pages functions build --outdir <tmp>`.
- Local test: build, then `npx wrangler pages dev dist -b TURNSTILE_SECRET_KEY=<Cloudflare's always-pass test secret> -b BREVO_API_KEY=dummy` and `curl -X POST` to `/api/contact`; a dummy Brevo key ends in the error redirect. The function logs the failed stage and a status code only.
- `public/_headers` allows `challenges.cloudflare.com` on `/contact*` and `/de/contact*` only: the rule detaches the site-wide CSP (`! Content-Security-Policy`) and sets its own, because two CSP headers would both be enforced.

## Agent notes (2026-09-27, design system v2)
- v2 of `site-design-system.md` overrides v1 and S1/S2. Navy (`band-booking`, `#16263B`) is back and means one thing: `Booking.astro` (H2, one line, button) on `/`, `/services`, `/contact` and their DE twins. The Contact module is gone; `/about` has neither booking nor contact.
- One accent, `--color-accent: #1F6FEB` = `rgb(31, 111, 235)`, the colour the header Contact button rendered on 2026-09-27. No hover shade, no opacity steps. Every button carries `.btn` (`global.css`); hover underlines the label. Changing the accent means changing `ACCENT` in `scripts/check-design.mjs` too.
- `check-design.mjs` has a browser pass: it serves `dist/`, starts the system Chromium (`CHROME_BIN` overrides) over the DevTools protocol and compares the computed colours of wordmark text, wordmark border, header Contact and every `.btn`. No Playwright, no dependency. No Chromium → the gate fails.
- `Newsletter.astro` takes `tone`: `reading` on `/articles` and `/newsletter` (default), `content` under an article. Article pages are not in a production build while every post is a draft; check them with `astro dev`.
- Project tags: three to five per entry (Zod), one level of abstraction — language, framework, platform/host, core tool. The date column of `/projects` shows `year`; the entries carry no date range.
- `pkill -f <pattern>` inside a compound Bash command also matches the shell running it: write the pattern as `'http.serve[r] 4175'` or kill by PID.

## Agent notes (2026-09-28, R5)
- `/about` has two layouts behind `ABOUT_LAYOUT` in `src/lib/constants.ts` (`'A'` ships; `'B'` puts the three text blocks into the intro band). The blocks are one component, `AboutBlocks.astro`; every heading on `/about` is a `ColumnHeading` (left edge of the 608px column). Screenshots of both: `.shots/r5/about-A-*`, `about-B-*`. Once Luis has chosen, delete the constant and the unused branch.
- Layout A's intro has two sub-variants from md up behind `ABOUT_INTRO` (`'center'` ships, `'right'` is the other; phones are the same in both): screenshots `.shots/r5/about-intro-center-*`, `about-intro-right-*`. In `'center'` the photo is absolutely positioned against the name block, so it needs `max-w-none` (the block is narrower than 240px), and between 768 and 791px its left edge sits inside the 16px gutter (12px at 768).
- To build the other variant without touching `dist/`: flip the constant, `npx astro build --outDir <dir inside the repo>`, flip it back. An `--outDir` on another filesystem (the session scratchpad under `/tmp`) fails with `EXDEV` when Astro moves the images.
- Intro gradient: flat to 55 %, end `--color-band-intro-to: #707070` (paper-0 on it 4.74:1). `#737373` is the lightest end that keeps paper-0 at 4.5:1 (4.54:1); `#747474` fails. Only paper-0 may sit on the intro band.
- `Intro.astro`: `hero` (home only: 65svh, text at mid-height, line one step larger), slot `second` (/contact email line), no line at all on the result pages. `check-design.mjs` rule 6 holds `/contact/sent` and `/contact/error` (+ DE) to intro (H1 only) → content (message, `data-result`) → footer.
- Turnstile runs in Invisible mode: the box sits inside the submit block of `ContactForm.astro` and has no height. Without `PUBLIC_TURNSTILE_SITE_KEY` the build uses Cloudflare's invisible always-pass test key (`1x…BB`); the test secret is unchanged. `check-design.mjs` and screenshots block `https://*`, so the widget is only exercised by a browser run with network.
- Threads is gone from `SOCIAL_LINKS`, the footer (five icons) and `/about`.
- EN copy is American spelling; code comments are not copy and were left as they are. Legal dates still use the `en-GB` format ("28 September 2026").
