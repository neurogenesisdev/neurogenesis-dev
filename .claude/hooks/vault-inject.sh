#!/usr/bin/env bash
# .claude/hooks/vault-inject.sh
# UserPromptSubmit: queries vault index, injects relevant context as XML.
# Output appears as <user-prompt-submit-hook> in conversation.

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
INJECTOR="$PROJECT_DIR/tools/vault-retrieval/src/inject.js"

if [ ! -f "$INJECTOR" ]; then
  exit 0
fi

# Pipe stdin (hook JSON) directly to the Node.js script
node "$INJECTOR"
