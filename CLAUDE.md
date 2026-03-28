# neurogenesis.dev

Astro 5 blog on Cloudflare Pages — clean minimal dark design (Linear/Vercel/Raycast aesthetic).

## CRITICAL Constraints
- **NEVER** commit secrets — use `wrangler secret put` or environment variables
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
- **Auto-deploy**: Push to `main` triggers build + deploy (once configured)

## Session Workflow

`/session-start` → implement → `/check` → `/session-end "summary"` → deploy if needed → commit and push.

**Lesson capture**: Before finishing a session, check for non-obvious debugging insights worth preserving — run `/vault-insight "description"`.

## Documentation

| Document | Location |
|----------|----------|
| Build plan | `neurogenesis-vault/plans/build-plan.md` |
| Knowledge vault | `neurogenesis-vault/` (Obsidian vault) |
| Vault navigation | `neurogenesis-vault/CLAUDE.md` |
| Sessions | `neurogenesis-vault/sessions/` |
| Lessons | `neurogenesis-vault/lessons/` |
| Features | `neurogenesis-vault/features/` |
| Specifications | `neurogenesis-vault/specifications/` |
| Tools | `neurogenesis-vault/tools/` |
| Decisions | `neurogenesis-vault/decisions/` |
| Codemap | `neurogenesis-vault/codemap/` |
| Backlog | `neurogenesis-vault/backlog/_index.md` |
| PRD | `neurogenesis-vault/prd/_index.md` |

## Repository Structure

```
neurogenesis-blog/
├── astro.config.mjs          # MDX, Tailwind, sitemap, Cloudflare adapter, shiki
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
├── public/                   # Static assets, fonts
├── neurogenesis-vault/       # Obsidian knowledge vault
│   ├── prd/                  # Product requirements (flat chapters 01-12)
│   ├── features/             # Feature documentation
│   ├── codemap/              # Per-file source documentation
│   ├── tools/                # AI tooling notes (Claude Code, Codex, Gemini)
│   ├── decisions/            # Architecture Decision Records
│   ├── _templates/           # Templater templates for Obsidian
│   └── *.base                # Obsidian Bases dashboards
└── tools/                    # Review runner scripts
```
