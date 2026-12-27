# Building and editing Lautner.co

## Beta design

Split puts the creator profile beside a featured YouTube player. The columns stack when the screen or text size leaves too little room. The preview uses a local image or the YouTube thumbnail. Only a user pressing Play replaces the entire preview with the official privacy-enhanced player and requests playback. Video titles and Watch on YouTube open the public watch URL. External links request a new tab. The device chooses whether to open an app. Containers under 200 CSS pixels wide show the title as a direct link. Playback requires a connection.

Settings stores Automatic, Top tabs, Bottom tabs or Sidebar per origin and base path. A previous bottom-tab opt-in carries over. Automatic uses bottom tabs on phones in both the browser and the installed app, centered top tabs at 700 × 500 CSS pixels and above, and a sidebar when the browser reports two horizontal viewport segments. The sidebar button switches between top tabs and a pinned sidebar. Below 700 CSS pixels a forced sidebar opens as a modal drawer. Screen geometry takes priority over device names.

At widths up to 255 CSS pixels or when the browser identifies watchOS, five icon tabs stay at the bottom regardless of the saved preference. The labels remain accessible to screen readers. The Links heading is visually hidden. Nested series pages keep the All series back link.

Jekyll renders the links. The bottom bar uses the tablet tab colors and switches to icons when labels would crowd together. The previous active tab path is kept briefly in session storage for the transition across pages. Reduced motion disables the slide and reduced transparency uses an opaque surface.

YouTube’s IFrame API loads only on Play. If the browser blocks the initial start, the controller can try muted playback once. The direct title link remains available when scripts or playback are blocked.

| Change | Where to edit |
| --- | --- |
| Color, spacing, focus states and dock | assets/css/companion-release.css |
| Header, footer and tabs | _includes/companion-shell.html and _includes/design-nav.html |
| Featured video and embeds | _includes/home-preview.html and _includes/companion-player.html |
| Series detail, episodes and resources | _layouts/series.html and _series |
| App version and description | _data/metadata.yml |

## Routes

| Route | Visitor task |
| --- | --- |
| / | Meet Lautner and watch the current video |
| /videos/ | Browse the curated videos and find series |
| /series/ | Choose a playthrough |
| /series/stoneblock-3/ | Watch a verified episode and find the publisher’s modpack |
| /activity/ | Read dated creator posts and site announcements |
| /resources/ | Find modpacks and published creator projects |
| /links/ | Browse the embedded directory with a local fallback |
| /settings/ | Choose an appearance, read install instructions, and check the version |
| /privacy/ | Understand local storage, hosting, and external links |
| /offline/ | Recover from opening an unsaved address while disconnected |

Beta runs at the root of beta.lautner.co. Use the Liquid relative_url filter for internal paths. The Links tab stays on /links/. It embeds https://links.lautner.co/embed/ and accepts height updates only from that frame and origin. The cached local directory works offline or when the frame cannot load.

## Adding content

The homepage and Videos share `_data/videos.yml`. Series pages use `_series` and match episodes by series key.

**Announcements.** Add _announcements/unique-name.md. Use a stable event_id, an ISO timestamp including the time zone in date, a kind such as Site update or Creator post, and a title. Markdown below the front matter supplies the description. Optional fields are link, link_label, image, image_width, image_height, and image_alt. For a post sharing an existing video, set video to its id. The timeline will reuse the exact video title and source link. Use the time the event happened. Save scheduled work outside the published collection until it is ready. The timeline sorts newest first. Each event has a linkable fragment matching event_id.

**Resources.** Add id, title, group, credit, description, and a verified HTTPS url in _data/resources.yml. New groups appear automatically in the order of their first record. For downloads, verify the actual publisher and file availability. A link to a repository should describe the repository.

