Complete the current development session with quality gates, documentation, and commit preparation.

Argument: $ARGUMENTS (required — brief summary of what was accomplished this session)

## Steps

### 1. Check for changes

Run `git status --short` to identify what files have changed.

### 2. Run quality gates

Run the quality gates using `lint:fix` (not `lint`) to auto-fix what's possible:

```bash
npm run typecheck && npm run lint:fix && npx astro check && npm run build
```

### 3. Show lint:fix changes (if any)

After running `lint:fix`, check if it modified any files:

```bash
git diff --stat
```

If `lint:fix` changed files, show the diff so the user can inspect what was auto-fixed.

### 4. If quality gates FAIL → STOP

Report the failures clearly and stop. Do not proceed to documentation or commits.

### 5. If quality gates PASS → Update documentation

1. **Create vault session note**: Determine the next session number:
   ```bash
   ls neurogenesis-vault/sessions/session-*.md | sort | tail -1
   ```
   Extract NNN from the filename, increment by 1. If no session files exist, start at 001.

   Create `neurogenesis-vault/sessions/session-NNN-brief-slug.md` using the `vault-note` skill schema:
   - `projects`: `[blog]`
   - `features`: wikilinks to relevant feature notes
   - `date`: today's date
   - Body: Summary callout, What was done, Key decisions, Files modified, Quality gates

2. **Update feature notes**: If a feature note exists in `neurogenesis-vault/features/` for work done this session, update its Key Files section and `updated` date.

3. **Update vault indexes**: Add rows to `neurogenesis-vault/sessions/_index.md` and `neurogenesis-vault/features/_index.md` if new notes were added.

4. **Backlog**: Update `neurogenesis-vault/backlog/` — update relevant item notes and `_index.md`.

5. **Codemap**: If structural changes were made (new pages, components, config), flag stale codemap notes in `neurogenesis-vault/codemap/`.

6. **Flag stale codemap notes**: Cross-reference modified source files against codemap notes:
   a. Run `git diff --name-status HEAD` to get changed files.
   b. Filter to files under `src/` — skip config, content, docs, vault files.
   c. For each changed file, use Grep for `path: {file-path}` in `neurogenesis-vault/codemap/`. If matched, set `stale: true` in frontmatter.
   d. Report flagged notes or "(No codemap notes flagged)".

7. **Decision check**: Review the session's key decisions. If any non-trivial architectural decisions were made (tech selection, pattern adoption, significant design choices), ask whether to create ADR note(s) in `neurogenesis-vault/decisions/`.

8. **Lesson check** (optional): If this session involved 30+ min debugging with non-obvious root cause, an incident, or a non-obvious constraint discovered, ask:
   ```
   ### Lesson candidate detected
   This session involved [brief description].
   Create a lesson note? (yes / skip)
   ```

9. **Harvest session memories to Mem0**

   Audit the full conversation context for **durable, non-secret knowledge only**. Write a structured prose summary covering:
   - Technical decisions and their rationale
   - Behavioral corrections from the user ("stop doing X", "always ask before Y")
   - Workflow preferences discovered (naming conventions, design philosophy)
   - Discovered constraints or non-obvious behaviors
   - Open questions for next session

   **Exclude**: raw command output, file contents, credentials, tokens, connection strings, and environment variable values. `redact.js` is a secondary safeguard, not the primary filter.

   Pipe the summary through the deterministic scanner, then POST to Mem0:

   ```bash
   REDACTED=$(echo "$SUMMARY_TEXT" | node tools/mem0-ingest/redact.js)
   curl -s -X POST http://localhost:8888/memories \
     -H "Content-Type: application/json" \
     -d "{\"messages\":[{\"role\":\"user\",\"content\":$(echo "$REDACTED" | python3 -c 'import sys,json; print(json.dumps(sys.stdin.read()))')}],\"user_id\":\"Luis Gordon\",\"agent_id\":\"neurogenesis\",\"app_id\":\"session\",\"run_id\":\"session-${SESSION_NUM}\"}"
   ```

   If Mem0 is unreachable, log a warning and continue — the vault note is the durable record:
   ```
   ⚠️ Mem0 save failed — session memories not captured. Re-run memory harvest when Mem0 recovers.
   ```

   Report: "Saved {N} memories to Mem0 for session {NNN}."

### 6. Show commit preparation

Display:
```
## Session Complete

### Changes ({N} files changed)
Suggested commit message:
> {concise message describing the changes}

### Ready to commit?
Confirm and I'll create the commit.
```

**IMPORTANT**: Do NOT auto-commit. Wait for explicit user confirmation.

### 7. Sync Obsidian vault

After the commit (or if no commit needed), sync the vault:

```bash
ob sync --path neurogenesis-vault
```

Report the sync summary (files pushed/pulled).
