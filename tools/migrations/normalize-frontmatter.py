#!/usr/bin/env python3
"""
Phase 4: Normalize frontmatter across all vault content notes.

Transforms:
1. Rename `date` to `created` (append T00:00:00Z if bare date)
2. Normalize `created` values to ISO 8601 with timezone
3. Add `updated` from git log --follow if missing
4. Normalize `updated` values to ISO 8601 with timezone
5. Add `commit` (7-char short hash from git log --follow)
6. Rename `prd_section` to `requirement_section`
7. Consolidate tags to canonical taxonomy
8. Add `projects` field where missing
9. Normalize `features` field (wikilink format)
10. Add frontmatter to files that lack it (plans, specs)

Skips: _inbox/, _templates/, _index.md, CLAUDE.md

Uses ruamel.yaml round-trip mode. Idempotent.
"""

import os
import re
import subprocess
import sys
from pathlib import Path

from ruamel.yaml import YAML
from ruamel.yaml.comments import CommentedSeq

# ─── Configuration ────────────────────────────────────────────────────

VAULT_DIR = Path("neurogenesis-vault")
REPO_ROOT = Path(__file__).resolve().parent.parent.parent

# Canonical tags from tag-taxonomy.md
CANONICAL_TAGS = {
    # Project (3)
    "blog", "vault", "infrastructure",
    # Feature (8)
    "design-system", "content-collections", "blog-pages", "navigation",
    "site-layout", "cloudflare-deployment", "search", "comments",
    # Technology (14)
    "astro", "tailwind", "mdx", "typescript", "javascript", "python",
    "cloudflare", "shiki", "pagefind", "giscus", "mermaid", "katex",
    "remark", "rehype",
    # Infrastructure (12)
    "deployment", "hooks", "claude-code", "codex", "gemini", "cross-ai",
    "mcp", "obsidian", "sqlite", "fts5", "cron", "github-actions",
    # Content/Domain (10)
    "writing", "seo", "a11y", "rss", "og-images", "embeds", "typography",
    "css", "html", "csp",
    # Process (8)
    "spec-review", "plan-review", "testing", "refactoring", "audit",
    "performance", "security", "migration",
    # Vault (8)
    "codemap", "sessions", "architecture", "documentation", "tools",
    "workflow", "requirements", "guides",
}

