#!/usr/bin/env bash
# Uploads out/<site>/ to s3://<bucket>/<site>/ and clears CloudFront's cache.
# Usage: scripts/publish-sites.sh <bucket> <distribution ID>
set -euo pipefail
cd "$(dirname "$0")/.."
bucket="$1" distribution="$2"

# Astro puts a hash of the contents in these files' names, so browsers can keep them forever.
hashed="_astro/*"

for dir in out/*/; do
  target="s3://$bucket/$(basename "$dir")"
  # Styles and images first, so no page is ever live before what it uses.
  aws s3 sync "$dir" "$target" --only-show-errors --exclude "*" --include "$hashed" \
    --cache-control "public, max-age=31536000, immutable"
  # CloudFront keeps everything else until it's cleared below; browsers check each time.
  aws s3 sync "$dir" "$target" --only-show-errors --delete --exclude "$hashed" \
    --cache-control "public, max-age=0, s-maxage=31536000, must-revalidate"
done

invalidation="$(aws cloudfront create-invalidation --distribution-id "$distribution" --paths "/*" \
  --query Invalidation.Id --output text)"
aws cloudfront wait invalidation-completed --distribution-id "$distribution" --id "$invalidation"

# Now that no cached page uses them, remove old styles and images.
for dir in out/*/; do
  aws s3 sync "$dir" "s3://$bucket/$(basename "$dir")" --only-show-errors --delete --size-only \
    --exclude "*" --include "$hashed"
done
