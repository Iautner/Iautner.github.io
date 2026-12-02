# Foundation and creator hub roadmap

## Completed in this review branch

- Synchronized production source changes from `main` onto the `dev` baseline in a separate first commit; left generated `main/beta` output out of the source branch.
- Corrected beta base paths, indexing, manifest identity, and service-worker scope/cache isolation.
- Added a user-controlled service-worker update banner and keyboard/accessibility improvements.
- Removed unused icon CSS/lazy-load JS and reduced the icon sprite to the symbols in use.
- Added a privacy page and documented the audit and proposed backend.
- Kept Jekyll, the existing links page, brand, and deployment model.

## Prioritized next steps

### 1. Review and deploy foundation to beta

Review the branch against `dev`, merge through the normal review process, then let the existing `dev` workflow publish to `/beta/`. Validate production and beta behavior in real browsers, test installation on iOS/iPadOS and Android, and confirm cache names and scopes on devices with pre-existing installations. Do not copy generated beta output back into dev.

### 2. Choose the visual direction

Pick one of the three options in `visual-directions.md`, or combine a restrained part of each. Build a prototype in beta only, retaining a clear path back to the current link page.

### 3. Prototype creator activity without notifications

First build a read-only activity endpoint and homepage state handling using non-production credentials. Verify YouTube and Twitch lifecycle semantics, stale-state fallback, simultaneous live events, and `vid.lautner.co` continuity. Decide whether `live.lautner.co` is useful and define behavior when both platforms are live.

### 4. Define privacy and operational limits

Confirm current official platform compatibility, provider quotas, Cloudflare limits/pricing, retention, incident handling, and data deletion. Set request quotas, cost alerts, webhook validation, and environment separation before creating production resources.

### 5. Build settings and opt-in push in beta

Design an accessible settings sheet/page first. Then add explicit device-level Web Push opt-in, category toggles, master disable, unsubscribe, test notification, deduplication, and server-side preference checks. Use separate beta storage and VAPID keys. Never send beta events to production subscriptions.

### 6. Production launch review

After beta acceptance, create production Worker/D1 resources and credentials, update privacy language, validate data deletion and subscription migration, verify service-worker rollout on supported devices, and deploy through the reviewed production process. No production notification infrastructure is included in this branch.

## Decisions for the owner

- Should beta pages omit canonical metadata, or keep canonical URLs pointing at production while `noindex` is active?
- When YouTube and Twitch are both live, should the homepage show both equally, prefer one, or let the viewer choose?
- Should `live.lautner.co` select a single stream or show a chooser when simultaneous streams are confirmed?
- Which notification categories should be enabled by default after an explicit opt-in? Recommendation: all off until individually enabled.
- How long should event deduplication records and stale push subscriptions be retained?
- What is the expected peak audience/subscriber count? This determines rate limits, send fan-out approach, and cost review.
- Which visual direction should be prototyped first?

## Known limits of this audit

Live site access, official documentation retrieval, Lighthouse/Core Web Vitals, and physical-device install/push checks were unavailable in this environment. Local build and browser checks are documented separately; proposals do not claim provider compatibility or current numeric service limits until verified.