# Mapping of non-canonical tags to canonical equivalents
TAG_MAP = {
    # Explicit mappings from task spec
    "accessibility": "a11y",
    "deploy": "deployment",
    "cloudflare-pages": "deployment",
    "scaffold": "infrastructure",
    "tooling": "tools",
    "bugfix": "refactoring",
    "bugfixes": "refactoring",
    "dark-light-toggle": "css",
    "theme-toggle": "css",
    "footnotes": "typography",
    "sidenotes": "typography",
    "json-ld": "seo",
    "meta-tags": "seo",
    "embed": "embeds",
    "youtube": "embeds",
    "gist": "embeds",
    "iframe": "embeds",
    "subagent-driven": "workflow",
    "brainstorm": "workflow",
    "brainstorming": "workflow",

    # Additional reasonable mappings
    "remark-gfm": "remark",
    "scroll-animations": "css",
    "animations": "css",
    "float-layout": "css",
    "wide-viewport": "css",
    "width": "css",
    "color-palette": "css",
    "fonts": "css",
    "inline-script": "javascript",
    "client-js": "javascript",
    "external-scripts": "javascript",
    "scripts": "javascript",
    "wasm": "javascript",
    "zod": "typescript",
    "view-transitions": "astro",
    "transitions": "astro",
    "islands": "astro",
    "modules": "astro",
    "configuration": "astro",
    "content-linting": "content-collections",
    "content-validation": "content-collections",
    "content": "content-collections",
    "eslint": "testing",
    "lighthouse": "performance",
    "cwv-monitoring": "performance",
    "wrangler": "deployment",
    "staging": "deployment",
    "environment-variables": "deployment",
    "telegram": "hooks",
    "notifications": "hooks",
    "token-optimization": "hooks",
    "rtk": "hooks",
    "plugins": "claude-code",
    "claude-md": "claude-code",
    "agents": "claude-code",
    "templates": "claude-code",
    "cross-ai-review": "cross-ai",
    "review": "cross-ai",
    "sandbox": "codex",
    "obsidian-pipeline": "obsidian",
    "pipeline": "obsidian",
    "dashboards": "obsidian",
    "pages": "blog-pages",
    "homepage": "blog-pages",
    "about": "blog-pages",
    "routes": "blog-pages",
    "404": "blog-pages",
    "empty-states": "blog-pages",
    "share-buttons": "blog-pages",
    "link-previews": "blog-pages",
    "related-posts": "blog-pages",
    "reading-progress": "blog-pages",
    "toc": "blog-pages",
    "breadcrumbs": "blog-pages",
    "lightbox": "blog-pages",
    "updated-dates": "blog-pages",
    "code-copy": "blog-pages",
    "pagination": "blog-pages",
    "series": "blog-pages",
    "cards": "blog-pages",
    "header": "site-layout",
    "footer": "site-layout",
    "layout": "site-layout",
    "hero": "site-layout",
    "components": "site-layout",
    "mobile-menu": "navigation",
    "mobile-nav": "navigation",
    "newsletter": "comments",
    "convertkit": "comments",
    "publish-pipeline": "rss",
    "scheduled-publishing": "rss",
    "publishing": "rss",
    "drafts": "rss",
    "og-images": "og-images",
    "manifest": "seo",
    "favicon": "seo",
    "html-validity": "html",
    "reading-experience": "blog-pages",
    "design-tokens": "design-system",
    "design": "design-system",
    "design-principles": "design-system",
    "design-audit": "design-system",
    "ux": "design-system",
    "progressive-enhancement": "a11y",
    "knowledge-base": "documentation",
    "vault-setup": "documentation",
    "guide": "guides",
    "lesson": "sessions",
    "lessons": "sessions",
    "decisions": "sessions",
    "plan": "workflow",
    "spec": "workflow",
    "specification": "workflow",
    "spec-create": "workflow",
    "machine-readable": "guides",
    "curation": "documentation",
    "restructuring": "migration",
    "cleanup": "migration",
    "data-generation": "astro",
    "build": "astro",
    "build-pipeline": "astro",
    "static-site": "astro",
    "dev-server": "astro",
    "companion-repo": "infrastructure",
    "gitignore": "infrastructure",
    "dependencies": "infrastructure",
    "lifecycle": "workflow",
    "ai-workflow": "workflow",
    "implementation": "workflow",
    "planning": "workflow",
    "scope": "workflow",
    "roadmap": "workflow",
    "systematic-debugging": "workflow",
    "debugging": "workflow",
    "authoring": "writing",
    "blog-post": "writing",
    "blog-series": "writing",
    "structured-ai-workflow": "writing",
    "privacy": "security",
    "secrets": "security",
    "third-party": "security",
    "srcdoc": "csp",
    "dual-rendering": "html",
    "rendering": "html",
    "ast": "remark",
    "spotify": "embeds",
    "cdn": "performance",

    # Tags that map to themselves (canonical)
    # (handled automatically)

    # Drop these (phase-N tags, hyper-specific, no mapping)
    "phase-4": None,
    "phase-5": None,
    "phase-6": None,
    "phase-7": None,
    "phase-7b": None,
    "phase-8": None,
    "phase-8b": None,
    "phase-9": None,
    "prd": None,
    "post-mvp": None,
    "mvp": None,
    "icp": None,
    "adr": None,
    "features": None,
    "analytics": None,
    "engagement": None,
    "discovery": None,
    "tags": None,
    "brand": None,
    "voice": None,
    "identity": None,
    "target-audience": None,
    "reader-profile": None,
    "error-handling": None,
    "dx": None,
    "twitter": None,
    "linkedin": None,
    "projects": None,
    "cross-project": None,
    "native-apis": None,
    "external-widgets": None,
    "integrations": None,
    "genre-classification": None,
    "supabase": None,
    "stripe": None,
    "yaml": None,
    "stdin": None,
    "vite": None,
}

