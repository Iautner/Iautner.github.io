# Visual directions for Lautner.co

The approved implementation combines the personal homepage, content hub, and installed app directions. [Implemented design decisions](creator-hub.md)

No direction is implemented in the foundation branch. Each option preserves LautnerGames identity through the Minecraft avatar, familiar creator links, and confident typography without generic pixel art or decorative gaming motifs.

## 1. Minimal creator homepage

A compact profile-led page: a clear name and short creator description, current avatar, one strong latest-video link, then a tidy list of social destinations. Use a warm neutral canvas, one restrained brand accent, generous whitespace, and a strong type scale. Motion is limited to subtle hover/focus feedback.

- **Advantages:** Fastest and lightest; keeps the site's recognizable simplicity; excellent for direct visitors and mobile; lowest maintenance.
- **Drawbacks:** Less room for series discovery and multiple live states; can still feel like a links page if content hierarchy is too flat.
- **Complexity:** Low. Jekyll templates and CSS only; activity can be progressively added as a small module.

## 2. Video and livestream creator hub

A content-first home with the latest upload as the main feature, compact recent uploads or playlists below, and a live area that appears only when a stream is confirmed. Use editorial image crops, deliberate typographic hierarchy, and clear “watch” actions. Keep social links in a stable secondary navigation/footer.

- **Advantages:** Makes creator activity and new videos immediately useful; provides room for series and simultaneous streams; scales with future content.
- **Drawbacks:** Needs reliable cached activity data and careful image/performance budgets; stale status needs graceful handling; more visual information competes for attention.
- **Complexity:** Medium. Jekyll can render a cached activity JSON response; a small Worker is needed for freshness and live state.

## 3. Native-app-inspired PWA

A mobile-first shell with a recognizable settings control, carefully sized touch targets, bottom navigation only if the information architecture needs it, and native-like settings surfaces. System/light/dark appearance can follow platform preferences. Keep the first screen focused on creator identity and activity; avoid making the app shell itself the content.

- **Advantages:** Strongest installed experience; makes install guidance, notification preferences, and update state discoverable; aligns with the future settings request.
- **Drawbacks:** Most work to make it feel natural across iOS, Android, and desktop; platform-specific install and notification differences remain; can add interface chrome without helping casual web visitors.
- **Complexity:** High. Requires careful responsive interaction design, settings state, install/help flows, and real-device validation.

## Suggested evaluation

Prototype option 1 and option 2 as static beta mocks before choosing. Option 1 is a safe baseline; option 2 should win only if live/video activity is a primary visitor need. Borrow the accessible settings and install patterns from option 3 later without committing to a full app-shell layout prematurely.
