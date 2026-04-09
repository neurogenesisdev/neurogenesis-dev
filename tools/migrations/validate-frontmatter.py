#!/usr/bin/env python3
"""
Phase 4: Validate frontmatter across all vault content notes.

Checks every content note for:
- Required fields: type, created, updated, commit, tags
- created/updated in ISO 8601 format with timezone
- tags is a non-empty array with all values from canonical taxonomy
- No remaining `date:` field
- No remaining `prd_section:` field

Skips: _templates/, _inbox/, _index.md, CLAUDE.md

Exit 0 if clean, exit 1 if errors found.
"""

import os
import re
import sys
from pathlib import Path

from ruamel.yaml import YAML

# ─── Configuration ────────────────────────────────────────────────────

VAULT_DIR = Path("neurogenesis-vault")
REPO_ROOT = Path(__file__).resolve().parent.parent.parent

CANONICAL_TAGS = {
    "blog", "vault", "infrastructure",
    "design-system", "content-collections", "blog-pages", "navigation",
    "site-layout", "cloudflare-deployment", "search", "comments",
    "astro", "tailwind", "mdx", "typescript", "javascript", "python",
    "cloudflare", "shiki", "pagefind", "giscus", "mermaid", "katex",
    "remark", "rehype",
    "deployment", "hooks", "claude-code", "codex", "gemini", "cross-ai",
    "mcp", "obsidian", "sqlite", "fts5", "cron", "github-actions",
    "writing", "seo", "a11y", "rss", "og-images", "embeds", "typography",
    "css", "html", "csp",
    "spec-review", "plan-review", "testing", "refactoring", "audit",
    "performance", "security", "migration",
    "codemap", "sessions", "architecture", "documentation", "tools",
    "workflow", "requirements", "guides",
}

REQUIRED_FIELDS = ["type", "created", "updated", "commit", "tags"]

ISO_8601_PATTERN = re.compile(
    r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}([Zz]|[+-]\d{2}:\d{2})$"
)

yaml = YAML()
yaml.preserve_quotes = True


def _normalize_for_validation(value) -> str:
    """Convert a frontmatter datetime value to string for validation.

    Handles Python datetime objects that ruamel.yaml creates from
    unquoted ISO dates (e.g., 2026-04-09T00:00:00Z becomes a datetime).
    """
    import datetime

    if isinstance(value, datetime.datetime):
        if value.tzinfo is not None:
            offset = value.strftime("%z")
            if offset in ("+0000", "+00:00", ""):
                return value.strftime("%Y-%m-%dT%H:%M:%SZ")
            else:
                return value.strftime("%Y-%m-%dT%H:%M:%S") + offset[:3] + ":" + offset[3:]
        else:
            return value.strftime("%Y-%m-%dT%H:%M:%SZ")

    if isinstance(value, datetime.date):
        return f"{value.isoformat()}T00:00:00Z"

    return str(value).strip("'\"")


def should_skip(filepath: str) -> bool:
    parts = Path(filepath).parts
    for part in parts:
        if part in ("_inbox", "_templates"):
            return True
    basename = os.path.basename(filepath)
    if basename in ("_index.md", "CLAUDE.md"):
        return True
    return False


def validate_file(filepath: str) -> list[str]:
    """Validate a single file. Returns list of error messages."""
    errors = []

    with open(os.path.join(str(REPO_ROOT), filepath), "r") as f:
        content = f.read()

    match = re.match(r"^---\n(.*?)\n---", content, re.DOTALL)
    if not match:
        return [f"Missing frontmatter"]

    fm_text = match.group(1)
    try:
        from io import StringIO
        fm = yaml.load(StringIO(fm_text))
        if fm is None:
            return [f"Empty frontmatter"]
    except Exception as e:
        return [f"YAML parse error: {e}"]

    # Check required fields
    for field in REQUIRED_FIELDS:
        if field not in fm:
            errors.append(f"Missing required field: {field}")

    # Check no `date:` field
    if "date" in fm:
        errors.append("Legacy field `date` still present (should be renamed to `created`)")

    # Check no `prd_section:` field
    if "prd_section" in fm:
        errors.append("Legacy field `prd_section` still present (should be `requirement_section`)")

    # Validate created format
    if "created" in fm:
        val = _normalize_for_validation(fm["created"])
        if not ISO_8601_PATTERN.match(val):
            errors.append(f"created not ISO 8601 with timezone: '{val}'")

    # Validate updated format
    if "updated" in fm:
        val = _normalize_for_validation(fm["updated"])
        if not ISO_8601_PATTERN.match(val):
            errors.append(f"updated not ISO 8601 with timezone: '{val}'")

    # Validate commit is non-empty
    if "commit" in fm:
        val = str(fm["commit"]).strip("'\"")
        if not val:
            errors.append("commit field is empty")

    # Validate tags
    if "tags" in fm:
        tags = fm["tags"]
        if tags is None or (isinstance(tags, list) and len(tags) == 0):
            errors.append("tags array is empty (must have at least 1 tag)")
        elif isinstance(tags, list):
            for tag in tags:
                tag_str = str(tag).strip("'\"")
                if tag_str not in CANONICAL_TAGS:
                    errors.append(f"Non-canonical tag: '{tag_str}'")

    return errors


def main():
    os.chdir(REPO_ROOT)

    print("=" * 60)
    print("Frontmatter Validator — Phase 4")
    print("=" * 60)
    print(f"Vault: {VAULT_DIR}")
    print()

    files = []
    for root, dirs, filenames in os.walk(str(VAULT_DIR)):
        dirs[:] = sorted([d for d in dirs if d not in ("_templates", "_inbox")])
        for f in sorted(filenames):
            if not f.endswith(".md"):
                continue
            filepath = os.path.join(root, f)
            if should_skip(filepath):
                continue
            files.append(filepath)

    print(f"Validating {len(files)} content notes...\n")

    total_errors = 0
    files_with_errors = 0

    for filepath in files:
        errors = validate_file(filepath)
        if errors:
            files_with_errors += 1
            total_errors += len(errors)
            print(f"FAIL: {filepath}")
            for err in errors:
                print(f"  - {err}")

    print()
    print("=" * 60)
    if total_errors == 0:
        print(f"PASS: All {len(files)} files valid.")
        return 0
    else:
        print(f"FAIL: {files_with_errors} files with {total_errors} total errors.")
        return 1


if __name__ == "__main__":
    sys.exit(main())
