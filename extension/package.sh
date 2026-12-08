#!/usr/bin/env bash
#   Copyright (c) 2026 Thaddeus MW.
#
# Packs the search page + settings into browser extensions.
# Run from the repo root after `npx tsc` and the sass build:
#   bash extension/package.sh [out_dir]
# Produces <out_dir>/kircic-search-chrome.zip and <out_dir>/kircic-search-firefox.xpi
# Only the files extension/index.html links (and the icons they use) are packed.
set -euo pipefail

OUT="${1:-dist}"
BUILD="$OUT/build"
VERSION="1.0.${GITHUB_RUN_NUMBER:-0}"

rm -rf "$OUT"
mkdir -p "$BUILD"
cp extension/index.html "$BUILD/"

# every script and stylesheet the page links
for file in $(grep -oE '(code|styles|extension)/[A-Za-z0-9_./-]+\.(js|css)' extension/index.html); do
    mkdir -p "$BUILD/$(dirname "$file")"
    cp "$file" "$BUILD/$file"
done

# every icon referenced by those files or the manifest (favicon)
# sidebar.js is skipped: its icons belong to the site navigation the extension doesn't build
# icon/bookmark/ is skipped: AssignedBookmarks (search_definitions) isn't used anywhere
ICONS=$(grep -rohE 'icon/[A-Za-z0-9_./-]+\.(svg|png|ico|webp)' "$BUILD" extension/manifest.json \
    --exclude=sidebar.js | grep -v '^icon/bookmark/' | sort -u)
for file in $ICONS; do
    mkdir -p "$BUILD/$(dirname "$file")"
    cp "$file" "$BUILD/$file"
done

# drop source map comments (maps aren't packed)
find "$BUILD" -name '*.css' -exec sed -i 's#/\*\# sourceMappingURL=[^*]*\*/##' {} +

# one manifest per browser: chrome warns about the firefox-only key, so strip it there
pack() {
    local name="$1" filter="$2"
    jq --arg v "$VERSION" ".version = \$v | $filter" extension/manifest.json > "$BUILD/manifest.json"
    (cd "$BUILD" && zip -qr -X "../$name" .)
    echo "packed $OUT/$name ($VERSION)"
}
pack kircic-search-chrome.zip 'del(.browser_specific_settings)'
pack kircic-search-firefox.xpi '.'

rm -rf "$BUILD"
