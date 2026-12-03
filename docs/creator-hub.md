# Building and editing Lautner.co

## Design decisions

Home introduces Lautner in the first screen and gives visitors a direct path to the latest video. The lavender portrait uses the existing Minecraft character. A locally hosted thumbnail carries the identity of the featured video. Text rows suit series, activity, and resources where the source material has no art.

The header wordmark stays in the same place on every page. Desktop navigation lists the sections. A mobile menu uses native disclosure, and the gear always opens Settings. Small installed windows add Home, Videos, Activity, and Resources along the bottom. The menu still reaches Series and Links. Navigation uses ordinary URLs, including on reload and browser back.

The visual contract uses system type, off-white paper, graphite text, and one violet accent. The desktop layout stops at 72rem. The phone view fits its main action near the portrait. The page structure, video crop, and editorial rows work in both appearances. Design skills are maintained separately in the project skills PR. [Design skills setup](https://github.com/Iautner/Iautner.github.io/pull/6)

| Change | Where to edit |
| --- | --- |
| Color and contrast, type steps, spacing, radius, focus ring, page measure | Top of assets/css/custom.css |
| Header, footer, link states, mobile menu, app dock | _data/navigation.yml and _includes/header.html, nav-items.html, footer.html |
| Page metadata, early appearance, status banners | _layouts/default.html and _includes/appearance.html |
| Featured video, resource, activity, or series presentation | _includes/video.html, resource.html, event.html, series-row.html |
| Series detail, episodes, and related resources | _layouts/series.html and _series |
| Overall description, language, and displayed app version | _data/metadata.yml |

The shared stylesheet uses a 4px spacing base, fluid heading sizes, a single small corner radius, and semantic foreground and surface pairs. Focus outlines are 3px. Hover feedback is brief, and the stylesheet disables transitions when the visitor requests reduced motion. There are no font downloads, player embeds, or UI libraries. Static pages render their content immediately. The only asynchronous UI in this release is the browser’s app update notice.

## Routes

| Route | Visitor task |
| --- | --- |
| / | Meet Lautner and watch the current video |
| /videos/ | Browse a featured selection, reach chronological channel uploads, and find series |
| /series/ | Choose a playthrough |
| /series/stoneblock-3/ | Watch a verified episode and find the publisher’s modpack |
| /activity/ | Read dated creator posts and site announcements |
| /resources/ | Find modpacks and published creator projects |
| /links/ | Reach the original eight social destinations and latest-video redirect |
| /settings/ | Choose an appearance, read install instructions, and check the version |
| /privacy/ | Understand local storage, hosting, and external links |
| /offline/ | Recover from opening an unsaved address while disconnected |

The beta build prefixes those paths with /beta. Use the Liquid relative_url filter for all internal paths. The original home shortcut ending in #links takes visitors to the new Links page. Without JavaScript the same fragment identifies the home’s social link.

## Adding content

**Videos.** Add a record to _data/videos.yml with the verified YouTube id, exact title, kind, and source URL. Mark one item featured to use it on Home and Videos. The first featured item in editorial order wins. Optional fields include summary, published_at, series, order, image, image_width, and image_height. Use Challenge for standalone challenges. Only a confirmed upload time belongs in published_at. The Recent uploads section otherwise links to the channel’s upload list. Use an owned or licensed local image and both intrinsic dimensions. Set save_offline to true only for a small thumbnail that belongs in the app shell. The current one is 36,534 bytes.

**Series.** Add _series/slug.md with title, key, and description in its front matter. Use the same key in each related video and set each video's order as a sorting value. Ordering does not imply an episode number. Optional fields are featured, status, playlist, cover, cover_width, cover_height, cover_alt, and resources, an array of directory IDs. Add longer Markdown notes below the front matter if useful. The collection produces the detail page and automatically includes it in offline navigation.

**Announcements.** Add _announcements/unique-name.md. Use a stable event_id, an ISO timestamp including the time zone in date, a kind such as Site update or Creator post, and a title. Markdown below the front matter supplies the description. Optional fields are link, link_label, image, image_width, image_height, and image_alt. For a post sharing an existing video, set video to its id. The timeline will reuse the exact video title and source link. Use the time the event happened. Save scheduled work outside the published collection until it is ready. The timeline sorts newest first. Each event has a linkable fragment matching event_id.

**Resources.** Add id, title, group, credit, description, and a verified HTTPS url in _data/resources.yml. New groups appear automatically in the order of their first record. For downloads, verify the actual publisher and file availability. A link to a repository should describe the repository.

**Social links.** Update the existing _data/links.yml for platform names, destinations, or social icons. Central smart links, contact email, and the creator’s GitHub profile are in _data/destinations.yml. The latest-video button always uses the existing smart link. Redirect management remains in its existing service. [Latest video](https://vid.lautner.co/)

## Verified editorial material

The creator’s linked Bluesky account shared “Minecraft’s New Pig Variants | Snapshot 25w02a” on January 10, 2025, and “Stoneblock 3 | The Nether Dungeon!!” on January 3, 2025. These are share dates. Each post identifies the associated YouTube link. The channel’s current redirect pointed to a different video during verification, so it remains a separate latest-video action. [Pig variants post](https://bsky.app/profile/lautner.co/post/3lfedamfxjk2u) · [Stoneblock post](https://bsky.app/profile/lautner.co/post/3leslydkiv225)

The pig thumbnail is the 1000 by 750 preview from the creator’s post. Its SHA-256 is 65c285f1fcfc50779ba2006b7a505f66486567f8e0eaa1e94617e85db944afd3. A centered 16:9 crop removes the letterboxing. The hero uses the original local creator artwork in thumbnail-og.png. [Original character asset](https://github.com/Iautner/Iautner.github.io/commit/9851b49b0f194809590cc1be66193773a0a5631a)

StoneBlock 3 has one verified episode. Its playlist, episode number, and status remain open. FTB Evolution is published as a modpack resource. A creator episode or playlist would establish it as a series. The two GitHub projects link directly to the creator’s public repositories. [StoneBlock 3](https://www.feed-the-beast.com/modpacks/100-ftb-stoneblock-3) · [FTB Evolution](https://www.feed-the-beast.com/modpacks/125-ftb-evolution) · [Mindful Launcher](https://github.com/Iautner/mindful-launcher) · [All the Lucky Blocks](https://github.com/Iautner/all-the-lucky-blocks)

## Appearance and installation

The page reads the appearance choice in the head, before the blocking stylesheet. System follows the device as it changes. Light and Dark override it. Each build uses a separate key such as lautner:/:appearance or lautner:/beta/:appearance. Changes sync across tabs for the same installation. When browser storage is unavailable, the choice applies to the current document. With JavaScript disabled the stylesheet follows the system.

Installation guidance lives in Settings. Actual browser menu labels depend on the device. The existing production and beta IDs, names, start URLs and scopes are preserved. The manifest uses the existing standard and maskable icons and a new 390 by 844 home screenshot. Beta has a visible label and noindex metadata. Canonical page links point to the corresponding production route for a future release.

Each scoped worker atomically installs a small versioned snapshot. The build timestamp rotates its cache name when GitHub Pages rebuilds the artifact. Core page navigations, version-matched styles and essential images come from that snapshot. Unknown online URLs go to the network and unsaved offline URLs show the recovery page. The worker only reads its own cache. The root build skips /beta entirely. Cache cleanup accepts only the current scope’s numbered shell and runtime names. External requests pass through to the browser. A waiting worker activates when the visitor chooses Reload to update, or through the browser’s normal lifecycle when the last old tab closes. If an installation fails before the snapshot is complete, the active worker keeps serving its previous version.

The two paths share a browser origin. The redesigned worker and preference keys isolate normal app operations by path. The older worker still deployed on production has origin-wide cache cleanup code. If that legacy worker ever reactivates, it can remove other caches. Beta cannot restrict a production script at the same origin. Promoting the already reviewed scope-safe root worker during a separately approved production release resolves this legacy behavior. Do not clear all site data as part of a beta migration.

## Live presentation contract

Home and Activity include _includes/live.html. With no verified input they emit no stream UI or additional script request. A future trusted adapter can provide the same snapshot to the pure confirmedStreams function and the presentLive renderer in assets/js/live.mjs. Use state confirmed, offline, or unavailable, an ISO checked_at timestamp, and a streams array. A YouTube item carries platform youtube and a verified video_id. A Twitch item carries platform twitch and the channel lautnergames. The adapter must validate creator ownership and actual live status before handing data to the component. Never accept a public query parameter as a signal.

The renderer handles either or both platforms. It constructs destination URLs, deduplicates by platform, and removes links when the five-minute confirmation expires. Future, malformed, stale, and unavailable data keep the section hidden. The five-minute freshness window is an initial presentation decision. Revisit it with the future backend’s verified refresh interval. Tests generate example signals outside the public build.

## Future integration

Keep manual featured selections, descriptions, resources, and editorial ordering in Git. Start a separately approved beta-only Worker with a cached, read-only activity endpoint. Deduplicate provider records by video ID, platform, and event lifecycle. Use stable event IDs to merge overlaps with curated items. Store the observation time and actual publication time separately. An unavailable endpoint should leave static content intact and expire any live signal. Test replay, expiration, simultaneous streams, and ending a stream before enabling the component. Notifications require separate opt-in, secrets, environments, and a later review. [Backend proposal](architecture.md)
