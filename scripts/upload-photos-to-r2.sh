#!/usr/bin/env bash
# One-off: copy photos from the old local uploads/ folder into the R2 bucket.
# Keys stay the same file names, so /uploads/<file> links already saved in the
# database keep working.
#
#   bash scripts/upload-photos-to-r2.sh            # production bucket
#   bash scripts/upload-photos-to-r2.sh --local    # local dev bucket (.wrangler/state)
set -euo pipefail
BUCKET="the-bouquets-uploads"
WHERE="${1:---remote}"
shopt -s nullglob nocaseglob
n=0
for f in uploads/*.{jpg,jpeg,png,webp,avif}; do
  name="$(basename "$f")"
  case "${name,,}" in
    *.jpg|*.jpeg) type=image/jpeg ;; *.png) type=image/png ;;
    *.webp) type=image/webp ;; *.avif) type=image/avif ;;
  esac
  npx wrangler r2 object put "$BUCKET/$name" --file "$f" --content-type "$type" \
    --cache-control "public, max-age=31536000, immutable" "$WHERE"
  n=$((n + 1))
done
echo "Uploaded $n photo(s) to $BUCKET ($WHERE)"
