"""Make two disposable Jekyll source trees outside the repository for UI state tests."""
import json
from pathlib import Path
import shutil
import sys

source = Path(__file__).resolve().parents[1]
destination = Path(sys.argv[1]).resolve()
if destination == source or source in destination.parents:
    raise SystemExit("Choose a new directory outside the repository")
destination.mkdir(parents=True, exist_ok=False)

for variant in ("empty", "sample"):
    target = destination / variant
    shutil.copytree(source, target, ignore=shutil.ignore_patterns(
        ".git", "vendor", "_site", ".agents", "_checks", "beta", "docs", ".github"
    ))
    (target / "vendor/bundle").mkdir(parents=True)
    for collection in ("_series", "_announcements"):
        for document in (target / collection).glob("*.md"):
            document.unlink()
    for name in ("videos", "resources"):
        (target / "_data" / (name + ".yml")).write_text("[]\n")

sample = destination / "sample"
videos = [
    {"id": "fixture0001", "title": "Fixture recent challenge", "published_at": "2025-01-01", "kind": "Challenge"},
    {"id": "fixture0002", "title": "Fixture ungrouped video", "kind": "Snapshot"},
    {"id": "fixture0003", "title": "Fixture episode B", "series": "fixture-series", "order": 20},
    {"id": "fixture0004", "title": "Fixture episode A", "series": "fixture-series", "order": 10}
]
(sample / "_data/videos.yml").write_text(json.dumps(videos))
(sample / "_data/live_snapshot.yml").write_text(json.dumps({"state": "unavailable"}))
(sample / "_series/fixture-series.md").write_text("""---
title: Fixture series
key: fixture-series
status: Fixture status
playlist: https://example.invalid/playlist
cover: /assets/img/avatar.jpg
cover_width: 800
cover_height: 800
cover_alt: Fixture image
---
""")

(sample / "_announcements/fixture-note.md").write_text("""---
event_id: fixture-note
kind: Site update
title: Fixture site note
date: 2025-01-01T00:00:00Z
---
Fixture announcement unrelated to a video.
""")
