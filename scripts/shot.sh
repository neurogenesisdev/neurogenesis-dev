#!/usr/bin/env bash
# usage: scripts/shot.sh <path-or-url> <WxH> <out.png>   e.g. scripts/shot.sh /de/ 390x844 /tmp/de-390.png
set -euo pipefail
url="$1"; size="${2:-1280x800}"; out="${3:-/tmp/shot.png}"
case "$url" in http*) ;; *) (cd dist && python3 -m http.server 4173 >/dev/null 2>&1 &); sleep 1; url="http://localhost:4173$url";; esac
chromium --headless=new --no-sandbox --disable-dev-shm-usage --hide-scrollbars --window-size="${size/x/,}" --screenshot="$out" "$url" 2>/dev/null
pkill -f 'http.server 4173' || true
echo "$out"
