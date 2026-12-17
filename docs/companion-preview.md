# Companion preview

The standalone site uses https://links.lautner.co as its canonical origin. Reserve https://link.lautner.co for an optional redirect to the plural host at launch. Keep the older links-card export separate.

Build a local preview with `bundle exec jekyll build --config _config.yml,_config-links.yml --destination /tmp/companion/root`. Run `node _checks/companion-release.cjs /tmp/companion` with Playwright and Chromium available. Keep noindex enabled during preview.

Edit the light and dark values in `assets/css/companion-release.css`. The canvas uses `--paper`. Adjust `--hover` to change hover fills.

Only set `verified_playlist_id` on a series after checking its public playlist. Put confirmed member video IDs in `verified_episode_ids`. StoneBlock 3 currently uses the direct episode fallback.
