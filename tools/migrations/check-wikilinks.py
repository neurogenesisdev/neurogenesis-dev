#!/usr/bin/env python3
"""Validate wikilinks across the neurogenesis-vault.

Finds all .md files, builds a set of valid note names, then checks every
[[...]] wikilink in every file's body text (excluding frontmatter, fenced
code blocks, and inline code) to ensure it resolves to a real .md file.

Exit 0 if all links valid, exit 1 if broken links found.
"""

import os
import re
import sys
from pathlib import Path

VAULT_ROOT = Path("neurogenesis-vault")

# Match wikilinks: [[target]], [[target|alias]], [[target#heading]], etc.
WIKILINK_RE = re.compile(r"\[\[([^\[\]]+?)\]\]")

# Fenced code block boundaries
FENCE_RE = re.compile(r"^(`{3,}|~{3,})")

# Inline code spans (backtick-wrapped)
INLINE_CODE_RE = re.compile(r"`[^`]+`")

# Image/file embeds: ![[filename.ext]]
EMBED_RE = re.compile(r"!\[\[[^\]]+\]\]")


def strip_frontmatter(text: str) -> str:
    """Remove YAML frontmatter (--- delimited) from the beginning of text."""
    if not text.startswith("---"):
        return text
    end = text.find("\n---", 3)
    if end == -1:
        return text
    # Skip past the closing --- and its newline
    return text[end + 4:]


def strip_fenced_code_blocks(text: str) -> str:
    """Remove fenced code blocks (``` or ~~~) from text."""
    lines = text.split("\n")
    result = []
    in_fence = False
    fence_char = ""
    fence_len = 0
    for line in lines:
        stripped = line.strip()
        m = FENCE_RE.match(stripped)
        if m:
            marker = m.group(1)
            if not in_fence:
                in_fence = True
                fence_char = marker[0]
                fence_len = len(marker)
                continue
            elif stripped[0] == fence_char and len(stripped) >= fence_len and stripped == fence_char * len(stripped):
                in_fence = False
                continue
        if not in_fence:
            result.append(line)
    return "\n".join(result)


def strip_inline_code(text: str) -> str:
    """Remove inline code spans (backtick-wrapped) from text."""
    return INLINE_CODE_RE.sub("", text)


def strip_embeds(text: str) -> str:
    """Remove image/file embeds (![[...]]) so they aren't parsed as wikilinks."""
    return EMBED_RE.sub("", text)


def normalize_wikilink(raw: str) -> str | None:
    """Extract the target note name from a raw wikilink match.

    Returns None if the link looks like a bash conditional or is otherwise
    not a real wikilink.
    """
    stripped = raw.strip()

    # Skip bash-style conditionals: [[ $VAR ... ]], [[ -z ... ]], [[ ! ... ]]
    if stripped.startswith(("$", "-", "!", '"$', "'")):
        return None
    if stripped.endswith(("]]", ";")):
        return None

    # Skip things that look like bash conditionals (contain operators)
    if " " in stripped and "|" not in stripped and "#" not in stripped:
        if any(c in stripped for c in ["=", "<", ">", "&", ";", "(", ")"]):
            return None

    # Strip alias: [[foo|Label]] → foo
    # Handle backslash-escaped pipe: [[plans.base\|Plans]] → plans.base
    if "\\|" in stripped:
        target = stripped.split("\\|")[0].strip()
    else:
        target = stripped.split("|")[0].strip()

    # Strip heading anchor: [[foo#Heading]] → foo
    target = target.split("#")[0].strip()

    if not target:
        return None

    return target


def find_all_notes(vault_root: Path) -> dict[str, Path]:
    """Build a mapping of note identifiers to their file paths.

    Indexes both .md and .base files (Obsidian Bases).

    Returns a dict where:
    - basename (without extension) → path
    - relative path without extension → path
    """
    notes: dict[str, Path] = {}
    recognized_extensions = (".md", ".base")

    for root, dirs, files in os.walk(vault_root):
        # Skip .obsidian
        dirs[:] = [d for d in dirs if d != ".obsidian"]
        for f in files:
            ext = None
            for e in recognized_extensions:
                if f.endswith(e):
                    ext = e
                    break
            if ext is None:
                continue

            full_path = Path(root) / f
            rel_path = full_path.relative_to(vault_root)

            # Register by basename (without extension)
            basename = f[: -len(ext)]
            notes[basename] = full_path

            # Register by relative path (without extension)
            rel_no_ext = str(rel_path)[: -len(ext)]
            notes[rel_no_ext] = full_path

            # Register by full filename (with extension) — Obsidian resolves
            # [[backlog.base]] to the file backlog.base
            notes[f] = full_path
            notes[str(rel_path)] = full_path

    return notes


def resolve_wikilink(target: str, notes: dict[str, Path], vault_root: Path) -> bool:
    """Check if a wikilink target resolves to a real note."""
    # Direct lookup (basename or relative path)
    if target in notes:
        return True

    # Handle ../ relative paths — normalize and check as a file
    if target.startswith("..") or "/" in target:
        # Strip any leading ../
        cleaned = target
        while cleaned.startswith("../"):
            cleaned = cleaned[3:]

        # Check with .md extension
        candidate = vault_root / (cleaned + ".md")
        if candidate.exists():
            return True

        # Also check the cleaned path in the notes dict
        if cleaned in notes:
            return True

    return False


def main() -> None:
    if not VAULT_ROOT.is_dir():
        print(f"ERROR: Vault root not found: {VAULT_ROOT}")
        sys.exit(2)

    notes = find_all_notes(VAULT_ROOT)
    total_files = 0
    total_links = 0
    broken_links: list[tuple[str, str]] = []  # (file, target)

    for root, dirs, files in os.walk(VAULT_ROOT):
        dirs[:] = [d for d in dirs if d != ".obsidian"]
        for f in files:
            if not f.endswith(".md"):
                continue
            full_path = Path(root) / f
            rel_path = full_path.relative_to(VAULT_ROOT)
            total_files += 1

            text = full_path.read_text(encoding="utf-8")
            body = strip_frontmatter(text)
            body = strip_fenced_code_blocks(body)
            body = strip_embeds(body)
            body = strip_inline_code(body)

            for match in WIKILINK_RE.finditer(body):
                raw = match.group(1)
                target = normalize_wikilink(raw)
                if target is None:
                    continue

                total_links += 1
                if not resolve_wikilink(target, notes, VAULT_ROOT):
                    broken_links.append((str(rel_path), target))

    # Print summary
    print(f"Files checked:  {total_files}")
    print(f"Links checked:  {total_links}")
    print(f"Broken links:   {len(broken_links)}")

    if broken_links:
        print("\n--- Broken Links ---")
        for file_path, target in sorted(broken_links):
            print(f"  {file_path}  →  [[{target}]]")
        sys.exit(1)
    else:
        print("\nAll wikilinks are valid.")
        sys.exit(0)


if __name__ == "__main__":
    main()
