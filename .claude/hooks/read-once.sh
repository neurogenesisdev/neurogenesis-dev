#!/usr/bin/env bash
# read-once: blocks redundant re-reads of unchanged files
# PreToolUse hook for "Read" matcher
# State: /tmp/claude-read-once-{session_id}.json (path → mtime map)
# Exit codes: 0 = allow, 2 = block (unchanged re-read)

INPUT=$(cat)

# Extract fields from PreToolUse JSON using Node.js (consistent with pre-tool-guard.sh)
PARSED=$(node -e "
const d = [];
process.stdin.on('data', c => d.push(c));
process.stdin.on('end', () => {
  try {
    const j = JSON.parse(Buffer.concat(d));
    const ti = j.tool_input || {};
    console.log(JSON.stringify({
      session_id: j.session_id || '',
      file_path: ti.file_path || '',
      offset: ti.offset || null,
      limit: ti.limit || null
    }));
  } catch { console.log('{}'); }
});
" <<< "$INPUT" 2>/dev/null)

SESSION_ID=$(echo "$PARSED" | node -e "const d=[];process.stdin.on('data',c=>d.push(c));process.stdin.on('end',()=>{try{console.log(JSON.parse(Buffer.concat(d)).session_id)}catch{console.log('')}})" 2>/dev/null)
FILE_PATH=$(echo "$PARSED" | node -e "const d=[];process.stdin.on('data',c=>d.push(c));process.stdin.on('end',()=>{try{console.log(JSON.parse(Buffer.concat(d)).file_path)}catch{console.log('')}})" 2>/dev/null)
HAS_OFFSET=$(echo "$PARSED" | node -e "const d=[];process.stdin.on('data',c=>d.push(c));process.stdin.on('end',()=>{try{const j=JSON.parse(Buffer.concat(d));console.log(j.offset!==null||j.limit!==null?'yes':'no')}catch{console.log('no')}})" 2>/dev/null)

# No file path or session ID → allow (can't track)
if [ -z "$FILE_PATH" ] || [ -z "$SESSION_ID" ]; then
  exit 0
fi

# Partial reads (offset/limit) always bypass cache (AC-5)
if [ "$HAS_OFFSET" = "yes" ]; then
  exit 0
fi

STATE_FILE="/tmp/claude-read-once-${SESSION_ID}.json"

# Initialize state file if missing (AC-1)
if [ ! -f "$STATE_FILE" ]; then
  echo '{}' > "$STATE_FILE"
  chmod 600 "$STATE_FILE"
fi

# Get current file mtime (AC-2, AC-4)
CURRENT_MTIME=$(stat -L -c '%Y' "$FILE_PATH" 2>/dev/null)
if [ -z "$CURRENT_MTIME" ]; then
  # File doesn't exist or stat failed → allow (Claude gets the error)
  exit 0
fi

# Check if file was already read
STORED_MTIME=$(node -e "
const d=[];
process.stdin.on('data',c=>d.push(c));
process.stdin.on('end',()=>{
  try {
    const state = JSON.parse(Buffer.concat(d));
    console.log(state[process.argv[1]] || '');
  } catch { console.log(''); }
});
" "$FILE_PATH" < "$STATE_FILE" 2>/dev/null)

if [ -n "$STORED_MTIME" ]; then
  if [ "$STORED_MTIME" = "$CURRENT_MTIME" ]; then
    # Same mtime → block re-read (AC-3)
    echo "File already read this session (unchanged). Use Grep for specific content, or edit the file to force re-read." >&2
    exit 2
  fi
  # mtime changed → allow re-read, update state (AC-4)
fi

# Record/update this read in state file (atomic write via temp + rename)
TEMP_STATE=$(mktemp "${STATE_FILE}.XXXXXX")
node -e "
const fs = require('fs');
const stateFile = process.argv[1];
const filePath = process.argv[2];
const mtime = process.argv[3];
const tempFile = process.argv[4];
let state = {};
try { state = JSON.parse(fs.readFileSync(stateFile, 'utf8')); } catch {}
state[filePath] = mtime;
fs.writeFileSync(tempFile, JSON.stringify(state));
" "$STATE_FILE" "$FILE_PATH" "$CURRENT_MTIME" "$TEMP_STATE" 2>/dev/null
chmod 600 "$TEMP_STATE"
mv "$TEMP_STATE" "$STATE_FILE"

exit 0
