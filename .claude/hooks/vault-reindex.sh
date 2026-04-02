#!/usr/bin/env bash
# .claude/hooks/vault-reindex.sh
# SessionStart: re-indexes the vault in background so it doesn't block startup.

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
INDEXER="$PROJECT_DIR/tools/vault-retrieval/src/index.js"

if [ -f "$INDEXER" ]; then
  node "$INDEXER" >> /tmp/vault-reindex.log 2>&1 &
fi
