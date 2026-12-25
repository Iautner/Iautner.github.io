# Lautner.co roadmap

## 1. Test Split on beta

Cloudflare Pages builds `dev` for beta.lautner.co and `links-release` for links.lautner.co. The old GitHub Pages /beta/ workflow is retired. Production on main is separate.

Split is the beta homepage. The older comparison URLs still work. [Update the featured video, Videos and Series](manage-content.md) through GitHub. Check playback, Share, larger text and keyboard focus. Check the compact links on a watch browser and test the foldable layout on real hardware. Activity and Resources stay accessible by URL. Social navigation opens the standalone directory, and old /links/ bookmarks remain valid.

On a physical iPhone and Android device, install beta alongside the existing production app, switch appearances, go offline, and accept an update from the beta app. Check desktop installation in the browsers used by the creator. Document device, browser, and app version. Release to production requires a separate decision.

## 2. Expand the verified catalog

Obtain a first-party FTB Evolution episode or playlist, series status, creator-approved cover art, and any standalone challenge picks. Confirm upload dates before adding items to Recent uploads. Add editorial selections through the documented data files. Current navigation works without this material.

### Private visual editor for later

Keep [GitHub editing](manage-content.md) as the publishing path now. A future owner-only editor should read the current `dev` files and preview changes before opening a pull request. The first version should let James paste a YouTube URL, choose one featured video, reorder videos with keyboard-accessible controls, and manage series, playlists and episode order. Preserve unknown fields and flag duplicate IDs, missing series keys and conflicting edits.

Keep the editor outside the public PWA and its offline cache. Require GitHub sign-in and verify the owner's immutable account ID on the server for every read and write. Use short-lived sessions, CSRF protection and a repository-scoped GitHub App with credentials held server-side. Restrict writes to video data and series files on new review branches. Show the diff, require confirmation and target only `dev`. Leave merging to the owner. Review the authentication and hosting plan before provisioning anything.

## 3. Prototype read-only creator activity in beta

Review current provider quotas and Cloudflare free-tier limits before provisioning. Agree on creator channel IDs, cache lifetime, refresh cadence, and a monthly usage ceiling. Start with a cached read-only feed and a dated health signal. Keep secrets server-side. Preserve the static site when the feed is stale. Test simultaneous streams, end transitions, and unavailability. [Architecture and setup requirements](architecture.md)

## 4. Add provider events

After approval, verify YouTube WebSub and Twitch EventSub callbacks, renew subscriptions, and reconcile against provider APIs within quota. Deduplicate by platform content ID and event lifecycle. Treat edits, playlists, premieres, scheduled videos, and archived streams explicitly. Keep beta credentials, D1 storage, and callback endpoints independent from production.

## 5. Add device notifications

Configure distinct VAPID keys and subscription stores only after separate approval. Add explicit opt-in, per-category settings, a master switch, test delivery, unsubscribe, and optional badging. Enforce preferences on the server. Verify delivery in the supported installed iOS and iPadOS, Android, and desktop configurations. Keep beta deliveries inside the beta audience.

## 6. Consider a production release

Review content rights, real-device behavior, operating costs, and privacy text. Include a scoped replacement for the legacy production worker in the approved release. Consider a live redirect only when a verified status source exists and the creator approves the DNS or redirect change.

## Channel and domain plans

See the [YouTube, Discord, and links domain plan](links-and-channel.md) for the focused beta direction and the follow-up for lautner.live.
