# Lautner.co roadmap

## Ready for review

Foundation PRs 3, 4, and 5 are merged into dev. The design skill library and the responsive creator hub are separate review branches. The hub includes the eight core sections, a StoneBlock 3 detail page, scoped appearance preferences, and offline navigation. [Review evidence](redesign-review.md) · [Content guide](creator-hub.md)

## 1. Review and exercise the beta

Review the design skills first and the creator hub second. After merge, the existing dev push workflow builds the beta and writes generated files to main/beta. Verify the run for the merged SHA, the Pages deployment for its generated commit, and the live beta’s page title, manifest scope, styles, and service worker. If no run appears, check the Actions history before using Run workflow on dev. Preserve CNAME and the existing latest-video redirect.

On a physical iPhone and Android device, install beta alongside the existing production app, switch appearances, go offline, and accept an update from the beta app. Check desktop installation in the browsers used by the creator. Document device, browser, and app version. Release to production requires a separate decision.

## 2. Expand the verified catalog

Obtain a first-party FTB Evolution episode or playlist, series status, creator-approved cover art, and any standalone challenge picks. Confirm upload dates before adding items to Recent uploads. Add editorial selections through the documented data files. Current navigation works without this material.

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