# Determine project value based on directory
VAULT_INTERNAL_DIRS = {"tools", "guides", "codemap", "references", "dashboards", "profile"}
INFRA_DIRS = set()  # No specific infra dirs; we use tags

# Type to infer from directory name (for files without frontmatter)
DIR_TO_TYPE = {
    "plans": "plan",
    "specifications": "specification",
    "sessions": "session",
    "lessons": "lesson",
    "decisions": "decision",
    "features": "feature",
    "tools": "tool",
    "guides": "guide",
    "codemap": "codemap",
    "requirements": "requirement",
    "references": "reference",
    "backlog": "backlog",
}

# Default tags by note type (fallback when all tags get dropped)
TYPE_DEFAULT_TAGS = {
    "session": ["sessions"],
    "lesson": ["sessions"],
    "decision": ["architecture"],
    "specification": ["workflow"],
    "plan": ["workflow"],
    "feature": ["blog"],
    "tool": ["tools"],
    "guide": ["guides"],
    "codemap": ["codemap"],
    "requirement": ["requirements"],
    "reference": ["documentation"],
    "file": ["codemap"],
    "backlog": ["workflow"],
}

# ─── Statistics ───────────────────────────────────────────────────────

stats = {
    "files_processed": 0,
    "files_modified": 0,
    "frontmatter_added": 0,
    "date_renamed": 0,
    "created_normalized": 0,
    "created_added": 0,
    "updated_normalized": 0,
    "updated_added": 0,
    "commit_added": 0,
    "commit_updated": 0,
    "prd_section_renamed": 0,
    "tags_consolidated": 0,
    "tags_added": 0,
    "projects_added": 0,
    "features_normalized": 0,
}

# ─── Helpers ──────────────────────────────────────────────────────────

yaml = YAML()
yaml.preserve_quotes = True
yaml.width = 4096  # Prevent line wrapping
yaml.allow_duplicate_keys = True  # Handle codemap files with duplicate `stale` keys


def _git_log_field(filepath: str, fmt: str) -> str:
    """Get a field from git log, trying --follow first then without."""
    for follow_flag in [["--follow"], []]:
        try:
            result = subprocess.run(
                ["git", "log"] + follow_flag + ["-1", f"--format={fmt}", "--", filepath],
                capture_output=True, text=True, cwd=str(REPO_ROOT),
                timeout=10,
            )
            val = result.stdout.strip()
            if val:
                return val
        except (subprocess.TimeoutExpired, OSError):
            pass
    return ""


def git_last_commit_date(filepath: str) -> str:
    """Get last commit date for a file using --follow to trace renames."""
    date_str = _git_log_field(filepath, "%aI")
    if date_str:
        return normalize_datetime(date_str)
    return "2026-04-09T00:00:00Z"


def git_last_commit_hash(filepath: str) -> str:
    """Get 7-char short hash of last commit for a file."""
    hash_str = _git_log_field(filepath, "%h")
    return hash_str[:7] if hash_str else ""


