// Retire only the former path-based beta on GitHub Pages.
if (self.registration.scope === 'https://lautner.co/beta/') {
  self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
  self.addEventListener('activate', event => event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith('lautner-beta-shell-'))
      .map(name => caches.delete(name)))
    await self.registration.unregister()
  })()))
}
