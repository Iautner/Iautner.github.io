const scopeURL = new URL(self.registration.scope);
const scopeName = scopeURL.pathname
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9]+/gi, '-') || 'root';
const cachePrefix = `lautner-${scopeName}-`;
const shellCacheName = `${cachePrefix}shell-v3`;
const runtimeCacheName = `${cachePrefix}runtime-v3`;
const ownedCacheNames = new Set([shellCacheName, runtimeCacheName]);
const appRoot = new URL('./', scopeURL);

const shellAssets = [
    './',
    './index.html',
    './privacy/',
    './manifest.json',
    './assets/css/primer.css',
    './assets/css/custom.css',
    './assets/img/bootstrap-icons.svg',
    './assets/img/avatar.jpg',
    './assets/img/thumbnail-og.png',
    './android-chrome-192x192.png',
    './android-chrome-512x512.png',
    './icon512_maskable.png',
    './favicon.ico'
].map((path) => new URL(path, scopeURL).href);

function isInScope(url) {
    return url.origin === scopeURL.origin && url.pathname.startsWith(scopeURL.pathname);
}

async function getCached(request) {
    const shellCache = await caches.open(shellCacheName);
    const shellResponse = await shellCache.match(request);
    if (shellResponse) return shellResponse;

    const runtimeCache = await caches.open(runtimeCacheName);
    return runtimeCache.match(request);
}

async function cacheResponse(request, response) {
    if (response.ok && response.type === 'basic') {
        const runtimeCache = await caches.open(runtimeCacheName);
        await runtimeCache.put(request, response.clone());
    }
    return response;
}

async function handleNavigation(request) {
    try {
        return await cacheResponse(request, await fetch(request));
    } catch {
        return (await getCached(request)) || (await getCached(appRoot.href)) || Response.error();
    }
}

async function handleStaticRequest(request) {
    const cached = await getCached(request);
    if (cached) return cached;

    const response = await fetch(request);
    const path = new URL(request.url).pathname;
    if (/\.(?:css|js|svg|png|jpe?g|webp|ico|woff2?)$/i.test(path)) {
        return cacheResponse(request, response);
    }
    return response;
}

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(shellCacheName).then((cache) => cache.addAll(shellAssets))
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames
            .filter((name) => name.startsWith(cachePrefix) && !ownedCacheNames.has(name))
            .map((name) => caches.delete(name)));
        await self.clients.claim();
    })());
});

self.addEventListener('message', (event) => {
    if (event.data?.type === 'SKIP_WAITING') {
        event.waitUntil(self.skipWaiting());
    }
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    const url = new URL(request.url);

    if (request.method !== 'GET' || !isInScope(url)) return;

    if (request.mode === 'navigate') {
        event.respondWith(handleNavigation(request));
        return;
    }

    event.respondWith(handleStaticRequest(request));
});
