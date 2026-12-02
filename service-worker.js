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
  'assets/img/bootstrap-icons.svg', 'assets/img/thumbnail-og.png',
  {% for video in site.data.videos %}{% if video.save_offline and video.image %}{{ video.image | remove_first: '/' | jsonify }},{% endif %}{% endfor %}
  'android-chrome-192x192.png', 'android-chrome-512x512.png', 'icon512_maskable.png',
  'apple-touch-icon.png', 'favicon.ico'
]
const shell = new Set([...pages, ...assets].map(address))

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
  if (shell.has(key)) {
    const saved = await cache.match(key)
    if (saved) return saved
  }
  try { return await fetch(request) } catch {
    if (navigate) return (await cache.match(address('offline/'))) || Response.error()
    return Response.error()
  }
}

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (!withinScope(url)) return
  const navigate = request.mode === 'navigate'
  if (navigate) {
    url.search = ''
    url.pathname = url.pathname.replace(/\/index\.html$/, '/')
  }
  if (navigate || shell.has(url.href)) event.respondWith(respond(request, url.href, navigate))
})
