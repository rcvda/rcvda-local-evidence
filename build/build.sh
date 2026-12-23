#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PLUG="$ROOT/plugin/rcvda-local-evidence"
DATA_REF="${RCVDA_DATA_REF:-main}"
SIB="$ROOT/../tees-valley-local-evidence/data"
CDN="https://cdn.jsdelivr.net/gh/rcvda/tees-valley-local-evidence@${DATA_REF}/data"
refresh() {
  local f="$1" pat="$2" dst="$PLUG/assets/data/$1"
  if [ "${RCVDA_SKIP_FETCH:-}" = "1" ]; then echo "skip $f (RCVDA_SKIP_FETCH)"; return; fi
  if [ -f "$SIB/$f" ] && grep -q "$pat" "$SIB/$f"; then cp "$SIB/$f" "$dst"; echo "$f from sibling"; return; fi
  if command -v curl >/dev/null 2>&1 && curl -fsSL "$CDN/$f" -o "$dst.tmp" && grep -q "$pat" "$dst.tmp"; then mv "$dst.tmp" "$dst"; echo "$f from CDN"; return; fi
  rm -f "$dst.tmp" 2>/dev/null || true; echo "WARNING: could not refresh $f - keeping bundled copy."
}
refresh "local-evidence-dashboard-data.json" "\"areas\""
refresh "local-evidence-lsoa-lookup.json" "\"lsoas\""
refresh "geo/tv-lsoa-2021-bsc.geojson" "FeatureCollection"
refresh "geo/tv-boroughs.geojson" "FeatureCollection"
mkdir -p "$ROOT/dist"
( cd "$ROOT/plugin" && rm -f "$ROOT/dist/rcvda-local-evidence.zip" && zip -rq "$ROOT/dist/rcvda-local-evidence.zip" rcvda-local-evidence )
echo "Build complete: dist/rcvda-local-evidence.zip"
