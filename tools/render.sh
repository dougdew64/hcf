#!/usr/bin/env bash
# Render one chapter script to audio/, in the series' only voice.
# Usage: tools/render.sh chapters/ep1-ch03-void-coefficient.txt "How Chernobyl Failed. Episode one. Chapter three. The void coefficient"
# Uses Piper and the respellings in ~/dev/audio (render.sh, pronounce.sed, voices/).
set -euo pipefail
root=$(dirname "$(dirname "$(readlink -f "$0")")")
script=$(readlink -f "$1"); title=$2
voice=en_GB-alan-medium
start=$(date +%s.%N)   # the recording carries this time, so an edit made while it renders shows as stale
out=$("$HOME/dev/audio/render.sh" "$script" "$voice" "$title")
touch -d "@$start" "$out"
mv "$out" "$root/audio/"
echo "audio/$(basename "$out")"
