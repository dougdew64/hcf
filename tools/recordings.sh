#!/bin/bash
# The recordings the pages play are too large for git, so the published site takes them from a GitHub release.
#   tools/recordings.sh            write audio/SHA256SUMS for the recordings the pages use (commit it)
#   tools/recordings.sh --upload   the same, then upload them to the "recordings" release
# Run it after rendering a chapter that has a page. tools/site.sh refuses a recording that doesn't match.
set -euo pipefail
cd "$(dirname "$0")/.."
mapfile -t files < <(grep -oh 'src="\.\./audio/[^"]*\.m4b"' pages/*.html | sed 's/.*audio\///; s/"//' | sort -u)
(cd audio && sha256sum "${files[@]}" > SHA256SUMS && cat SHA256SUMS)
if [ "${1:-}" = --upload ]; then
  gh release view recordings > /dev/null 2>&1 || gh release create recordings --title "Recordings" \
    --notes "The narrations the pages play, made from chapters/ with tools/render.sh. The site's workflow fetches them."
  (cd audio && gh release upload recordings "${files[@]}" --clobber)
fi