**Social links.** Update the existing _data/links.yml for platform names, destinations, or social icons. Central smart links, contact email, and the creator’s GitHub profile are in _data/destinations.yml. The latest-video button always uses the existing smart link. Redirect management remains in its existing service. [Latest video](https://vid.lautner.co/)

## Verified editorial material

The creator’s linked Bluesky account shared “Minecraft’s New Pig Variants | Snapshot 25w02a” on January 10, 2025, and “Stoneblock 3 | The Nether Dungeon!!” on January 3, 2025. These are share dates. Each post identifies the associated YouTube link. The channel’s current redirect pointed to a different video during verification, so it remains a separate latest-video action. [Pig variants post](https://bsky.app/profile/lautner.co/post/3lfedamfxjk2u) · [Stoneblock post](https://bsky.app/profile/lautner.co/post/3leslydkiv225)

The pig thumbnail is the 1000 by 750 preview from the creator’s post. Its SHA-256 is 65c285f1fcfc50779ba2006b7a505f66486567f8e0eaa1e94617e85db944afd3. A centered 16:9 crop removes the letterboxing. The hero uses the original local creator artwork in thumbnail-og.png. [Original character asset](https://github.com/Iautner/Iautner.github.io/commit/9851b49b0f194809590cc1be66193773a0a5631a)

StoneBlock 3 has one verified episode. Its playlist, episode number, and status remain open. FTB Evolution is published as a modpack resource. A creator episode or playlist would establish it as a series. The two GitHub projects link directly to the creator’s public repositories. [StoneBlock 3](https://www.feed-the-beast.com/modpacks/100-ftb-stoneblock-3) · [FTB Evolution](https://www.feed-the-beast.com/modpacks/125-ftb-evolution) · [Mindful Launcher](https://github.com/Iautner/mindful-launcher) · [All the Lucky Blocks](https://github.com/Iautner/all-the-lucky-blocks)

## Appearance and installation

The page reads the appearance choice in the head, before the blocking stylesheet. System follows the device as it changes. Light and Dark override it. Each build uses a separate key such as lautner:/:appearance or lautner:/beta/:appearance. Changes sync across tabs for the same installation. When browser storage is unavailable, the choice applies to the current document. With JavaScript disabled the stylesheet follows the system.

Installation guidance lives in Settings. Actual browser menu labels depend on the device. The existing production and beta IDs, names, start URLs and scopes are preserved. The manifest uses the existing standard and maskable icons and a new 390 by 844 home screenshot. Beta has a visible label and noindex metadata. Beta canonical links use beta.lautner.co.

Each scoped worker atomically installs a small versioned snapshot. The build timestamp rotates its cache name when GitHub Pages rebuilds the artifact. Core page navigations, version-matched styles and essential images come from that snapshot. Unknown online URLs go to the network and unsaved offline URLs show the recovery page. The worker only reads its own cache. The root build skips /beta entirely. Cache cleanup accepts only the current scope’s numbered shell and runtime names. External requests pass through to the browser. A new worker activates immediately after a successful install. Existing clients reload automatically except when a video player is open. Those clients use the new files on the next navigation. If an installation fails before the snapshot is complete, the active worker keeps serving its previous version.

Beta, Links and production run on separate origins. Each keeps its own service worker, caches and preferences.

## Live presentation contract

Home and Activity include _includes/live.html. With no verified input they emit no stream UI or additional script request. A future trusted adapter can provide the same snapshot to the pure confirmedStreams function and the presentLive renderer in assets/js/live.mjs. Use state confirmed, offline, or unavailable, an ISO checked_at timestamp, and a streams array. A YouTube item carries platform youtube and a verified video_id. A Twitch item carries platform twitch and the channel lautnergames. The adapter must validate creator ownership and actual live status before handing data to the component. Never accept a public query parameter as a signal.

The renderer handles either or both platforms. It constructs destination URLs, deduplicates by platform, and removes links when the five-minute confirmation expires. Future, malformed, stale, and unavailable data keep the section hidden. The five-minute freshness window is an initial presentation decision. Revisit it with the future backend’s verified refresh interval. Tests generate example signals outside the public build.

## Future integration

Keep manual featured selections, descriptions, resources, and editorial ordering in Git. Start a separately approved beta-only Worker with a cached, read-only activity endpoint. Deduplicate provider records by video ID, platform, and event lifecycle. Use stable event IDs to merge overlaps with curated items. Store the observation time and actual publication time separately. An unavailable endpoint should leave static content intact and expire any live signal. Test replay, expiration, simultaneous streams, and ending a stream before enabling the component. Notifications require separate opt-in, secrets, environments, and a later review. [Backend proposal](architecture.md)
