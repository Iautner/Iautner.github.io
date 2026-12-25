---
layout: default
title: Privacy
description: How Lautner.co handles appearance settings, offline files, and links to other sites.
permalink: /privacy/
---

<div class="page-intro"><h1>Privacy</h1><p>What stays on your device and what happens when you follow a link.</p></div>

<div class="prose" markdown="1">

## On your device

{% if site.companion_release %}This page follows your device’s appearance.{% else %}Your browser stores your appearance choice locally.{% endif %} The installed app can save pages and small site files for offline use. {% unless site.companion_release %}Production and beta use separate preference keys and app caches. {% endunless %}You can clear this information in your browser’s website data settings.

## When you visit

{% if site.companion_release %}The hosting and network providers may process standard request information such as your IP address.{% else %}GitHub Pages hosts the site and Cloudflare handles network requests.{% endif %}{% unless site.companion_release %} They may process standard request information such as your IP address.{% endunless %} This site uses no analytics, tracking cookies, accounts, or push subscriptions.

{% if site.baseurl == '/beta' %}
Loading a player connects to YouTube in privacy-enhanced mode. YouTube receives request information including your IP address and the site origin. Playback requires an internet connection.
{% endif %}

## When you leave

{% if site.companion_release %}Share opens your device’s share menu or copies the links page address. External links open in a new tab or the destination app when supported. The destination’s privacy practices apply.{% else %}Video thumbnails load from this site. Opening a video, social profile, or resource takes you to the linked service, where its privacy practices apply.{% endif %}

## Contact

Email [{{ site.data.destinations.email }}](mailto:{{ site.data.destinations.email }}) with privacy questions.

</div>
