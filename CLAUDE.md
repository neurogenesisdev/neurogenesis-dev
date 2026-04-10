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

Full reference: `neurogenesis-vault/tools/_index.md`. Plugin/MCP availability depends on current environment config.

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
| `/vault-insight "desc"` | Captured a non-obvious debugging insight worth preserving |
| `/vault-codemap-refresh` | Suspect codemap notes are stale — scans codebase vs docs |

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
| `ob sync --path neurogenesis-vault/` | **Sync vault to Obsidian cloud** — after vault changes, before ending session |
| `ob publish --path neurogenesis-vault/` | Publish vault to Obsidian Publish site |
| `rtk gain` | Check token savings analytics (meta command — use directly) |
| `codex` / `gemini` | Cross-AI review — invoked by `/spec-review` and `/plan-review`, rarely used directly |
| `gh` | GitHub CLI — PRs, issues, releases |
| `curl -s http://localhost:8888/health` | Mem0 health check — expect `{"status":"ok","initialized":true}` |
| `cd /opt/mem0 && docker compose ps` | Check all 3 Mem0 services (mem0, postgres, neo4j) |
| `cd /opt/mem0 && docker compose logs mem0 --tail 20` | Debug Mem0 server issues |

## Documentation

| Document | Location |
|----------|----------|
| Knowledge vault | `neurogenesis-vault/CLAUDE.md` (full navigation index) |
| Requirements | `neurogenesis-vault/requirements/_index.md` |
| Backlog | `neurogenesis-vault/backlog/_index.md` |
| Mem0 operational guide | `neurogenesis-vault/tools/mem0-memory.md` |
| Mem0 server + config | `/opt/mem0/` (server.py, config.json, docker-compose.yaml) — system-level, outside repo |
| Mem0 ingestion + hook scripts | `tools/mem0-ingest/` |

Detailed tool documentation: `neurogenesis-vault/tools/_index.md`

## Repository Structure

```
neurogenesis-blog/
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
├── scripts/                  # Build scripts (icon generation)
├── neurogenesis-vault/       # Obsidian knowledge vault
│   └── CLAUDE.md             # Vault navigation (see Documentation above)
├── tools/                    # Build and review runner scripts
└── .claude/rules/            # Glob-scoped convention rules (5 files)
```
