#!/bin/bash
# Assemble the published site in site/: the pages, Rumoca, and the recordings, in the folders the pages expect.
# Needs npm run vendor, and the recordings in audio/. Used by .github/workflows/pages.yml; also works locally.
set -euo pipefail
cd "$(dirname "$0")/.."
(cd audio && sha256sum --check --quiet SHA256SUMS) || { echo "the recordings don't match audio/SHA256SUMS: run tools/recordings.sh --upload"; exit 1; }
test -f pages/vendor/rumoca.js || { echo "no simulator: run npm run vendor"; exit 1; }
rm -rf site; mkdir -p site/pages site/audio
cp pages/index.html site/index.html
cp pages/ep*.html pages/ep*.png site/pages/; cp -r pages/vendor site/pages/
while read -r _ f; do cp "audio/$f" site/audio/; done < audio/SHA256SUMS
du -sh site
