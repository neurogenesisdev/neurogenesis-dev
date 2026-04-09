---
name: vault-note
description: When and how to create/update knowledge vault notes — features, decisions, sessions, lessons, codemap, specifications, plans, requirements, guides, references, profiles. Covers frontmatter schemas, naming conventions, and index maintenance.
---

# Vault Note Guide

Conventions for maintaining `neurogenesis-vault/` vault notes. Read `neurogenesis-vault/CLAUDE.md` for navigation.

## Note Types & Frontmatter

### Feature (`neurogenesis-vault/features/`)
```yaml
type: feature
status: planned | active | complete | deprecated
tags: []
created: YYYY-MM-DDTHH:MM:SSZ
updated: YYYY-MM-DDTHH:MM:SSZ
commit: ""
```
- **Filename**: `kebab-case.md` (e.g., `rss-feed.md`)
- **Body**: Summary callout, Key files (paths from repo root), Related (wikilinks)
- **When to create**: New feature designed or implemented
- **When to update**: Feature touched during a session — update Key files, status, `updated` date

### Decision (`neurogenesis-vault/decisions/`)
```yaml
type: decision
status: proposed | accepted | superseded | deprecated
impact: low | medium | high
created: YYYY-MM-DDTHH:MM:SSZ
commit: ""
```
- **Filename**: `adr-NNN-descriptive-title.md` (increment from last ADR number)
- **Body**: Summary callout, Context, Decision, Alternatives considered, Consequences
- **When to create**: Non-trivial architectural choice made (tech selection, pattern adoption)

### Session (`neurogenesis-vault/sessions/`)
```yaml
type: session
session_number: NNN
created: YYYY-MM-DDTHH:MM:SSZ
projects:
  - blog
tags: []
features:
  - "[[feature-name]]"
commit: ""
```
- **Filename**: `session-NNN-brief-slug.md`
- **Body**: Summary callout, What was done, Key decisions, Files modified, Quality gates
- **When to create**: At session-end, after quality gates pass

### Lesson (`neurogenesis-vault/lessons/`)
```yaml
type: lesson
severity: critical | important | minor
tags: []
features:
  - "[[feature-name]]"
created: YYYY-MM-DDTHH:MM:SSZ
commit: ""
```
- **Filename**: `kebab-case-descriptive-slug.md` (no numbered prefix)
- **Body**: Summary callout, What Happened, Root Cause, Resolution, Prevention
- **When to create**: Non-trivial debugging insight, incident, non-obvious constraint
- **When NOT to create**: Routine bug fixes, typos, config tweaks

### Codemap File (`neurogenesis-vault/codemap/`)
```yaml
type: file
path: src/components/Header.astro
language: typescript | astro | javascript | css
role: component | layout | page | utility | config | style
features:
  - "[[feature-name]]"
stale: false
updated: YYYY-MM-DDTHH:MM:SSZ
commit: ""
```
- **Filename**: Mirror source path in kebab-case, strip `src/` prefix. E.g., `components-header.md`, `layouts-base-layout.md`
- **Body**: Summary callout, Key Responsibilities (3-5 bullets), External Interactions, Important Patterns
- **When to create**: Source file has significant logic (components, layouts, utilities)
- **When NOT to create**: Boilerplate, auto-generated, or trivial config files (significant configs like astro.config.mjs and content.config.ts are allowed)

### Specification (`neurogenesis-vault/specifications/`)
```yaml
type: specification
status: draft | review | approved | executing | implemented | archived
parent_feature: "[[feature-name]]"
requirement_section: ""
created: YYYY-MM-DDTHH:MM:SSZ
updated: YYYY-MM-DDTHH:MM:SSZ
tags: []
commit: ""
```
- **Filename**: `kebab-case.md`
- **Body**: Summary callout, Scope (in/out), Acceptance Criteria (GIVEN/WHEN/THEN, numbered AC-N), Component Boundaries, Edge Cases, Dependencies, Related
- **When to create**: New feature increment designed (via `/spec-create`)
- **Lifecycle**: draft → review → approved → executing → implemented → archived

### Plan (`neurogenesis-vault/plans/`)
```yaml
type: plan
status: draft | review | approved | executing | complete
parent_spec: "[[spec-name]]"
created: YYYY-MM-DDTHH:MM:SSZ
updated: YYYY-MM-DDTHH:MM:SSZ
commit: ""
```
- **Filename**: `kebab-case.md`
- **Body**: Summary callout, Implementation Steps (numbered, with file paths), Task Breakdown, Quality Gates, Deployment Notes
- **When to create**: After spec is approved and implementation plan is generated

