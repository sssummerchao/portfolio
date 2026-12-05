#!/usr/bin/env bash
set -eu

if ! IFS= read -r -s -p 'Paste the Neon preview connection URL, then press Return: ' preview_database_url; then
  printf '\nNo database URL was entered.\n' >&2
  exit 1
fi
printf '\n'

case "$preview_database_url" in
  postgres://*|postgresql://*) ;;
  *)
    printf 'Expected a PostgreSQL URL beginning with postgresql://.\n' >&2
    exit 1
    ;;
esac

DATABASE_URL="$preview_database_url" PAYLOAD_CONFIG_PATH=src/payload.config.ts \
  exec npx --yes --package=node@24 --call 'payload --disable-transpile migrate'
