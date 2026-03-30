Run quality gates (typecheck → lint → lint:content → astro check → build) for the project.

No arguments required.

## Quality gate commands

Run checks **sequentially** (stop on first failure):

```bash
npm run typecheck
npm run lint
npm run lint:content
npx astro check
npm run build
```

Use a 3-minute timeout for `npm run build`.

## Output

Report a summary table with pass/fail per check. On failure, show the **first 15 lines** of output only.

```
## Quality Gates

| Check | Status |
|-------|--------|
| typecheck | PASS |
| lint | PASS |
| lint:content | PASS |
| astro check | PASS |
| build | PASS |

No failures.
```

On failure:

```
| Check | Status |
|-------|--------|
| typecheck | PASS |
| lint | FAIL |
| lint:content | — |
| astro check | — |
| build | — |

### lint
{first 15 lines of lint output}
```

Notes:
- Use `—` for checks that were skipped due to an earlier failure
- If a check fails, do NOT continue to the next check