def normalize_datetime(value) -> str:
    """Normalize a datetime value to ISO 8601 with timezone.

    Handles:
    - YYYY-MM-DD -> YYYY-MM-DDTHH:mm:ssZ (append T00:00:00Z)
    - 'YYYY-MM-DDTHH:mm:ssZ' -> YYYY-MM-DDTHH:mm:ssZ (strip quotes)
    - YYYY-MM-DDTHH:mm:ss+00:00 -> keep as-is (already has tz)
    - datetime objects from YAML -> format to ISO string
    - date objects from YAML -> format with T00:00:00Z
    """
    import datetime

    if value is None:
        return ""

    # Handle Python datetime objects (ruamel.yaml parses ISO dates as datetime)
    if isinstance(value, datetime.datetime):
        if value.tzinfo is not None:
            # Has timezone - format as ISO with offset
            offset = value.strftime("%z")
            if offset == "+0000" or offset == "+00:00" or offset == "":
                return value.strftime("%Y-%m-%dT%H:%M:%SZ")
            else:
                # Format as +HH:MM
                return value.strftime("%Y-%m-%dT%H:%M:%S") + offset[:3] + ":" + offset[3:]
        else:
            return value.strftime("%Y-%m-%dT%H:%M:%SZ")

    if isinstance(value, datetime.date):
        return f"{value.isoformat()}T00:00:00Z"

    # Convert to string, strip quotes
    s = str(value).strip().strip("'\"")

    # Handle Python datetime string format "YYYY-MM-DD HH:MM:SS+00:00"
    dt_match = re.match(r"^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2})([+-]\d{2}:\d{2})?$", s)
    if dt_match:
        date_part = dt_match.group(1)
        time_part = dt_match.group(2)
        tz_part = dt_match.group(3)
        if tz_part and tz_part == "+00:00":
            return f"{date_part}T{time_part}Z"
        elif tz_part:
            return f"{date_part}T{time_part}{tz_part}"
        else:
            return f"{date_part}T{time_part}Z"

    # If it's a bare date YYYY-MM-DD (no T)
    if re.match(r"^\d{4}-\d{2}-\d{2}$", s):
        return f"{s}T00:00:00Z"

    # If it already has timezone info (Z or +/-offset), keep it
    if re.match(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}([Zz]|[+-]\d{2}:\d{2})$", s):
        return s

    # If it has T but no timezone, append Z
    if re.match(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$", s):
        return f"{s}Z"

    return s


def consolidate_tags(tags: list, note_type: str) -> list:
    """Map ad-hoc tags to canonical taxonomy. Ensure at least 1 tag."""
    result = set()

    for tag in tags:
        tag = str(tag).strip().strip("'\"")
        if not tag:
            continue

        # Already canonical
        if tag in CANONICAL_TAGS:
            result.add(tag)
            continue

        # Check mapping
        if tag in TAG_MAP:
            mapped = TAG_MAP[tag]
            if mapped is not None:  # None = drop
                result.add(mapped)
            continue

        # Unknown tag - drop it (no reasonable mapping)
        # Could log for debugging:
        # print(f"  Dropping unknown tag: {tag}")

    # Ensure at least 1 tag
    if not result:
        defaults = TYPE_DEFAULT_TAGS.get(note_type, ["documentation"])
        result.update(defaults)

    return sorted(result)


def determine_project(filepath: str, note_type: str) -> list:
    """Determine the projects field based on directory and type."""
    parts = Path(filepath).parts
    # neurogenesis-vault/<dir>/...
    if len(parts) >= 2:
        subdir = parts[1]
        if subdir in VAULT_INTERNAL_DIRS:
            return ["vault"]

    # Infrastructure notes
    if note_type in ("tool",):
        return ["vault"]

    return ["blog"]


def should_skip(filepath: str) -> bool:
    """Check if file should be skipped."""
    parts = Path(filepath).parts
    for part in parts:
        if part in ("_inbox", "_templates"):
            return True
    basename = os.path.basename(filepath)
    if basename in ("_index.md", "CLAUDE.md"):
        return True
    return False


def parse_frontmatter(content: str):
    """Parse YAML frontmatter from markdown content.

    Returns (frontmatter_dict, body, had_frontmatter).
    """
    match = re.match(r"^---\n(.*?)\n---\n?(.*)", content, re.DOTALL)
    if match:
        fm_text = match.group(1)
        body = match.group(2)
        try:
            from io import StringIO
            fm = yaml.load(StringIO(fm_text))
            if fm is None:
                fm = yaml.load(StringIO("{}"))
            return fm, body, True
        except Exception as e:
            print(f"  YAML parse error: {e}")
            return None, content, True
    return None, content, False


def serialize_frontmatter(fm, body: str) -> str:
    """Serialize frontmatter dict back to markdown with --- delimiters."""
    from io import StringIO
    stream = StringIO()
    yaml.dump(fm, stream)
    fm_text = stream.getvalue()
    # Remove trailing newline from YAML dump if present
    fm_text = fm_text.rstrip("\n")
    result = f"---\n{fm_text}\n---\n{body}"
    return result


def _quoted_str(value: str) -> str:
    """Return a ruamel.yaml SingleQuotedScalarString so the value is written quoted.

    This prevents ruamel.yaml from interpreting ISO dates as datetime objects.
    """
    from ruamel.yaml.scalarstring import SingleQuotedScalarString
    return SingleQuotedScalarString(value)


def _to_comparable(value) -> str:
    """Convert a frontmatter value to a comparable string."""
    import datetime
    if isinstance(value, (datetime.datetime, datetime.date)):
        return normalize_datetime(value)
    return str(value).strip("'\"")


def make_commented_seq(items: list) -> CommentedSeq:
    """Create a flow-style CommentedSeq for inline YAML arrays."""
    seq = CommentedSeq(items)
    seq.fa.set_flow_style()
    return seq


# ─── Main Processing ─────────────────────────────────────────────────

def process_file(filepath: str) -> bool:
    """Process a single vault note. Returns True if modified."""
    rel_path = filepath  # relative to repo root

    with open(os.path.join(str(REPO_ROOT), filepath), "r") as f:
        content = f.read()

    fm, body, had_frontmatter = parse_frontmatter(content)
    modified = False

    # Determine note type from directory for files without frontmatter
    parts = Path(filepath).parts
    dir_name = parts[1] if len(parts) >= 3 else ""

    if not had_frontmatter or fm is None:
        # Add frontmatter for files that lack it
        note_type = DIR_TO_TYPE.get(dir_name, "plan")
        fm_text = f"type: {note_type}"
        from io import StringIO
        fm = yaml.load(StringIO(fm_text))
        body = content
        had_frontmatter = False
        modified = True
        stats["frontmatter_added"] += 1

    note_type = str(fm.get("type", DIR_TO_TYPE.get(dir_name, "unknown")))

    # 0. Normalize type: file -> codemap for codemap directory notes
    if note_type == "file" and dir_name == "codemap":
        fm["type"] = "codemap"
        note_type = "codemap"
        modified = True

    # 1. Rename `date` to `created`
    if "date" in fm:
        date_val = fm["date"]
        normalized = normalize_datetime(date_val)
        # Insert created before the date key position, then remove date
        if "created" not in fm:
            fm["created"] = _quoted_str(normalized)
            stats["date_renamed"] += 1
        del fm["date"]
        modified = True

    # 2. Normalize existing `created`
    if "created" in fm:
        new_val = normalize_datetime(fm["created"])
        old_str = _to_comparable(fm["created"])
        if old_str != new_val:
            fm["created"] = _quoted_str(new_val)
            stats["created_normalized"] += 1
            modified = True
        elif not isinstance(fm["created"], str):
            # Force to quoted string even if value matches
            fm["created"] = _quoted_str(new_val)
            modified = True
    else:
        # Add created from git
        git_date = git_last_commit_date(filepath)
        fm["created"] = _quoted_str(git_date)
        stats["created_added"] += 1
        modified = True

    # 3-4. Add/normalize `updated`
    if "updated" in fm:
        new_val = normalize_datetime(fm["updated"])
        old_str = _to_comparable(fm["updated"])
        if old_str != new_val:
            fm["updated"] = _quoted_str(new_val)
            stats["updated_normalized"] += 1
            modified = True
        elif not isinstance(fm["updated"], str):
            # Force to quoted string even if value matches
            fm["updated"] = _quoted_str(new_val)
            modified = True
    else:
        git_date = git_last_commit_date(filepath)
        fm["updated"] = _quoted_str(git_date)
        stats["updated_added"] += 1
        modified = True

    # 5. Add/update `commit`
    git_hash = git_last_commit_hash(filepath)
    current_commit = str(fm.get("commit", "")).strip("'\"") if "commit" in fm else ""
    if not current_commit:
        if git_hash:
            fm["commit"] = git_hash
        else:
            fm["commit"] = ""
        stats["commit_added"] += 1
        modified = True
    else:
        # Update to current latest
        if current_commit != git_hash and git_hash:
            fm["commit"] = git_hash
            stats["commit_updated"] += 1
            modified = True

    # 6. Rename `prd_section` to `requirement_section`
    if "prd_section" in fm:
        fm["requirement_section"] = fm["prd_section"]
        del fm["prd_section"]
        stats["prd_section_renamed"] += 1
        modified = True

    # 7. Consolidate tags
    if "tags" in fm and fm["tags"] is not None:
        old_tags = list(fm["tags"]) if fm["tags"] else []
        old_tags_str = [str(t).strip("'\"") for t in old_tags]
        new_tags = consolidate_tags(old_tags_str, note_type)
        if sorted(old_tags_str) != new_tags:
            fm["tags"] = make_commented_seq(new_tags)
            stats["tags_consolidated"] += 1
            modified = True
    else:
        # Add tags
        defaults = TYPE_DEFAULT_TAGS.get(note_type, ["documentation"])
        fm["tags"] = make_commented_seq(sorted(defaults))
        stats["tags_added"] += 1
        modified = True

    # 8. Add `projects` field where missing
    if "projects" not in fm:
        projects = determine_project(filepath, note_type)
        fm["projects"] = make_commented_seq(projects)
        stats["projects_added"] += 1
        modified = True
    else:
        # Ensure it's a flow-style list
        if fm["projects"] is not None:
            current = list(fm["projects"])
            if not isinstance(fm["projects"], CommentedSeq) or not fm["projects"].fa.flow_style():
                fm["projects"] = make_commented_seq(current)

    # 9. Normalize `features` field
    if "features" in fm:
        features = fm["features"]
        if features is None:
            fm["features"] = make_commented_seq([])
            stats["features_normalized"] += 1
            modified = True
        elif isinstance(features, list):
            normalized = []
            changed = False
            for feat in features:
                feat_str = str(feat).strip("'\"")
                if feat_str and not feat_str.startswith("[["):
                    # Try to add wikilink format
                    feat_str = f"[[{feat_str}]]"
                    changed = True
                normalized.append(feat_str)
            if changed:
                fm["features"] = make_commented_seq(normalized)
                stats["features_normalized"] += 1
                modified = True

    if modified:
        if not had_frontmatter:
            # Body is the entire original content
            new_content = serialize_frontmatter(fm, body)
        else:
            new_content = serialize_frontmatter(fm, body)

        with open(os.path.join(str(REPO_ROOT), filepath), "w") as f:
            f.write(new_content)

    return modified


def main():
    os.chdir(REPO_ROOT)

    print("=" * 60)
    print("Frontmatter Normalizer — Phase 4")
    print("=" * 60)
    print(f"Vault: {VAULT_DIR}")
    print(f"Repo root: {REPO_ROOT}")
    print()

    # Collect all content notes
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

    print(f"Found {len(files)} content notes to process.\n")

    modified_files = []
    for filepath in files:
        stats["files_processed"] += 1
        try:
            if process_file(filepath):
                stats["files_modified"] += 1
                modified_files.append(filepath)
                print(f"  Modified: {filepath}")
        except Exception as e:
            print(f"  ERROR processing {filepath}: {e}")
            import traceback
            traceback.print_exc()

    # Print summary
    print()
    print("=" * 60)
    print("Summary")
    print("=" * 60)
    print(f"Files processed:       {stats['files_processed']}")
    print(f"Files modified:        {stats['files_modified']}")
    print(f"Frontmatter added:     {stats['frontmatter_added']}")
    print(f"date→created renamed:  {stats['date_renamed']}")
    print(f"created normalized:    {stats['created_normalized']}")
    print(f"created added:         {stats['created_added']}")
    print(f"updated normalized:    {stats['updated_normalized']}")
    print(f"updated added:         {stats['updated_added']}")
    print(f"commit added/set:      {stats['commit_added']}")
    print(f"commit updated:        {stats['commit_updated']}")
    print(f"prd_section renamed:   {stats['prd_section_renamed']}")
    print(f"tags consolidated:     {stats['tags_consolidated']}")
    print(f"tags added:            {stats['tags_added']}")
    print(f"projects added:        {stats['projects_added']}")
    print(f"features normalized:   {stats['features_normalized']}")
    print()

    if modified_files:
        print("Modified files:")
        for f in modified_files:
            print(f"  {f}")
    else:
        print("No files were modified.")

    return 0


if __name__ == "__main__":
    sys.exit(main())
