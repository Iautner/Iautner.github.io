# Creator activity and notification architecture proposal

This is a proposal only. No Cloudflare resources, API credentials, VAPID keys, subscriptions, or paid services have been created.

## Suggested shape

```text
YouTube WebSub ─┐
                ├─> Cloudflare Worker endpoints ─> D1 event ledger/preferences
Twitch EventSub ┘                │                          │
                                 ├─> cached public activity │
Browser homepage <───────────────┘                          └─> Web Push delivery
```

Keep the public site static. A small Worker can expose read-only cached activity and handle provider callbacks. D1 can store provider subscription state, deduplicated event identifiers, and opaque browser push subscriptions with device preferences. Scheduled triggers can refresh/renew provider subscriptions and prune old events/subscriptions. The Worker should acknowledge verified callbacks promptly and enqueue or batch slower fan-out work where the chosen Cloudflare product supports it.

Use separate development and production Worker environments, D1 databases, webhook secrets, VAPID key pairs, and hostnames. Beta must never share the production push subscription table or private keys. The browser can point to a beta API hostname configured at build time; no secret belongs in Jekyll output. Keep beta notifications disabled by default and test only with explicitly created beta subscriptions.

## Creator activity

- **YouTube latest upload:** Prefer YouTube's channel uploads feed notifications through WebSub for prompt updates, backed by a scheduled reconciliation read through YouTube Data API. Cache normalized video ID, title, thumbnail, URL, publication time, and event state. The static homepage reads only this cached response. Preserve `vid.lautner.co` separately; do not make the redirect depend on the Worker.
- **YouTube livestreams:** Treat provider metadata as a state machine: scheduled, live, ended, archived. Show a live module only after an authoritative live signal or a confirmed API read; expire stale state and fall back to the ordinary home page on uncertainty. Do not infer a live notification from an archive or metadata edit.
- **Twitch:** Subscribe to the relevant EventSub stream online/offline event types, validate signatures/timestamps and replay windows, then reconcile uncertain state with Twitch API. Store an independent live state for each platform so simultaneous streams appear together.
- **Failure handling:** Keep a last-known status with a freshness timestamp. If data is stale, display normal links and optionally a subtle “status unavailable” fallback; never leave a permanent live banner because a callback was missed. Scheduled reconciliation repairs missed/duplicate callbacks.
- **Optional live redirect:** `live.lautner.co` could resolve to the active stream, with a documented deterministic choice when both platforms are live. Keep the existing `vid.lautner.co` route and behavior unchanged.

## Web Push and preferences

- Ask only after an explicit user action, never on page load. Explain that installation may be required on Apple mobile devices and provide a permission-state explanation before the browser prompt.
- Store one subscription record per browser/device, associated with independent booleans for new YouTube videos, YouTube live, and Twitch live, plus a master enabled flag. Avoid accounts and unnecessary identity fields. Use random subscription IDs; never log endpoint tokens or payloads.
- Enforce every preference on the server immediately before delivery. The client controls are a convenience, not an authorization boundary. Unsubscribe deletes the device's endpoint record and treats invalid/expired push endpoints as removals.
- Use VAPID with a public key in the site and a private key only as a Worker secret. Require HTTPS. Provide an explicit test notification endpoint that can target only the caller's subscription, has rate limits, and sends no third-party creator event.
- Deduplicate in D1 by provider event ID and a semantic event key. A YouTube upload key should be based on video ID plus event type; edits to title/thumbnail must update cached display data without re-notifying. Track lifecycle state so scheduled announcements, premieres, live starts, and archives cannot create duplicate or misleading notifications.
- Include the actual video/stream URL in notification data; click handling focuses an existing client or opens that URL. Badge support is optional enhancement and must degrade silently where unsupported. The master switch must disable all categories and allow server-side deletion.

## Security and privacy controls

- Verify Twitch EventSub signatures using raw request bytes and reject stale timestamps/replays. Validate YouTube WebSub hub challenges and expected channel/topic values; rotate callback tokens. Apply request size, rate, and origin controls; CORS is not authentication for webhook endpoints.
- Keep provider credentials in Cloudflare encrypted secrets, not D1 plaintext or site files. Restrict API scopes to read/event subscription needs. Do not expose admin endpoints publicly.
- Store only push endpoint, encryption keys, timestamps, random ID, and preferences. Explain that endpoint data is personal data in the privacy notice; define deletion, expiry, retention, and provider log policies before launch.
- Separate staging and production data and keys at the account/resource level where practical. Add an explicit environment guard so a beta callback cannot target production subscriptions.

## Resource and cost planning

Expected workload for a small creator site is modest: one cached activity read per page load (with edge caching), a few scheduled refresh/renewal tasks per hour or day, sporadic provider callbacks, and push sends only when a creator event occurs. D1 data should remain small if expired events are pruned. This suggests a free-tier-first evaluation, but it is not a guarantee of zero cost. Confirm current Workers request/CPU limits, D1 storage/read/write limits, Cron behavior, outbound Web Push costs/limits, and YouTube quota allocation before enabling production. Set usage alerts and hard application-level caps before launch.

Official references to verify during implementation:

- Cloudflare Workers: https://developers.cloudflare.com/workers/
- Cloudflare D1: https://developers.cloudflare.com/d1/
- Cloudflare Cron Triggers: https://developers.cloudflare.com/workers/configuration/cron-triggers/
- Workers pricing: https://developers.cloudflare.com/workers/platform/pricing/
- D1 pricing and limits: https://developers.cloudflare.com/d1/platform/pricing/
- YouTube API quota: https://developers.google.com/youtube/v3/determine_quota_cost
- YouTube push notifications: https://developers.google.com/youtube/v3/guides/push_notifications
- Twitch EventSub: https://dev.twitch.tv/docs/eventsub/
- Web Push Protocol: https://www.rfc-editor.org/rfc/rfc8030
- Web Push API: https://www.w3.org/TR/push-api/
- Web Notifications: https://www.w3.org/TR/notifications/
- Web App Manifest: https://www.w3.org/TR/appmanifest/
- Apple's web push guidance: https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers
- Apple Add to Home Screen guidance: https://support.apple.com/guide/iphone/add-a-website-icon-to-the-home-screen-iph42ab2f3a7/ios

The current environment could not retrieve external documentation because those hosts are blocked by the active egress policy. These links are the official sources to verify; this proposal intentionally avoids quoting mutable numeric quotas or asserting device-version compatibility without that check.

## Credentials and manual setup needed later

1. Cloudflare account with Workers and D1 access, and separate beta/production environments.
2. YouTube Data API project and API key (or OAuth only if a future endpoint needs private channel data); confirm channel ID and quota allocation. Configure WebSub callback ownership.
3. Twitch application client ID/secret and the creator's broadcaster ID; configure EventSub callback and subscription permissions.
4. Generate a VAPID key pair. Store the private key and contact subject as Worker secrets; expose only the public key to the site.
5. Choose beta API hostname, production API hostname, retention limits, rate caps, and privacy language.
6. Configure webhook URLs, secrets, scheduled triggers, D1 schema/migrations, monitoring alerts, and domain DNS only after the design and current limits are reviewed.

There is no requirement for a user account. Users opt in separately on each device and can remove that device's subscription from settings.
