Cross-AI spec review: invoke Codex and Gemini as reviewers, synthesize findings, and present patch preview for human approval.

Argument: $ARGUMENTS (required — path to the specification file to review)

## Step 1: Validate

Verify the spec file at `$ARGUMENTS` exists and is a markdown file. Stop if not found.

## Step 1b: Resumption detection

Derive `{spec-slug}` from the spec filename stem (e.g., `rss-feed` from `rss-feed.md`).

Check if `.claude/review-output/spec-review/iterations/{spec-slug}/plan-hash.txt` exists:

1. **If exists**: Compute SHA256 of the current spec file:
   - **Linux/macOS**: run `sha256sum "$ARGUMENTS" | awk '{print $1}'`
   Compare against the stored hash:
   - **Match** → this is a resumption. Find the highest iteration index across `iter-*-codex-verdict.json` and `iter-*-gemini-verdict.json` files in the directory. Set `iteration = max_iter + 1`.
   - **Mismatch** → the spec was substantially rewritten. Rename the directory to `{spec-slug}-archived-{timestamp}` and set `iteration = 1`.

2. **If not exists** → set `iteration = 1`.

3. If `iteration = 1`, the script will create the `iterations/{spec-slug}/` directory and write `plan-hash.txt`.

## Step 2: Invoke reviewers

Run the runner script:

```bash
bash tools/plan-review/run-reviewers.sh \
  --plan-file "$ARGUMENTS" \
  --template-file ".claude/templates/spec-review-prompt.md" \
  --output-dir ".claude/review-output/spec-review" \
  --iteration {N} \
  --iteration-context-file ".claude/review-output/spec-review/iterations/{spec-slug}/iteration-context.md"
```

Use a 610-second timeout.

## Step 3: Parse verdicts (fail-closed)

Read both verdict files:
- `.claude/review-output/spec-review/codex-verdict.json`
- `.claude/review-output/spec-review/gemini-verdict.json`

**Parsing rule:** Attempt to parse each file as JSON. If parsing fails for ANY reason, treat that reviewer's result as `ERROR` immediately. Do NOT attempt to extract JSON from mixed content.

Validate required fields:
- Top-level: `verdict` must be one of `PASS`, `PASS_WITH_EDITS`, `BLOCK`, `ERROR`. `findings` must be an array.
- Per-finding: `severity`, `category`, `description`, `plan_section` (all strings, non-empty). Missing fields → treat entire verdict as `ERROR`.

## Step 4: Synthesize findings

### 4a. Deduplication
**Dedup key:** `plan_section` + `category` + `description_hash` (first 60 chars, lowercased, whitespace-collapsed, persistence prefix stripped).

### 4b. Conflict detection (2 rules only)
1. **Verdict conflict:** One PASS/PASS_WITH_EDITS, other BLOCK.
2. **Severity conflict:** Same dedup key, one critical/major, other minor/info.

### 4c. Aggregate verdict
- Conflicts → `NEEDS_HUMAN_REVIEW`
- Both ERROR → `ERROR`
- One ERROR → use other reviewer only
- Either BLOCK → `BLOCK`
- Either PASS_WITH_EDITS → `PASS_WITH_EDITS`
- Both PASS → `PASS`

## Step 5: Report

Display structured results with agreed/codex-only/gemini-only findings. Omit empty sections.

## Step 6: Branch on aggregate verdict

| Aggregate | Iteration | Action |
|-----------|-----------|--------|
| `PASS` | any | Success → Step 8 |
| `PASS_WITH_EDITS` | 1-2 | Patch preview → await approval |
| `PASS_WITH_EDITS` | 3 | Stop, surface findings, trigger lessons (Step 7) |
| `BLOCK` | 1-2 | Patch preview (critical+major only) → await approval |
| `BLOCK` | 3 | Stop, surface findings, trigger lessons (Step 7) |
| `NEEDS_HUMAN_REVIEW` | any | Stop, present conflicts |
| `ERROR` (both) | any | Stop, report failures |
| `ERROR` (one) | any | Continue with other reviewer |

If human approves patch: save snapshot, apply changes, generate iteration context, re-invoke (back to Step 2).

## Step 7: Lessons & decisions

For each `major`+ finding addressed across iterations:
1. Draft candidate CLAUDE.md rule → present individually → if approved, delegate to doc-updater
2. Check for vault lesson candidates → present individually → if approved, run `/vault-insight`
3. Any architectural decisions in this review worth an ADR? If so, create in `neurogenesis-vault/decisions/` using vault-note skill schema.

## Step 8: Post-review status update

On final PASS: "Spec approved. Update status to 'approved' in `{spec-path}` frontmatter and `specifications/_index.md`? (yes/no)"
