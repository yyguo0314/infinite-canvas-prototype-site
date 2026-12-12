#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
name=infinite-canvas-prototype
repo="yyguo0314/$name"
releases="https://github.com/$repo/releases"

release_api() {
  endpoint="https://api.github.com/repos/$repo/releases$1"
  set -- -H 'Accept: application/vnd.github.html+json'
  if [ -n "${GH_TOKEN:-}" ]; then
    set -- "$@" -H "Authorization: Bearer $GH_TOKEN"
  fi
  curl --retry 3 --connect-timeout 10 --max-time 45 -fsS "$@" "$endpoint"
}

# A backfilled release can be newer by date without being GitHub's Latest.
release_api /latest > "$work/latest.json"
release_api '?per_page=30' > "$work/history.json"
python3 - "$work" "$releases" > "$work/tag" <<'PY'
import json
import sys
from datetime import datetime
from pathlib import Path
from urllib.parse import quote

work, base = Path(sys.argv[1]), sys.argv[2]
latest = json.loads((work / "latest.json").read_text(encoding="utf-8"))
history = json.loads((work / "history.json").read_text(encoding="utf-8"))

def published(release):
    return not release["draft"] and not release["prerelease"] and bool(release["published_at"])

if not published(latest) or not isinstance(history, list):
    raise ValueError("Expected a published GitHub release and release history")

previous = [r for r in history if published(r) and r["tag_name"] != latest["tag_name"]]
previous.sort(key=lambda r: r["published_at"], reverse=True)
entries = []
for release in [latest, *previous[:4]]:
    tag = release["tag_name"]
    if not tag or not release["html_url"].startswith(base + "/tag/"):
        raise ValueError("Unexpected release tag or link")
    datetime.fromisoformat(release["published_at"].replace("Z", "+00:00"))
    entries.append({
        "tag": tag,
        "title": release.get("name") or "",
        "url": release["html_url"],
        "date": release["published_at"],
        "notes": release.get("body_html") or "",
    })

(work / "releases.js").write_text(f"window.siteReleases = {json.dumps(entries)};\n", encoding="utf-8")
print(quote(latest["tag_name"], safe=""))
PY

# Pin the ZIP to the same release even if Latest changes during the build.
curl --retry 3 --connect-timeout 10 --max-time 60 -fsSL "$releases/download/$(cat "$work/tag")/$name.zip" -o "$work/skill.zip"
for file in flows.css flows.js; do
  unzip -p "$work/skill.zip" "$name/assets/$file" > "$work/$file"
  test -s "$work/$file"
done
mkdir -p assets
cp "$work/flows.css" "$work/flows.js" "$work/releases.js" assets/
