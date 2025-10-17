#!/usr/bin/env bash
set -euo pipefail

if ! command -v pnpm >/dev/null 2>&1; then
  corepack enable
  corepack prepare pnpm@9.12.0 --activate
fi

pnpm install

echo "JWT_SECRET=dev-secret" > .env

echo "Setup complete. Run: pnpm -w dev"