### Requirement (`neurogenesis-vault/requirements/`)
```yaml
type: requirement
status: planned | active | complete
priority: high | medium | low
created: YYYY-MM-DDTHH:MM:SSZ
updated: YYYY-MM-DDTHH:MM:SSZ
commit: ""
```
- **Filename**: `NN-kebab-case.md` (numbered for reading order)
- **Body**: Summary callout, User stories, Acceptance criteria, Technical notes
- **When to create**: New product requirement identified

### Tool (`neurogenesis-vault/tools/`)
```yaml
type: tool
tool: claude-code | codex | gemini | cross-tool | wrangler | obsidian | rtk | astro | mcp-servers | plugins | cli-tools
category: overview | agent | command | rule | skill | hook | template | plugin | mcp-server | workflow | infrastructure
scope: project | home | both
status: current | outdated | deprecated
config_paths:
  - ".claude/agents/researcher.md"
tags: []
created: YYYY-MM-DDTHH:MM:SSZ
updated: YYYY-MM-DDTHH:MM:SSZ
commit: ""
```
- **Filename**: `kebab-case.md` (e.g., `claude-agents.md`, `workflow-plan-review.md`)
- **Body**: Summary callout, Purpose, Configuration, How It Works, Dependencies, Related
- **When to create**: New AI tool adopted, new command/agent/rule/skill/hook added, new infrastructure or CLI tool documented

### Guide (`neurogenesis-vault/guides/`)
```yaml
type: guide
status: current | outdated | deprecated
tags: []
created: YYYY-MM-DDTHH:MM:SSZ
updated: YYYY-MM-DDTHH:MM:SSZ
commit: ""
```
- **Filename**: `NN-kebab-case.md` (numbered for reading order, e.g., `00-architecture-overview.md`)
- **Body**: Summary callout, structured guide content with sections, code examples, cross-references
- **When to create**: New workflow guide, setup guide, or reference guide for AI tooling
- **When to update**: Guide content becomes outdated due to tooling or workflow changes

### Reference (`neurogenesis-vault/references/`)
```yaml
type: reference
status: current | outdated | deprecated
tags: []
created: YYYY-MM-DDTHH:MM:SSZ
updated: YYYY-MM-DDTHH:MM:SSZ
commit: ""
```
- **Filename**: `kebab-case.md` (e.g., `tag-taxonomy.md`)
- **Body**: Summary callout, structured reference content (tables, enums, controlled vocabularies)
- **When to create**: New controlled vocabulary, taxonomy, or cross-cutting reference material
- **When to update**: Reference data changes (new tags added, categories updated)

### Profile (`neurogenesis-vault/profile/`)
```yaml
type: profile
tags: []
created: YYYY-MM-DDTHH:MM:SSZ
updated: YYYY-MM-DDTHH:MM:SSZ
commit: ""
```
- **Filename**: `kebab-case.md` (e.g., `project-summary.md`)
- **Body**: Summary callout, project or author profile information
- **When to create**: New project or author profile needed for cross-referencing

## Index Maintenance

When creating a new note, add a row to the relevant `_index.md`:
- `neurogenesis-vault/features/_index.md`
- `neurogenesis-vault/decisions/_index.md`
- `neurogenesis-vault/sessions/_index.md`
- `neurogenesis-vault/lessons/_index.md`
- `neurogenesis-vault/codemap/_index.md`
- `neurogenesis-vault/specifications/_index.md`
- `neurogenesis-vault/plans/_index.md`
- `neurogenesis-vault/requirements/_index.md`
- `neurogenesis-vault/tools/_index.md`
- `neurogenesis-vault/backlog/_index.md`
- `neurogenesis-vault/guides/_index.md`
- `neurogenesis-vault/references/_index.md`
- `neurogenesis-vault/profile/_index.md`

## Rules

- Flat YAML frontmatter only (no nested objects)
- ISO 8601 timestamps (`YYYY-MM-DDTHH:MM:SSZ`) for `created`/`updated` fields
- Wikilinks (`[[note-name]]`) for cross-references
- Every note starts with `> [!NOTE] Summary` callout
- kebab-case filenames, no spaces
- Don't create notes for trivial changes
- Don't duplicate CLAUDE.md rules — vault holds knowledge, not rules
- Use `neurogenesis-vault/_inbox/` for scratch artifacts — never put drafts in content folders
