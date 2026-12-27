# LautnerGames channel and links plan

## Website

Home leads with the latest video, the YouTube channel, and the Discord invite. The featured video and series give visitors a way into longer content. The top navigation and installed app use Home, Videos, and Links. Series, Activity, and Resources remain available in the footer and at their existing URLs.

The current production links page is preserved in the source tree at commit c687180. The original source ZIP excludes the generated beta tree and GitHub Actions. The refreshed directory keeps all eight social destinations and the latest-video redirect. Update the shared destinations in _data/links.yml and _data/destinations.yml.

## Links domain

Review the in-app directory at `/beta/links/`. The standalone previews at `/beta/links-card/` and `/beta/links-card/privacy/` follow the device appearance without scripts, app preferences, a manifest, or a separate service worker. Both previews request `noindex`. Their canonical URLs point to `https://links.lautner.co/` and `https://links.lautner.co/privacy/`.

Build from the repository root with the default empty base URL and export into a new directory. Use a fresh destination each time.

```sh
bundle exec jekyll build --destination /tmp/lautner-website
python3 _checks/export-links.py /tmp/lautner-website /tmp/lautner-links
```

The exporter rejects beta output and existing destinations. It removes the indexing restriction from the two exported HTML files and copies only the avatar, favicon, social icons, and icon license alongside them. The eight original icons in `links-card/socials.svg` come from `29c069f:assets/img/bootstrap-icons.svg`. Their paths match [Bootstrap Icons v1.13.0](https://github.com/twbs/icons/tree/v1.13.0). Keep the [MIT license](https://github.com/twbs/icons/blob/v1.13.0/LICENSE) in `Bootstrap-Icons-LICENSE.txt` with any copy.

Upload only the exported directory to a separate Cloudflare Pages project. Check the project’s `pages.dev` URL, including the privacy link and avatar. Associate `links.lautner.co` under the project's custom domains before adding any required DNS record. Leave the GitHub Pages custom domain for `lautner.co` in place. Verify both canonical URLs over HTTPS and confirm that the latest-video link still opens `https://vid.lautner.co/`. Repeat the export and upload after relevant content changes. Publishing beta alone leaves this directory unchanged.

Use [Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) for this separate project. The dashboard accepts a ZIP with `index.html` at the archive root. Wrangler takes an unpacked directory. Direct Upload projects cannot switch to Git integration in place. See the [custom domain sequence](https://developers.cloudflare.com/pages/configuration/custom-domains/) before setup. If a DNS record already points elsewhere, stop and review ownership before making any changes. Never change the apex or the video redirect as part of this release.

For an automated upload, save a short-lived Cloudflare API token as the cloud environment secret `CLOUDFLARE_API_TOKEN` limited to `api.cloudflare.com`. Store `CLOUDFLARE_ACCOUNT_ID` as an environment variable. Scope Pages Edit to the relevant account. Scope Zone Read and DNS Edit to `lautner.co` only when attaching the subdomain. A zone-level DNS token has more authority than a single hostname requires. Prefer the dashboard for the domain step if that access is undesirable. Remove the token after verification. Keep all credentials out of chat, site builds, and Git.

When the main site is ready and /links/ is live at the root, point links.lautner.co to https://lautner.co/links/ with a permanent redirect. Check the destination and preserve query strings. A redirect from the subdomain lets old profile links keep working.

## Discord and lautner.live

Discord is the planned home for world hosting, community coordination, and the Discord Activity. Keep the existing invite easy to find while the server and Activity evolve. Revisit onboarding, world access, and community channels in a dedicated Discord pass.

Reserve lautner.live for a future stream landing page or redirect. Decide where it should send people when a stream is confirmed and when no stream is active. Keep long-form video discovery centered on YouTube and Lautner.co.
