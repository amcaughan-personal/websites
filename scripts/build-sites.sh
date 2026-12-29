#!/usr/bin/env bash
# Builds every site in sites/ into out/<site>/. A folder with a package.json is built with npm;
# any other is copied as it is.
set -euo pipefail
cd "$(dirname "$0")/.."

node scripts/check-photos.mjs

rm -rf out
for dir in sites/*/; do
  site="$(basename "$dir")"
  if [[ -f "$dir/package.json" ]]; then
    # Packages' own install scripts don't run: nothing here needs them.
    (cd "$dir" && npm ci --ignore-scripts --no-audit --no-fund && npm run build)
    source="$dir/dist"
  else
    source="$dir"
  fi
  mkdir -p "out/$site"
  cp -R "$source/." "out/$site/"
done
