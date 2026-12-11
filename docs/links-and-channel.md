# LautnerGames channel and links plan

## Website

Home leads with the latest video, the YouTube channel, and the Discord invite. The featured video and series give visitors a way into longer content. The top navigation and installed app use Home, Videos, and Links. Series, Activity, and Resources remain available in the footer and at their existing URLs.

The current production links page is preserved in the source tree at commit c687180. The original source ZIP excludes the generated beta tree and GitHub Actions. The refreshed directory keeps all eight social destinations and the latest-video redirect. Update the shared destinations in _data/links.yml and _data/destinations.yml.

## Links domain

Use /beta/links/ to review the directory in the beta site after deployment. The self-contained /beta/links-card/ preview shows how the directory looks as a standalone page. Export links-card/index.html from either Jekyll build and deploy it as index.html to a standalone static site. It needs no asset folders or service worker. Attach links.lautner.co as that site's custom domain and verify HTTPS before using it publicly. The existing GitHub Pages custom-domain setting belongs to lautner.co. A separate Pages project or other static host keeps the two sites independent.

When the main site is ready and /links/ is live at the root, point links.lautner.co to https://lautner.co/links/ with a permanent redirect. Check the destination and preserve query strings. A redirect from the subdomain lets old profile links keep working.

## Discord and lautner.live

Discord is the planned home for world hosting, community coordination, and the Discord Activity. Keep the existing invite easy to find while the server and Activity evolve. Revisit onboarding, world access, and community channels in a dedicated Discord pass.

Reserve lautner.live for a future stream landing page or redirect. Decide where it should send people when a stream is confirmed and when no stream is active. Keep long-form video discovery centered on YouTube and Lautner.co.
