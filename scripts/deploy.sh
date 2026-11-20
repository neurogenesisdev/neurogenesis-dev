#!/usr/bin/env bash
# Build, gate and deploy the site to Cloudflare Pages.
#
#   scripts/deploy.sh staging       → branch "staging" (https://staging.neurogenesis-dev.pages.dev)
#   scripts/deploy.sh production    → branch "main"    (https://neurogenesis.dev)
#   scripts/deploy.sh staging --no-build   → deploy the dist/ that is already built and gated
#
# Credentials: CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID from the environment, else from
# ~/.config/neurogenesis-dev/cloudflare.env (mode 600, outside the repo; never committed).
# OAuth login (`wrangler login`) does not work on the VPS: the callback to localhost is
# unreachable, so the API token is the only route.
# The build runs the same steps as `npm run build` but through `node --import tsx`: the tsx
# binary's IPC fails inside the Claude Code sandbox. Deploys run from the repo root because
# `wrangler pages deploy` compiles ./functions from the working directory.
set -euo pipefail

cd "$(dirname "$0")/.."

target="${1:-}"
case "$target" in
  staging) branch="staging" ;;
  production) branch="main" ;;
  *) echo "usage: scripts/deploy.sh staging|production [--no-build]" >&2; exit 2 ;;
esac
build=1
[[ "${2:-}" == "--no-build" ]] && build=0

env_file="${CLOUDFLARE_ENV_FILE:-$HOME/.config/neurogenesis-dev/cloudflare.env}"
if [[ -z "${CLOUDFLARE_API_TOKEN:-}" || -z "${CLOUDFLARE_ACCOUNT_ID:-}" ]]; then
  if [[ -r "$env_file" ]]; then
    set -a
    # shellcheck disable=SC1090
    source "$env_file"
    set +a
  else
    echo "deploy: no CLOUDFLARE_API_TOKEN/CLOUDFLARE_ACCOUNT_ID in the environment and no $env_file" >&2
    exit 1
  fi
fi
export CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID

if (( build )); then
  node --import tsx scripts/generate-link-previews.ts
  node --import tsx scripts/copy-katex-assets.ts
  node --import tsx scripts/generate-og-images.ts
  npx astro build
  npx pagefind --site dist
  npm run lint
fi

[[ -d dist ]] || { echo "deploy: no dist/ to deploy" >&2; exit 1; }

if [[ "$branch" == "main" ]]; then
  echo "deploy: PRODUCTION (branch main) in 5 s, Ctrl-C to abort" >&2
  sleep 5
fi

npx wrangler pages deploy dist --project-name neurogenesis-dev --branch "$branch" --commit-dirty=true
