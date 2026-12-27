---
layout: null
permalink: /service-worker.js
---
const scope = new URL(self.registration.scope)
const scopeName = scope.pathname.replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9]+/gi, '-') || 'root'
const prefix = 'lautner-' + scopeName + '-'
const cacheName = prefix + 'shell-v5-{{ site.time | date: "%s" }}'
const address = path => new URL(path, scope).href
const pages = [
  './', 'videos/', 'series/', 'activity/', 'resources/', 'links/', 'settings/', 'privacy/', 'offline/',
  {% for entry in site.series %}{{ entry.url | remove_first: '/' | jsonify }},{% endfor %}
]
const assets = [
  'manifest.json', 'assets/css/custom.css', 'assets/js/site.js', 'assets/img/interface.svg',
  {% if site.companion_release or site.baseurl == '/beta' %}
  'assets/css/design-base.css', 'assets/css/design-companion.css', 'assets/css/companion-release.css',
  'assets/img/avatar.jpg', 'assets/img/creator-portrait.webp', 'links-card/socials.svg',
  {% else %}
  'assets/img/creator-portrait.webp',
  {% endif %}
  {% for video in site.data.videos %}{% if video.save_offline and video.image %}{{ video.image | remove_first: '/' | jsonify }},{% endif %}{% endfor %}
  'android-chrome-192x192.png', 'android-chrome-512x512.png', 'icon512_maskable.png',
  'apple-touch-icon.png', 'favicon.ico'
]
const shell = new Set([...pages, ...assets].map(address))

// Save only previews that someone opens. Installing the hub costs no extra downloads.
const previews = new Set([
  {% for entry in site.series %}{% if entry.artwork %}{{ entry.artwork | remove_first: '/' | jsonify }},{% endif %}{% endfor %}
  {% for item in site.data.resources %}{% if item.icon %}{{ item.icon | remove_first: '/' | jsonify }},{% endif %}{% endfor %}
  {% for preview in site.home_previews %}{{ preview.url | remove_first: '/' | jsonify }},{% endfor %}
  {% unless site.companion_release %}
  {% for entry in site.pages %}{% if entry.layout == 'design' or entry.url contains '/links-card/' %}{{ entry.url | remove_first: '/' | jsonify }},{% endif %}{% endfor %}
  'assets/img/avatar.jpg', 'assets/img/creator-portrait.webp', 'links-card/socials.svg', 'favicon-32x32.png',
  'assets/css/design-base.css', 'assets/css/design-gallery.css',
  {% for design in site.data.designs %}
  'assets/css/design-{{ design.key }}.css', 'assets/img/design-{{ design.key }}-preview.webp',
  {% endfor %}
  {% endunless %}
].map(address))

self.addEventListener('install', event => {
  // Swap only after every shell file has been saved successfully.
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll([...shell].map(url => new Request(url, { cache: 'reload' })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    const obsolete = names.filter(name => name !== cacheName && name.startsWith(prefix)
      && /^(shell|runtime)-v\d+(-\d+)?$/.test(name.slice(prefix.length)))
    // Only the old production worker used these exact names.
    if (scope.href === 'https://lautner.co/') {
      const legacy = ['lautner-app-v2.0', 'lautner-runtime-v2.0', 'lautner-offline-v2.0', 'pwa-cache']
      obsolete.push(...names.filter(name => legacy.includes(name)))
    }
    await Promise.all(obsolete.map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

function withinScope(url) {
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return false
  return scope.pathname !== '/' || !/^\/beta(?:\/|$)/.test(url.pathname)
}

async function respond(request, key, navigate) {
  const cache = await caches.open(cacheName)
  if (shell.has(key) || previews.has(key)) {
    const saved = await cache.match(key)
    if (saved) return saved
  }
  try {
    const response = await fetch(request)
    if (previews.has(key) && response.status === 200 && response.type === 'basic' && !response.redirected) {
      // A full cache must never keep an online visitor from seeing the page.
      await cache.put(key, response.clone()).catch(() => {})
    }
    return response
  } catch {
    if (navigate) return (await cache.match(address('offline/'))) || Response.error()
    return Response.error()
  }
}

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (!withinScope(url)) return
  // SVG symbols share a single sprite even when the browser passes a fragment.
  url.hash = ''
  const navigate = request.mode === 'navigate'
  if (navigate) {
    url.search = ''
    url.pathname = url.pathname.replace(/\/index\.html$/, '/')
  }
  if (navigate || shell.has(url.href) || previews.has(url.href)) {
    event.respondWith(respond(request, url.href, navigate))
  }
})
