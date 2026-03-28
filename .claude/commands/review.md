Review uncommitted code changes against project conventions and security constraints.

Argument: $ARGUMENTS (optional — specific files or commit range. If omitted, reviews all uncommitted changes.)

## Instructions

Delegate this review to the `reviewer` agent by launching it with subagent_type "general-purpose" and the following prompt. If the reviewer agent file exists at `.claude/agents/reviewer.md`, use it as an agent instead.

### What to review

- If no argument: review all uncommitted changes (`git diff` + `git diff --cached`)
- If specific files: review only those files
- If a commit range (e.g., `HEAD~3..HEAD`): review that range

### Review checklist

Read `CLAUDE.md` first, then check:

**TypeScript:**
- Strict mode compliance — no `any`, use `unknown` with narrowing
- Type-only imports where applicable (`import type { ... }`)
- Named exports (no default except page routes)

**Astro:**
- Zero client JS unless explicitly needed
- Content via `getCollection()` / `getEntry()`
- Props typed with interfaces
- View Transitions used correctly

**Styling:**
- Tailwind classes only — no inline styles
- CSS custom properties for design tokens
- No external font/CDN imports

**Content:**
- Frontmatter matches Zod schema
- Dates ISO 8601, tags lowercase/hyphenated

**Security:**
- No hardcoded secrets, API keys, or tokens
- No external script tags
- DOMPurify if rendering user HTML

**SEO & Accessibility:**
- Meta tags present (title, description, OG)
- Semantic HTML, alt text on images
- Heading hierarchy

### Output format

```
## Code Review

### Critical (must fix)
- {issue with file:line reference}

### Warnings (should fix)
- {issue with file:line reference}

### Suggestions (nice to have)
- {issue with file:line reference}
```

Limit to 3-5 bullets per category. Focus on real issues, not style nitpicks.
