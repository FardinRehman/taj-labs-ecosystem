#!/usr/bin/env bash
# Binary assets (icons, splash, mipmaps) cannot travel through the UTF-8
# snapshot push to GitHub, so they are stored base64-encoded under
# apps/mobile/assets-base64/ mirroring their real paths. This script restores
# them before a CI APK build. Locally the real files already exist.
set -euo pipefail
cd "$(dirname "$0")/.."
count=0
while IFS= read -r -d '' f; do
  rel="${f#apps/mobile/assets-base64/}"
  dest="apps/mobile/${rel%.b64}"
  mkdir -p "$(dirname "$dest")"
  base64 -d "$f" > "$dest"
  count=$((count + 1))
done < <(find apps/mobile/assets-base64 -name '*.b64' -print0)
echo "Restored $count binary assets"
