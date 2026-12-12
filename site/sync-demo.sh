#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
name=infinite-canvas-prototype
curl --retry 3 -fsSL "https://github.com/yyguo0314/$name/releases/latest/download/$name.zip" -o "$work/skill.zip"
for file in flows.css flows.js; do
  unzip -p "$work/skill.zip" "$name/assets/$file" > "$work/$file"
  test -s "$work/$file"
done
mkdir -p assets
cp "$work/flows.css" "$work/flows.js" assets/
