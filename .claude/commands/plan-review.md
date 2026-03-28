Cross-AI plan review: invoke Codex and Gemini as reviewers, synthesize findings, and present patch preview for human approval.

Argument: $ARGUMENTS (required — path to the plan file to review)

## Step 1: Validate

Verify the plan file at `$ARGUMENTS` exists and is a markdown file. Stop if not found.

## Step 1b: Resumption detection

Derive `{plan-slug}` from the plan filename stem.

Check if `.claude/review-output/iterations/{plan-slug}/plan-hash.txt` exists:

1. **If exists**: Compute SHA256, compare against stored hash:
   - **Match** → resumption, set `iteration = max_iter + 1`.
   - **Mismatch** → rename to `{plan-slug}-archived-{timestamp}`, set `iteration = 1`.
2. **If not exists** → set `iteration = 1`.

## Step 2: Invoke reviewers

```bash
bash tools/plan-review/run-reviewers.sh \
  --plan-file "$ARGUMENTS" \
  --output-dir ".claude/review-output" \
  --iteration {N} \
  --iteration-context-file ".claude/review-output/iterations/{plan-slug}/iteration-context.md"
```

Use a 610-second timeout.

## Step 3: Parse verdicts (fail-closed)

Read `.claude/review-output/codex-verdict.json` and `gemini-verdict.json`.

**Parsing rule:** JSON parse failure → treat as `ERROR`. Validate: `verdict` in {PASS, PASS_WITH_EDITS, BLOCK, ERROR}, `findings` is array, each finding has `severity`, `category`, `description`, `plan_section`.

## Step 4: Synthesize findings

### 4a. Deduplication
**Dedup key:** `plan_section` + `category` + `description_hash` (first 60 chars, lowercased, whitespace-collapsed, persistence prefix stripped).

### 4b. Conflict detection
1. Verdict conflict: one PASS/PASS_WITH_EDITS, other BLOCK.
2. Severity conflict: same dedup key, one critical/major, other minor/info.

### 4c. Aggregate verdict
- Conflicts → `NEEDS_HUMAN_REVIEW`
- Both ERROR → `ERROR`
- One ERROR → use other reviewer only
- Either BLOCK → `BLOCK`
- Either PASS_WITH_EDITS → `PASS_WITH_EDITS`
- Both PASS → `PASS`

## Step 5: Report

Display structured results. Omit empty sections.

## Step 6: Branch on aggregate verdict

| Aggregate | Iteration | Action |
|-----------|-----------|--------|
| `PASS` | any | Success. Ask user to proceed. |
| `PASS_WITH_EDITS` | 1-2 | Patch preview → await approval |
| `PASS_WITH_EDITS` | 3 | Stop, surface findings, trigger lessons (Step 7) |
| `BLOCK` | 1-2 | Patch preview (critical+major) → await approval |
| `BLOCK` | 3 | Stop, surface findings, trigger lessons (Step 7) |
| `NEEDS_HUMAN_REVIEW` | any | Stop, present conflicts |
| `ERROR` (both) | any | Stop, report failures |
| `ERROR` (one) | any | Continue with other reviewer |

If human approves: save snapshot, apply changes, generate iteration context, re-invoke.

**Convergence guard:** If dedup keys identical between iterations, stop early.

## Step 7: Lessons & decisions

For each `major`+ addressed finding:
1. Draft CLAUDE.md rule candidate → present individually → if approved, delegate to doc-updater
2. Check for vault lesson candidates → present individually → if approved, run `/vault-insight`
3. Any architectural decisions in this plan worth an ADR? If so, create in `neurogenesis-vault/decisions/` using vault-note skill schema.
