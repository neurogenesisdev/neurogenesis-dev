Create a specification draft by gathering context, spawning parallel researcher agents, and synthesizing findings.

Argument: $ARGUMENTS (required — feature description or PRD requirement note name)

## Phase 1: Context gathering

1. Read root `CLAUDE.md` for project constraints.
2. Read `neurogenesis-vault/requirements/_index.md`, identify the matching requirement note by keyword, and read it. If `$ARGUMENTS` contains a specific requirement filename, read that note directly.
3. Read `neurogenesis-vault/codemap/_index.md` for current project structure (if it exists).
4. Read `neurogenesis-vault/features/_index.md` — identify related feature notes. Read the summary callout of any related features.
5. Read `neurogenesis-vault/specifications/_index.md` — check for existing specs on this topic to avoid duplicates. If a spec already exists, inform the user and ask whether to create a new one or update the existing one.
6. Read `neurogenesis-vault/lessons/_index.md` — check for lessons related to this feature area.

## Phase 2: Parallel research

Spawn 3-5 researcher agents (`.claude/agents/researcher.md`) simultaneously via the Agent tool, each investigating a different concern:

1. **Existing code state**: What code already exists? Which files need modification? What patterns are established?
2. **Content schema impact**: Does this affect content collections or Zod schemas? What frontmatter changes are needed?
3. **Test & build impact**: What tests exist? What build steps are affected? What quality gate changes are needed?
4. **Deployment impact**: Any Cloudflare Pages configuration changes? New routes?
5. **Vault knowledge**: What do feature notes, lessons, and decisions say about this area?

If fewer concerns apply, spawn fewer agents (minimum 3). Wait for all to complete.

## Phase 3: Spec draft

Synthesize research into a specification note:

1. **Frontmatter**: `type: specification`, `status: draft`, `parent_feature`, `requirement_section` (wikilink to requirement or "N/A"), `created`/`updated` (today), `tags`.
2. **Summary callout**: One-sentence overview.
3. **Scope**: In scope / explicitly excluded.
4. **Acceptance Criteria**: GIVEN/WHEN/THEN format, numbered AC-1, AC-2, etc.
5. **Component Boundaries**: Files, ownership.
6. **Edge Cases & Error Handling**.
7. **Dependencies**: Prerequisites, deployment order.
8. **Research Findings**: Summarize each researcher's report.
9. **Related**: Wikilinks to relevant features, existing specs.
10. **Key Decisions**: List any non-trivial architectural or design decisions made during spec authoring. For each, note the decision, the choice made, and brief rationale. Flag any that warrant a standalone ADR in `neurogenesis-vault/decisions/`.

Present draft to user: "Write this spec to `neurogenesis-vault/specifications/{kebab-case-name}.md`? (yes / edit first / cancel)"

- **yes**: Write file + add row to `neurogenesis-vault/specifications/_index.md`.
- **edit first**: Wait for user edits, then write.
- **cancel**: Stop.

## Phase 4: Next steps

Tell the user: "Spec draft created at `{path}`. Review and edit, then run `/spec-review {path}` to send through the review council."

Do NOT auto-invoke `/spec-review`.
