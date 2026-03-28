Capture a debugging insight or non-obvious discovery as a lesson note in the knowledge vault.

Argument: $ARGUMENTS (required — brief description, e.g., "astro view transitions break scroll position on back navigation")

## Steps

### 1. Generate filename

Convert description to kebab-case slug (lowercase, hyphens, trim ~50 chars at word boundary).
Filename: `neurogenesis-vault/lessons/{slug}.md`

### 2. Determine severity

- **critical**: Caused outage, data loss, or security issue
- **important**: Cost 30+ min debugging; non-obvious root cause; OR architectural alternative evaluated and rejected with non-obvious rationale
- **minor**: Useful to know, low impact if forgotten

If context clearly indicates severity, propose it and proceed. Otherwise ask.

### 3. Identify related features

Read `neurogenesis-vault/features/_index.md`. List all related features as wikilinks.

### 4. Create the lesson note

Use the vault-note skill schema. Fill frontmatter (type, severity, tags, features, date) and body sections (Summary callout, What Happened, Root Cause, Resolution, Prevention).

### 5. Update lessons index

Add row to `neurogenesis-vault/lessons/_index.md`.

### 6. Add backlinks to feature notes

For each feature in the lesson's `features` field, add `[[{slug}]]` to the feature note's Related section.

### 7. Report

Display note path, severity, linked features. Note is included in the next session-end commit.
