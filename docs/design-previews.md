# Lautner.co beta design review

Use the [gallery](https://lautner.co/beta/designs/) or the Designs link in the beta header. The [current beta](https://lautner.co/beta/) stays available for comparison. Pick a design and browse Home, Videos, and Links. The comparison bar keeps the page when switching designs. Back and Forward work normally. The half-filled circle opens appearance settings.

| Design | What to compare | Direct links |
| --- | --- | --- |
| Personal | A first-person greeting, the original avatar, and muted green. The introduction takes precedence over the thumbnail. | [Home](https://lautner.co/beta/designs/personal/) · [Videos](https://lautner.co/beta/designs/personal/videos/) · [Links](https://lautner.co/beta/designs/personal/links/) |
| Editorial | A large serif nameplate, warm paper colors, and the featured upload as a cover story. This relies most on strong artwork. | [Home](https://lautner.co/beta/designs/editorial/) · [Videos](https://lautner.co/beta/designs/editorial/videos/) · [Links](https://lautner.co/beta/designs/editorial/links/) |
| Companion | A compact, persistent profile and direct YouTube and Discord actions. The wide layout puts navigation beside the content. | [Home](https://lautner.co/beta/designs/companion/) · [Videos](https://lautner.co/beta/designs/companion/videos/) · [Links](https://lautner.co/beta/designs/companion/links/) |

The [standalone directory](https://lautner.co/beta/links-card/) is a separate, script-free copy of the original social links concept. It has its own [privacy page](https://lautner.co/beta/links-card/privacy/). It follows the display setting on the device. See [links and community plans](links-and-channel.md) for the release process and future Discord work.

## Implementation

- The three designs use the existing Jekyll navigation, social destinations, videos, and series. The featured video is an editorial pick. The latest-video action uses the existing `vid.lautner.co` redirect. A missing thumbnail leaves a text link. Settings, series details, and privacy remain shared pages.
- Each design has three short front matter files, one Liquid include, and one stylesheet. The registry in `_data/designs.yml` controls the gallery and comparison order. The shared design layout handles navigation, appearance, and app status. Its base stylesheet sets type, spacing, focus, safe areas, and reduced motion. Each page loads just the base and the selected design styles. System fonts and local images avoid requests to third parties.
- The gallery shows actual light-mode desktop captures, including in the dark gallery, so the three examples stay comparable. To see the dark themes, open a design and switch appearance. The choice applies to the beta app only. The standalone directory has no preference storage.
- All beta pages opt out of indexing. The preview pages share the beta manifest, worker, and update prompt. An installed narrow window uses the bottom dock for primary navigation. An ordinary browser keeps those links in the header. The worker saves requested preview pages and their allowlisted assets after it takes control. Visit pages while online before depending on them offline. An unvisited page uses the existing offline fallback. An accepted app update starts a fresh cache.
- The actual production worker predates the scoped cache implementation. It can still clear other origin caches on activation. Keep the [production migration](creator-hub.md) separate. Never clear the entire origin to update a preview.
- Select a final design before a production release. Remove the comparison routes, reference screenshots, gallery navigation, and matching preview cache entries before promoting the chosen layout. Keep the existing deep links, redirects, and social data intact.

## Repeat the checks

Build both Jekyll outputs as shown in the [README](../README.md). The following commands use the same build location. Playwright and Chromium are testing tools. Sharp is needed only to refresh the three WebP thumbnails. The site ships none of them.

```sh
export CHROMIUM_PATH=/usr/bin/chromium
node _checks/browser.cjs /tmp/lautner-review
node _checks/design-previews.cjs /tmp/lautner-review
node _checks/accessibility.cjs /tmp/lautner-review
node _checks/installability.cjs /tmp/lautner-review
node --test _checks/live.test.mjs
node _checks/design-previews.cjs /tmp/lautner-review capture /tmp/lautner-screens
```

To refresh the gallery after a visual change, run `node _checks/design-previews.cjs /tmp/lautner-review gallery assets/img`, rebuild, and check the gallery again. Keep the large PNG captures outside Jekyll.

Use Lighthouse 13.8.0 and a fresh output directory. The commands below use Bash expansion and assume the Lighthouse CLI is on PATH. Set `LIGHTHOUSE` to a different executable path as needed. Run the audits after browser tests finish so other headless sessions do not distort the simulated CPU timings.

```sh
export CHROME_PATH="$CHROMIUM_PATH"
node _checks/lighthouse.cjs /tmp/lautner-review /tmp/lautner-scores /designs/ /designs/{personal,editorial,companion}/{,videos/,links/}
mkdir -p /tmp/lautner-portable
python3 _checks/export-links.py /tmp/lautner-review/root /tmp/lautner-portable/root
node _checks/lighthouse.cjs /tmp/lautner-portable /tmp/lautner-links-scores / /privacy/
```

The runner writes raw reports and a summary. It checks each page and profile separately, with three cold browser sessions per pair. The goal is 100 in each category. Every category median must reach at least 95. SEO uses the local indexable root build and the standalone export. Preserve the beta robots directive. A local result cannot predict public network latency or real-user Core Web Vitals.

## Verification

- Root and beta builds passed with the committed GitHub Pages 228 dependencies, Ruby 3.1.6, and Jekyll 3.9.3. Neither included the skills, internal documentation, test helpers, or a nested beta directory.
- Chromium 156 and Playwright 1.62.1 passed 288 preview combinations and 240 existing route combinations. The matrix covered 320, 375, 390, 768, 1024, and 1440 CSS pixels in light and dark modes under both URL roots. The preview tests checked navigation, keyboard dismissal, history, appearance persistence, and unexpected requests.
- Axe 4.14.1 reported no automated WCAG A or AA violations in 48 preview scans at 390 and 1440 pixels. Another 24 checks at 320 pixels covered disabled JavaScript. Human screen reader review, physical installation, and iPhone safe areas remain unverified.
- An initial desktop run showed a layout shift on Personal Videos. Delaying images exposed a thumbnail that flexed before it decoded. Its column now keeps a stable width. All 12 follow-up page loads reported zero shift, including six with delayed media and scripts.
- Both local manifests passed Chromium installability checks. Real local service workers passed separate cache, user-controlled update, offline navigation, saved preview, and fallback tests. Installed navigation used an emulated standalone flag. Isolated fixtures covered empty content, optional metadata, ordering, and live states.
- The standalone export was checked for its six-file allowlist, correct root links, privacy route, local assets, and absence of a beta prefix. The exporter rejected beta input and an existing destination. Publishing a gallery does not change DNS or publish this export.
