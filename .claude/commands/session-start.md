Load context for a development session on the neurogenesis-blog project.

No arguments required.

## Steps

1. **Read root context**: Read `CLAUDE.md` (repo root) to understand project conventions and commands.

2. **Read recent session history**: Read `neurogenesis-vault/sessions/_index.md`, then read the last 2-3 session notes (by highest session number) for detailed context.

3. **Read backlog**: Read `neurogenesis-vault/backlog/_index.md`.

4. **Query Mem0 for cross-session context** (if available):

   ```bash
   curl -s -X POST http://localhost:8888/search \
     -H "Content-Type: application/json" \
     -d '{"query":"neurogenesis-blog recent decisions and constraints","user_id":"Luis Gordon","agent_id":"neurogenesis","limit":5}' 2>/dev/null
   ```

   Include relevant results in the output under a "### Mem0 Context" section. If Mem0 is unreachable, report:
   ```
   ⚠️ Mem0 is down — session will lack cross-session memory context.
   Run: cd /opt/mem0 && docker compose up -d
   ```

5. **Check git status**: Run `git status --short` to see any uncommitted work.

6. **Check knowledge vault**: If `neurogenesis-vault/` exists:
   a. Read `neurogenesis-vault/features/_index.md` and note any features relevant to the session scope. Include 1-2 relevant features in the output summary.
   b. Read `neurogenesis-vault/lessons/_index.md`. If any critical or important lessons exist, include up to 3 in the output under a "### Relevant Lessons" section. If none exist, omit the section entirely.

## Output

Produce a concise summary (max 40 lines) with these sections:

```
## Session Context: neurogenesis-blog

### Recent Work
- {3-5 bullet points from last 2-3 session notes}

### Uncommitted Changes
- {git status summary, or "Clean"}

### Top Backlog Items
- {3-5 highest priority items from backlog}

### Relevant Features (from knowledge vault)
- {1-2 features from neurogenesis-vault/features/_index.md, or "None identified" if vault is empty}

### Relevant Lessons
- {Up to 3 critical/important lessons — omit this section entirely if none exist}

### Mem0 Context
- {2-5 most relevant cross-session memories from Mem0, or "Mem0 unavailable" if unreachable — omit this section entirely if no relevant results}

### Reminders
- {Any critical constraints from CLAUDE.md relevant to upcoming work}
```

Keep it terse — this is a quick orientation, not a deep dive.
