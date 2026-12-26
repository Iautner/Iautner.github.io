---
layout: default
title: Privacy
description: How Lautner.co handles appearance settings, offline files, and links to other sites.
permalink: /privacy/
---

<div class="page-intro"><h1>Privacy</h1><p>What stays on your device and what happens when you follow a link.</p></div>

<div class="prose" markdown="1">

## On your device

Your browser stores your appearance and navigation preferences locally. The installed app can save pages and small site files for offline use. Production, beta and Links store data on separate origins. The last selected tab is stored temporarily for navigation. Opening Links loads the directory from links.lautner.co. You can clear this information in your browser’s website data settings.

## When you visit

{% if site.companion_release %}The hosting and network providers may process standard request information such as your IP address.{% else %}GitHub Pages hosts the site and Cloudflare handles network requests.{% endif %}{% unless site.companion_release %} They may process standard request information such as your IP address.{% endunless %} The site does not add analytics, tracking cookies, accounts, or push subscriptions. External services have their own privacy practices.

{% if site.companion_release or site.baseurl == '/beta' %}
Some thumbnails load from YouTube’s image service, which receives your IP address. Pressing Play loads YouTube’s privacy-enhanced player and its playback controls from YouTube. If your browser blocks playback with sound, the player may start muted. YouTube receives your IP address and the site origin. Playback requires an internet connection.
{% endif %}

{% unless site.companion_beta %}
The installed app retains its existing system shortcuts. If you share text or a URL to the app, your browser can include it in the request URL visible to the host. The site does not read files opened through the app.
{% endunless %}

## When you leave

External links open in a new tab or the destination app when supported. The destination’s privacy practices apply.

## Contact

Email [{{ site.data.destinations.email }}](mailto:{{ site.data.destinations.email }}) with privacy questions.

</div>
