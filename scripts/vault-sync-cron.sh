#!/usr/bin/env bash
#
# vault-sync-cron.sh — VPS cron job for Obsidian → GitHub bridge.
#
# Runs Obsidian Sync CLI, checks for changes in publish/blog/,
# commits and pushes to neurogenesis-drafts repo.
#
# Install: crontab -e → */15 * * * * /path/to/vault-sync-cron.sh >> /var/log/vault-sync.log 2>&1
#
# AC-23: Commits and pushes when changes exist in publish/blog/
# AC-24: Does nothing when no changes exist (no empty commits)

set -euo pipefail

# ── Configuration ─────────────────────────────────
# Adjust these paths for your VPS environment
VAULT_DIR="${VAULT_DIR:-$HOME/neurogenesis-drafts}"
LOCK_FILE="${VAULT_DIR}/.sync-cron.lock"

# ── Lock guard (prevent overlapping runs) ─────────
if [ -f "$LOCK_FILE" ]; then
  echo "$(date -Iseconds) Lock file exists, skipping run"
  exit 0
fi
trap 'rm -f "$LOCK_FILE"' EXIT
touch "$LOCK_FILE"

# ── Step 1: Run Obsidian Sync ─────────────────────
echo "$(date -Iseconds) Starting Obsidian Sync..."
if command -v ob &>/dev/null; then
  cd "$VAULT_DIR"
  SYNC_OUTPUT=$(ob sync 2>&1) && {
    echo "$(date -Iseconds) Obsidian Sync complete"
  } || {
    if echo "$SYNC_OUTPUT" | grep -qi "already running"; then
      echo "$(date -Iseconds) Obsidian Sync already running, proceeding"
    else
      echo "$(date -Iseconds) ob sync failed: $SYNC_OUTPUT"
      exit 1
    fi
  }
else
  echo "$(date -Iseconds) ob CLI not found, skipping sync step"
fi

# ── Step 2: Check for changes in publish/blog/ ────
cd "$VAULT_DIR"

# Stage only publish/blog/ changes
git add publish/blog/ 2>/dev/null || true

# Check if there are staged changes
if git diff --cached --quiet -- publish/blog/; then
  echo "$(date -Iseconds) No changes in publish/blog/, nothing to do"
  exit 0
fi

# ── Step 3: Commit and push ──────────────────────
echo "$(date -Iseconds) Changes detected, committing..."
git commit -m "Auto-publish from Obsidian ($(date -Iseconds))"
git push origin main

echo "$(date -Iseconds) Push complete"
