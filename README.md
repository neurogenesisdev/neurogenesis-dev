# neurogenesis.dev

Source of [neurogenesis.dev](https://neurogenesis.dev), my freelance site and blog. I build websites and automations for independent professionals, small businesses and creators; this site is the first item in that portfolio, and I designed, built and run it myself.

## Stack

| Part | Choice |
|---|---|
| Framework | Astro 6, TypeScript, static output |
| Styling | Tailwind CSS 4, design tokens documented in `DESIGN.md` |
| Content | MDX with content collections (`content/blog`, `content/projects`) |
| Hosting | Cloudflare Pages, with one Pages Function for the contact form |
| Deploy | GitHub Actions on every push to `main` |

## What it does

- **Two languages.** Business and legal pages exist in English (`/`) and German (`/de/`) with a language switch; articles are in English. A lint step fails the build if a page is missing its twin.
- **Articles.** MDX with series navigation, table of contents, reading progress, related posts, tags, RSS, KaTeX maths, Mermaid diagrams, code copy buttons and link previews generated at build time.
- **Search.** Full-text search over the built site with Pagefind, no external service.
- **Social images.** Open Graph images are generated per page during the build.
- **Contact.** A form handled by a Cloudflare Pages Function. Third-party embeds such as videos load only after a click.
- **Scheduled publishing.** Articles are written in Obsidian, copied into the repo by a script, and published on their date by a scheduled workflow.
- **Checks.** ESLint, type checking, a colour contrast check, the language twin check and a design check that asserts the tokens in a real browser.

## Layout

```
src/pages        routes (EN at /, DE under /de/)
src/components   one Astro component per file
src/i18n         all interface copy in both languages
content/         articles and project pages (MDX)
functions/       Cloudflare Pages Function for the contact form
scripts/         build-time generators, linters, deploy script
.github/         deploy and scheduled publishing workflows
neurogenesis-dev/  project notes: requirements, decisions, plans, session logs
```

The `neurogenesis-dev/` folder is the working record of how the site was built with coding agents: requirements, specifications, decisions and session logs. The `.claude/` folder holds the agent rules, commands and hooks used for that.

## Run it

Requires Node 22 or later.

```sh
npm install
npm run dev        # dev server
npm run build      # link previews, OG images, static build, search index
npm run lint       # ESLint + contrast, language twin and design checks
```

## Reuse

The code is public to be read. No licence is granted for the text, the design or the brand; ask if you want to reuse something.

## Contact

Luis Gordon, Frankfurt am Main: [neurogenesis.dev/contact](https://neurogenesis.dev/contact)
