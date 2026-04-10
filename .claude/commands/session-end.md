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

### 5. Update documentation (delegated to vault-manager agent)

Quality gates passed. Delegate vault writes to the `vault-manager` agent from the vault-manager plugin.

a. Resolve the vault path explicitly to avoid ambiguity:

```bash
VAULT_PATH="neurogenesis-vault"
```

b. Collect changed files for codemap diff-aware staleness flagging:

```bash
CHANGED_FILES=$(git diff --name-status HEAD)
```

c. Spawn the vault-manager agent with the following parameters:

- `--vault-path neurogenesis-vault`
- Session summary: `$ARGUMENTS`
- Modified files: from step 1
- Changed files: `$CHANGED_FILES`

The agent performs (per the canonical agent spec at `/home/hive-admin/projects/flashcard-tools/plugins/vault-manager/agents/vault-manager.md` § Scenario 1):

1. Determines the next session number and creates `neurogenesis-vault/sessions/session-NNN-{slug}.md` with the correct schema
2. Updates touched feature notes' `updated` timestamp and Key Files
3. Reconciles `sessions/_index.md` and `features/_index.md`
4. Flags stale codemap notes in diff-aware mode using the changed-files list
5. Updates relevant backlog items
6. Reviews `neurogenesis-vault/_inbox/session-candidates.md`:
   - Presents each entry to the user with context
   - User confirms: promote to ADR/lesson, skip, or edit
   - Approved entries become notes via internal `/vault-decision` or `/vault-insight` flow
   - Draft file is cleared of reviewed entries
7. Returns a concise summary of what was created/updated

d. Architecture doc update (unchanged from pre-plugin behavior): only update docs if structural changes were made (new pages, components, config). This remains the responsibility of `/session-end`, not the vault-manager agent.

e. Lesson check (unchanged): if the session involved a debugging session > 30 min with non-obvious root cause, an incident, a non-obvious integration quirk, or a rejected-alternative rationale worth preserving, invoke `/vault-insight` explicitly (the vault-manager plugin version).

f. Decision check (unchanged): if non-trivial architectural decisions were made and not already captured via `DECISION:` markers, invoke `/vault-decision` explicitly.

g. Mem0 memory harvest (unchanged — this is project-local, not plugin territory):

Audit the full conversation context for durable knowledge. Write a structured prose summary covering:
- Technical decisions and their rationale
- Behavioral corrections from the user ("stop doing X", "always ask before Y")
- Workflow preferences discovered (naming conventions, design philosophy)
- Discovered constraints or non-obvious behaviors
- Open questions for next session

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
