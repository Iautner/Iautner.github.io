# Creator hub review

## Branch and deployment baseline

The implementation branch starts at dev commit 05de3c6. At preflight, main was 7291a6e and there were no open pull requests or outstanding follow-up branches. PR 3 delivered the foundation. PR 4 merged the beta name and flash fix at 40782a9. PR 5 refreshed the cached beta metadata. The skill setup was prepared first as an independent review against dev. The redesign uses its pinned skills through a separate worktree. [Foundation](https://github.com/Iautner/Iautner.github.io/pull/3) · [Beta name and flash fix](https://github.com/Iautner/Iautner.github.io/pull/4) · [Cache follow-up](https://github.com/Iautner/Iautner.github.io/pull/5) · [Project design skills](https://github.com/Iautner/Iautner.github.io/pull/6)

The beta deployment workflow exists on both main and dev. Both revisions listen for pushes to dev and allow manual dispatch. The Actions history for the PR 3 merge SHA contains one successful manual run. GitHub identifies the merging account as Iautner. The records available to this review do not identify the credential used to generate a push or explain the missing automatic run. There is insufficient evidence to attribute it to a token, disabled workflow, or Cloudflare. Subsequent push-triggered runs succeeded for both follow-up merge SHAs. The Pages build for main at 7291a6e also succeeded. The redesign uses that existing workflow. [PR 3 manual run](https://github.com/Iautner/Iautner.github.io/actions/runs/46934560198) · [PR 4 automatic run](https://github.com/Iautner/Iautner.github.io/actions/runs/46942915885) · [PR 5 automatic run](https://github.com/Iautner/Iautner.github.io/actions/runs/46949512452) · [Pages build](https://github.com/Iautner/Iautner.github.io/actions/runs/46946416014)

After the creator hub is approved and merged, inspect the run for the new dev SHA, then the Pages run for the generated main commit. If the push run is missing, select Deploy dev to beta in Actions, choose Run workflow and the dev branch. Its publishing checkout builds dev and stages only beta. Finally inspect the deployed manifest, one inner route, and the waiting worker update. Cloudflare HTML freshness is a separate live check. No infrastructure credentials are required for this redesign.

## Screenshot gallery

These are local Chromium captures of the beta build. Desktop is 1440 by 960 and mobile is 390 by 844. Full-page captures extend below the viewport. The previous home comes from the same dev foundation with the design-skills-only changes, which produce identical public markup. The manifest screenshots are separate first-viewport captures for each installation.

![Desktop light and mobile dark home screens](previews/overview.webp)

| Page | Desktop light | Desktop dark | Mobile light | Mobile dark |
| --- | --- | --- | --- | --- |
| Home | [Light](previews/home-desktop-light.webp) | [Dark](previews/home-desktop-dark.webp) | [Light](previews/home-mobile-light.webp) | [Dark](previews/home-mobile-dark.webp) |
| Videos | [Light](previews/videos-desktop-light.webp) | [Dark](previews/videos-desktop-dark.webp) | [Light](previews/videos-mobile-light.webp) | [Dark](previews/videos-mobile-dark.webp) |
| Series | [Light](previews/series-desktop-light.webp) | [Dark](previews/series-desktop-dark.webp) | [Light](previews/series-mobile-light.webp) | [Dark](previews/series-mobile-dark.webp) |
| StoneBlock 3 | [Light](previews/series-stoneblock-3-desktop-light.webp) | [Dark](previews/series-stoneblock-3-desktop-dark.webp) | [Light](previews/series-stoneblock-3-mobile-light.webp) | [Dark](previews/series-stoneblock-3-mobile-dark.webp) |
| Activity | [Light](previews/activity-desktop-light.webp) | [Dark](previews/activity-desktop-dark.webp) | [Light](previews/activity-mobile-light.webp) | [Dark](previews/activity-mobile-dark.webp) |
| Resources | [Light](previews/resources-desktop-light.webp) | [Dark](previews/resources-desktop-dark.webp) | [Light](previews/resources-mobile-light.webp) | [Dark](previews/resources-mobile-dark.webp) |
| Links | [Light](previews/links-desktop-light.webp) | [Dark](previews/links-desktop-dark.webp) | [Light](previews/links-mobile-light.webp) | [Dark](previews/links-mobile-dark.webp) |
| Settings | [Light](previews/settings-desktop-light.webp) | [Dark](previews/settings-desktop-dark.webp) | [Light](previews/settings-mobile-light.webp) | [Dark](previews/settings-mobile-dark.webp) |
| Privacy | [Light](previews/privacy-desktop-light.webp) | [Dark](previews/privacy-desktop-dark.webp) | [Light](previews/privacy-mobile-light.webp) | [Dark](previews/privacy-mobile-dark.webp) |
| Previous home | [Light](previews/before-home-desktop-light.webp) | [Dark](previews/before-home-desktop-dark.webp) | [Light](previews/before-home-mobile-light.webp) | [Dark](previews/before-home-mobile-dark.webp) |

## Build and browser evidence

- Both root and beta builds used the committed GitHub Pages 228 bundle, Jekyll 3.9.3, and Ruby 3.1.6. The browser was Linux Chromium 156.0.8078.79 through Playwright. The site has no new runtime dependencies.
- A temporary integration of both review branches built at both paths. Each output contained 31 public files. Neither included project skills, AGENTS.md, internal documentation, test tooling, fixture records, or a nested beta build. The local development environment reported all six repository skills enabled.
- The route matrix covers ten routes, two installations, two appearances, and six widths. The 240 combinations passed for content landmarks, titles, canonical URLs, indexing, active navigation, image dimensions, reduced motion, and horizontal overflow. All 40 referenced local destinations resolved. The matrix recorded zero browser console errors, page exceptions, and third-party requests.
- Keyboard checks covered skip navigation, visible focus, native menu open and dismiss, radio arrow keys, deep links and browser history. Reduced motion removed control transitions. Accessibility checks exercised landmark roles, accessible names, duplicate IDs, and text tokens on both surfaces. The lowest tested text contrast was 6.17 to 1 in light mode and 6.97 to 1 in dark mode.
- Theme tests covered device changes, reload, two tabs, different preferences on root and beta, denied storage, and JavaScript disabled. With CSS delivery deliberately held back, the stored theme and browser theme color were set before first contentful paint.
- A temporary regular Chromium profile was used for the manifest and installability checks. Headless install and launch commands also succeeded during investigation, but that browser did not consistently expose a standalone window. The navigation suite exercises the iOS-style standalone signal on Chromium, including four dock links, current location, landscape rotation, 44px targets, footer clearance, and installed guidance. Physical iPhone, iPad, Android, desktop OS integration, and assistive technology sessions still need device testing.
- Two actual workers installed on one local origin. A beta update entered the waiting state, activated on the reload button, and retired only its previous cache. Production preferences, the production shell, an unrelated beta cache, and a legacy cache survived. All ten routes loaded offline in each installation. An unsaved address displayed the offline recovery page. A root-only installation left an unvisited beta URL to the network.
- Disposable Jekyll builds covered empty resources, announcements, and series. Additional cases covered a recent upload, standalone challenge, ungrouped video, ordered episodes, optional cover/status/playlist, an announcement independent of video metadata, five live presentation states, refresh before expiry, and automatic expiration. Public output contains none of the fixtures.
- The currently delivered stylesheet is about 14 KB uncompressed. The previously requested Primer and custom stylesheets totaled 769,679 bytes. The captured pages use one local stylesheet and no external fonts, embeds, or trackers. Core Web Vitals from real visitors and physical-device performance were outside these local measurements.
- A separate visual reviewer identified the mobile portrait crop as too wide. The final crop brings the existing character’s face forward within the same height. The second review found no material issue. The local visual pattern check reported zero errors and warnings across 24 presentation files.

## External destinations

Twenty distinct external destinations were checked from the cloud environment. Thirteen returned HTTP 200. Discord redirected to its invite URL. The existing latest-video shortcut returned HTTP 302 to video tVI2Xx5qNQw. Four YouTube requests were blocked by the environment, and Twitter returned HTTP 403. The creator’s own posts corroborated both selected video links. Public social landing responses establish reachability only. The older social destinations were preserved as configured. [Creator sources](creator-hub.md#verified-editorial-material)

## Reproducing the checks

The test programs use an existing Playwright installation and a Chromium executable. The website build itself only needs the Ruby bundle. Supply the executable using CHROMIUM_PATH when the Playwright browser is not installed in its default location. From the repository root, run the two builds in the README, followed by these commands.

```sh
node --test _checks/live.test.mjs
node _checks/browser.cjs /tmp/lautner-review
node _checks/accessibility.cjs /tmp/lautner-review
node _checks/installability.cjs /tmp/lautner-review
node _checks/screenshots.cjs /tmp/lautner-review /tmp/lautner-review-images
```

`_checks/browser.cjs` serves both build outputs under one temporary loopback origin and simulates an update in the test server response. Source files stay read-only. For content-state fixtures, create fresh source copies outside the checkout, build them, and run the browser assertions.

```sh
python3 _checks/fixtures.py /tmp/lautner-fixture-inputs
bundle exec jekyll build --source /tmp/lautner-fixture-inputs/empty --baseurl /beta --destination /tmp/lautner-fixture-empty/beta
bundle exec jekyll build --source /tmp/lautner-fixture-inputs/sample --baseurl /beta --destination /tmp/lautner-fixture-sample/beta
node _checks/states.cjs /tmp/lautner-fixture-empty /tmp/lautner-fixture-sample
```

## Files in the redesign

| Area | Files and purpose |
| --- | --- |
| Public routes | index.html, videos.html, series.html, activity.html, resources.html, links.html, settings.html, privacy.md, and offline.html implement the new site map |
| Content | _data/destinations.yml, navigation.yml, videos.yml, resources.yml, metadata.yml, _announcements, and _series hold editorial records, URLs, navigation, and version information. Existing social entries stay in _data/links.yml |
| Layouts | _layouts/default.html and series.html, plus the shared navigation, appearance, feature, activity, live, and resource includes. Old links and profile includes and index.md have been retired |
| Styling and media | assets/css/custom.css replaces the previous utility stack. assets/css/primer.css is removed. The existing character artwork and social marks are reused. interface.svg, pig-variants.webp, install-beta.webp, and Screenshot.png supply small local UI and editorial assets |
| App behavior | assets/js/site.js, assets/js/live.mjs, manifest.json, and service-worker.js implement scoped UI behavior, live presentation, install identity, and offline snapshots |
| Jekyll and QA | _config.yml registers the collections and disables the unused default theme. _checks contains local verification and disposable fixture tooling |
| Project records | README, creator-hub.md, roadmap.md, this review, and the preview gallery document the implementation. The historical audit and visual proposal point to current results |

The only production-style output built during development was local. Reviewing or opening these pull requests does not publish the redesign. The next decisions are the beta review, physical installation checks, and which verified videos or playlists to feature next.
