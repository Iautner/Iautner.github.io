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
  './', 'privacy/', 'offline/',
  {% unless site.companion_release %}
  'videos/', 'series/', 'activity/', 'resources/', 'links/', 'settings/',
  {% for entry in site.series %}{{ entry.url | remove_first: '/' | jsonify }},{% endfor %}
  {% endunless %}
]
const assets = [
  'manifest.json', 'assets/css/custom.css', 'assets/js/site.js', 'assets/img/interface.svg',
  {% if site.companion_release or site.baseurl == '/beta' %}
  'assets/css/design-base.css', 'assets/css/design-companion.css', 'assets/css/companion-release.css',
  'assets/img/avatar.jpg', 'links-card/socials.svg', 'favicon-32x32.png',
  {% else %}
  'assets/img/creator-portrait.webp',
  {% endif %}
  {% unless site.companion_release %}{% for video in site.data.videos %}{% if video.save_offline and video.image %}{{ video.image | remove_first: '/' | jsonify }},{% endif %}{% endfor %}{% endunless %}
  'android-chrome-192x192.png', 'android-chrome-512x512.png', 'icon512_maskable.png',
  'apple-touch-icon.png', 'favicon.ico'
]
const shell = new Set([...pages, ...assets].map(address))

// Save only previews that someone opens. Installing the hub costs no extra downloads.
const previews = new Set([
  {% unless site.companion_release %}
  {% for entry in site.pages %}{% if entry.layout == 'design' or entry.url contains '/links-card/' %}{{ entry.url | remove_first: '/' | jsonify }},{% endif %}{% endfor %}
  'assets/img/avatar.jpg', 'links-card/socials.svg', 'favicon-32x32.png',
  'assets/css/design-base.css', 'assets/css/design-gallery.css',
  {% for design in site.data.designs %}
  'assets/css/design-{{ design.key }}.css', 'assets/img/design-{{ design.key }}-preview.webp',
  {% endfor %}
  {% endunless %}
].map(address))

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll([...shell].map(url => new Request(url, { cache: 'reload' })))
  ))
})

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING' && event.source?.url && withinScope(new URL(event.source.url))) {
    event.waitUntil(self.skipWaiting())
  }
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    const obsolete = names.filter(name => name !== cacheName && name.startsWith(prefix)
      && /^(shell|runtime)-v\d+(-\d+)?$/.test(name.slice(prefix.length)))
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
