# Lautner.co foundation audit

This is the original foundation audit. The creator hub implementation and its measured results are recorded in the [redesign review](redesign-review.md).

Audit scope: the Jekyll source on `main` and `dev`, the generated `main/beta` deployment, the beta publishing workflow, PWA assets, links, responsive layout, accessibility, and local production/beta builds. This document records the state inspected for the foundation branch; it is not a live production monitoring report.

## Repository and deployment

- The site is a small Jekyll project using GitHub Pages and GitHub Actions. There is no client-side framework, analytics package, account system, notification backend, or tracked runtime JavaScript dependency.
- `main` contained 45 commits not present on `dev`; 23 were automated beta output commits. The common ancestor was the `dev` tip. Eighteen source paths differed. The source changes were synchronized into this branch as a standalone commit; generated `main/beta` files were excluded.
- The beta workflow now explicitly checks out `dev`, builds with `/beta` as Jekyll's base URL, serializes deploys, uses `ruby/setup-ruby`'s Bundler cache, removes any generated CNAME, and replaces only `main/beta`. The repository's `CNAME` stays on `main` and is not copied into beta output.
- Production domain configuration is preserved: `url` is `https://lautner.co` and production `baseurl` is empty. Beta links are generated with Jekyll's `relative_url` filter.

## Findings addressed

1. **Beta paths and PWA identity were shared with production.** Root-relative links and a root-scoped worker made beta pages load production assets and register at `/`. The manifest also used root identity/start paths. All local asset and page links now respect the Jekyll base URL. Beta receives its own `id`, `start_url`, `scope`, worker scope, cache prefix, and `noindex, follow` metadata.
2. **Service worker cache cleanup could affect unrelated caches.** The worker now reads only its own shell/runtime caches and deletes only older caches with that deployment's prefix. Root and beta cache prefixes are derived from the registration scope. A beta worker does not read or delete production cache entries. The old unscoped `lautner-app-v2.0` and `pwa-cache` caches are intentionally left untouched; the new worker no longer consumes them.
3. **Service worker updates could replace the page without an update choice.** New workers wait until the user chooses the accessible “Reload” action in an update banner. The page then activates the waiting worker and reloads on controller change. Navigations use network-first fallback; in-scope static assets use cache-first behavior.
4. **Manifest fields and paths were invalid or overly broad.** The manifest now uses string colors, relative scope/start paths, valid icon references, and a beta-relative app identity. Unsupported handlers and launch fields without site functionality were removed.
5. **Keyboard access lacked an early skip target and visible update controls.** A skip link, main landmark focus target, visible keyboard focus, and accessible update banner were added. Reduced-motion preferences now disable custom transitions.
6. **The privacy footer linked to a missing page.** A short privacy page describes the site's current static behavior and external hosting/provider requests; it makes no claims about a future notification service.
7. **Unused frontend files added weight and dead code.** The Bootstrap icon stylesheet (including a missing font reference) and unused lazy-load script were removed. The SVG sprite was reduced to the eight social symbols used by the current link data. Three unreferenced alternate PNG app icons were removed after checking the full repository for usages. Avatar loading already uses the browser's native `loading="lazy"` attribute.

## Reviewed and retained

- Current LautnerGames branding, links, Minecraft avatar, Jekyll, GitHub Pages, and the existing beta publishing model were retained.
- Existing `vid.lautner.co` behavior is external to this repository and was not changed. A possible `live.lautner.co` route is a future proposal.
- The existing compact link-page visual direction was retained; no full redesign was implemented.
- The public beta build is derived from the site root. A root source build excludes `beta/` and `docs/`, so the generated beta tree cannot recursively become Jekyll input.

## Remaining review items

- Beta and production differ in the canonical URL by intent: both identify the canonical production page, while beta is `noindex, follow`. Confirm whether beta should instead omit canonical metadata entirely.
- Existing legacy unscoped caches are not deleted automatically to avoid clearing production data while beta is tested. They can be retired in a later coordinated migration once browser support and rollout are understood.
- No push subscriptions, notification permissions, user preference storage, API keys, or credentials exist in this frontend. Notification delivery requires a separate reviewed backend.
- The tracked `assets/css/primer.css` is about 744 KiB before transfer compression. It remains because the current page uses its utility classes and replacing it safely needs a separate style migration with visual/performance comparison.
- The legacy production worker used unscoped cache names and removed cache entries broadly when it activated. The new production worker only prunes its own `lautner-root-` namespace, and the beta worker only prunes `lautner-beta-`. Existing legacy caches are not deleted by these workers. Validate upgrade behavior on devices with the old installed PWA before production rollout.
- Live production was not fetched from this environment because outbound access to `lautner.co` is denied by the current cloud network policy. Screenshots and browser checks therefore use local Jekyll output, not a claim about the currently deployed page.
- The environment's saved network policy draft includes official documentation domains, but it requires review/publishing before current runtime egress changes. Official platform quotas and prices must be checked against current provider docs before provisioning.

## Verification planned/performed

See the final task report for exact build commands and results. Checks cover root and `/beta` build output, generated URL and manifest isolation, responsive browser rendering, keyboard skip navigation, internal resource loading, and separate service-worker cache names/scopes. No Lighthouse or real-device installation test is claimed.
