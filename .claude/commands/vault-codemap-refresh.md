Scan the codebase and codemap notes, then report discrepancies for human review. This is a read-only sweep — do NOT modify any files.

No arguments required.

## Steps

### 1. Collect all codemap notes

Read `neurogenesis-vault/codemap/_index.md` for the complete inventory. Also glob `neurogenesis-vault/codemap/**/*.md` (excluding `_index.md`) to catch any notes not yet indexed.

For each note, extract the `path` frontmatter field — this is the source file it documents.

### 2. Collect all source files

Glob the project's src directory:
- `src/**/*.{ts,tsx,astro}`

Filter out files not worth documenting:
- Files in `__tests__/`, `test/`
- Type-only files (`*.d.ts`)
- Auto-generated files
- Trivial re-exports (files < 10 lines with only import/export statements)

### 3. Cross-reference

**Orphaned notes**: For each codemap note, check if the source file at its `path` field still exists. If not → **orphaned**.

**Stale notes**: For each codemap note, check if `stale: true` in frontmatter → **stale (needs content update)**.

**Undocumented files**: For each significant source file from step 2, use Grep for `path: {file}` in `neurogenesis-vault/codemap/`. If no match → **undocumented**.

### 4. Report

Display a categorized report. Do NOT make any file changes.

```
## Codemap Health Report

### Orphaned notes ({N})
| Note | Last path | Updated |
|------|-----------|---------|

### Stale notes ({N})
| Note | Source path | Flagged since |
|------|------------|---------------|

### Undocumented files ({N})
| Source file | Likely role |
|-------------|-------------|

### Summary
- {T} total codemap notes ({S} stale, {O} orphaned)
- {U} undocumented source files
```

Omit empty sections.

### 5. Suggest next steps

Based on findings, suggest (but do not execute):
- Which orphaned notes to remove
- Which stale notes to prioritize
- Which undocumented files are strong candidates for codemap notes

**IMPORTANT**: This command is read-only. Present the report and wait for the user to decide.
