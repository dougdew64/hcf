#!/usr/bin/env bash
# List the chapter scripts whose recording is missing or older than the script.
root=$(dirname "$(dirname "$(readlink -f "$0")")")
status=0
for s in "$root"/chapters/*.txt; do
  a="$root/audio/$(basename "${s%.txt}")-en_GB-alan-medium.m4b"
  if [ ! -e "$a" ]; then echo "missing: $(basename "$s")"; status=1
  elif [ "$s" -nt "$a" ]; then echo "stale:   $(basename "$s")"; status=1; fi
done
[ $status = 0 ] && echo "all recordings current"
exit $status
