#!/usr/bin/env bash
#   Copyright (c) 2026 Thaddeus MW.
#
# Packs the search page, notes page + settings into browser extensions.
# Run from the repo root after `npx tsc` and the sass build (styles and extension):
#   bash extension/package.sh [out_dir]
# Produces <out_dir>/kircic-search-chrome.zip and <out_dir>/kircic-search-firefox.xpi
# Only the files the pages and manifest link (and the icons they use) are packed.
# Every script and stylesheet is compiled from TypeScript / SCSS first: no .js or .css lives in extension/ in git.
set -euo pipefail

OUT="${1:-dist}"
BUILD="$OUT/build"
VERSION="1.0.${GITHUB_RUN_NUMBER:-0}"

rm -rf "$OUT"
mkdir -p "$BUILD"
PAGES="extension/index.html extension/popup.html"
cp $PAGES "$BUILD/"

# every script and stylesheet the pages and manifest (background) link,
# and the content script the background registers (extension/sync.js)
for file in $(grep -ohE '(code|styles|extension)/[A-Za-z0-9_./-]+\.(js|css)' $PAGES extension/manifest.json extension/background.ts | sort -u); do
    mkdir -p "$BUILD/$(dirname "$file")"
    cp "$file" "$BUILD/$file"
done

# every icon referenced by those files or the manifest (favicon)
# sidebar.js is skipped: its icons belong to the site navigation the extension doesn't build
# icon/bookmark/ is skipped: AssignedBookmarks (search_definitions) isn't used anywhere
ICONS=$(grep -rohE 'icon/[A-Za-z0-9_./-]+\.(svg|png|ico|webp)' "$BUILD" extension/manifest.json \
    --exclude=sidebar.js | grep -v '^icon/bookmark/' | sort -u)
# icons no grep finds: the Tools buttons' search icon lives in the skipped sidebar.js,
# and the note editor builds its check icon path at runtime (NoteViewer.displayEditing)
ICONS="$ICONS icon/search.svg icon/check.svg"
for file in $ICONS; do
    mkdir -p "$BUILD/$(dirname "$file")"
    cp "$file" "$BUILD/$file"
done

# drop source map comments (maps aren't packed)
find "$BUILD" -name '*.css' -exec sed -i 's#/\*\# sourceMappingURL=[^*]*\*/##' {} +

# one manifest per browser: chrome warns about the firefox-only key,
# and each runs the background differently (chrome: service worker, firefox: scripts)
pack() {
    local name="$1" filter="$2"
    jq --arg v "$VERSION" ".version = \$v | $filter" extension/manifest.json > "$BUILD/manifest.json"
    (cd "$BUILD" && zip -qr -X "../$name" .)
    echo "packed $OUT/$name ($VERSION)"
}
pack kircic-search-chrome.zip 'del(.browser_specific_settings, .background.scripts)'
pack kircic-search-firefox.xpi 'del(.background.service_worker)'

rm -rf "$BUILD"
