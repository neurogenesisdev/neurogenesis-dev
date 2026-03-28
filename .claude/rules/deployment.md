---
globs: "**/wrangler.*,**/astro.config.*"
---
- Deploy staging first, verify, then production — never skip staging
- Use `npm run deploy:staging` (not manual build + deploy)
- Cloudflare Pages: DNS already configured for neurogenesis.dev
- Build must pass with zero errors before deploying
- `npx astro check` must pass — catches template type errors the TS compiler misses
- Content limits: Cloudflare Pages has 25MB max file size, 20k max files
