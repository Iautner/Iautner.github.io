# LautnerGames Discord Activity prototype

The first version is a compact creator hub for the Discord iframe. It reuses the website catalog and puts the latest video, curated clips, modpacks, projects, and socials in one scrollable screen. Each visitor opens sections independently. The page needs no JavaScript, embedded media, sign-in, or bot credentials. It makes no Discord API calls and shares no playback or navigation state between participants.

## Developer Portal setup

After merging the Discord Activity PR into dev and verifying the beta deploy, open the existing application in the Discord Developer Portal. Under Activities, enable Activities if necessary. In URL Mappings, use the following entry.

| Prefix | Target |
| --- | --- |
| `/` | `lautner.co/beta/discord/` |

The target is a directory and has no protocol. The Activity launches at the proxy root, so use the root mapping for its entry point. If that application already launches another Activity, changing this entry replaces its launch destination. Record the previous mapping so it can be restored. [Discord URL mapping guide](https://docs.discord.com/developers/activities/development-guides/local-development#url-mapping)

Turn on Developer Mode in the Discord client. Test launch through the Activity launcher in a voice channel where your account can access the development Activity. Check the compact layout, disclosure controls, and whether outbound links open in that client. The first version uses ordinary links. If Discord blocks them in your client, the next integration is Discord’s Embedded App SDK and openExternalLink. Its initialization needs the application’s public Application ID. Bot tokens and OAuth secrets belong outside the website. [Discord Activity guide](https://docs.discord.com/developers/activities/building-an-activity) · [Embedded App SDK](https://docs.discord.com/developers/developer-tools/embedded-app-sdk)

## Verification boundary

The beta URL is https://lautner.co/beta/discord/. The HTML is self-contained so it works at a proxy root without additional mappings for styles, scripts, or assets. A browser iframe test can verify this layout and its built-in controls. Launching inside the existing Discord application requires access to its Developer Portal and a Discord client.
