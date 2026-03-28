---
globs: "**/*.ts,**/*.tsx"
---
- TypeScript strict, no `any` (use `unknown` + narrowing)
- Type-only imports: `import type { Foo }`
- Named exports (no default except Astro page routes)
- Switch on union types must have exhaustive `default: never` check
- Prefer interfaces for objects, types for unions
- Zod schemas in `content.config.ts` define content collection types
