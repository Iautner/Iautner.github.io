(() => {
  const root = document.documentElement
  const share = document.querySelector('#share-links')
  if (share) {
    const status = document.querySelector('#share-status')
    const url = document.querySelector('link[rel="canonical"]').href
    share.hidden = false
    share.addEventListener('click', async () => {
      status.textContent = ''
      if (navigator.share) {
        try {
          await navigator.share({ title: document.title, url })
          return
        } catch (error) {
          if (error.name === 'AbortError') return
        }
      }
      try {
        await navigator.clipboard.writeText(url)
        status.textContent = 'Link copied!'
      } catch {
        status.textContent = 'Copy this link: ' + url
      }
    })
  }

  function openLegacyLinks() {
    if (!root.hasAttribute('data-links-only') && location.pathname === root.dataset.base && location.hash === '#links') {
      location.replace(new URL('links/', location.href))
    }
  }
  openLegacyLinks()
  window.addEventListener('hashchange', openLegacyLinks)
  const menu = document.querySelector('#menu')
  const closeMenu = () => { if (menu) menu.open = false }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu?.open) {
      closeMenu()
      menu.querySelector('summary').focus()
    }
  })
  const closeOutside = event => {
    if (menu?.open && !menu.contains(event.target)) closeMenu()
  }
  document.addEventListener('click', closeOutside)
  document.addEventListener('focusin', closeOutside)
  window.addEventListener('pageshow', closeMenu)

  const appearance = document.querySelector('.appearance-control')
  if (appearance && root.dataset.appearance) {
    const sync = () => {
      for (const input of appearance.elements) {
        if (input.name === 'appearance') input.checked = input.value === root.dataset.appearance
      }
    }
    sync()
    appearance.hidden = false
    window.addEventListener('appearancechange', sync)
    window.addEventListener('pageshow', sync)
  }

  const installed = document.querySelector('.installed-message')
  if (installed) {
    const standalone = window.matchMedia('(display-mode: standalone)')
    const update = () => { installed.hidden = !(standalone.matches || navigator.standalone) }
    update()
    standalone.addEventListener('change', update)
  }
  const updateConnection = () => {
    document.querySelector('#network-status').textContent = navigator.onLine ? '' : "You’re offline."
  }
  updateConnection()
  window.addEventListener('online', updateConnection)
  window.addEventListener('offline', updateConnection)

  if (!('serviceWorker' in navigator)) return
  const scope = new URL(root.dataset.base, location.origin)
  const script = new URL('service-worker.js', scope)
  const workers = navigator.serviceWorker
  let controller = workers.controller
  workers.addEventListener('controllerchange', () => {
    const previous = controller
    controller = workers.controller
    if (!previous || controller?.scriptURL !== script.href) return
    location.reload()
  })

  async function register() {
    try {
      const registration = await workers.register(script.href, { scope: scope.href, updateViaCache: 'none' })
      let checked = Date.now()
      const check = () => {
        if (document.hidden || !navigator.onLine || Date.now() - checked < 60000) return
        checked = Date.now()
        registration.update().catch(() => {})
      }
      document.addEventListener('visibilitychange', check)
      window.addEventListener('online', check)
      window.setInterval(check, 60 * 60 * 1000)
    } catch {
      // Navigation still works when the device disables service workers.
    }
  }
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
})()
