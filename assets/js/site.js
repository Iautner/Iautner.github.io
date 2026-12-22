(() => {
  const root = document.documentElement
  function openLegacyLinks() {
    if (location.pathname === root.dataset.base && location.hash === '#links') {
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
  const connection = document.querySelector('#connection')
  const updateConnection = () => {
    connection.hidden = navigator.onLine
    document.querySelector('#network-status').textContent = navigator.onLine ? '' : connection.textContent
  }
  updateConnection()
  window.addEventListener('online', updateConnection)
  window.addEventListener('offline', updateConnection)

  if (!('serviceWorker' in navigator)) return
  const scope = new URL(root.dataset.base, location.origin)
  const script = new URL('service-worker.js', scope)
  const banner = document.querySelector('#app-update')
  const button = document.querySelector('#apply-update')
  function showUpdate(visible) {
    if (visible && !banner.hidden) return
    banner.hidden = !visible
    document.querySelector('#update-status').textContent = visible ? banner.textContent.trim() : ''
  }
  let requested = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    showUpdate(false)
    if (requested && navigator.serviceWorker.controller?.scriptURL === script.href) location.reload()
  })
  async function register() {
    let registration
    try {
      registration = await navigator.serviceWorker.register(script.href, { scope: scope.href, updateViaCache: 'none' })
    } catch {
      return
    }
    if (!registration) return
    function observe(worker) {
      if (!worker) return
      const refresh = () => {
        if (registration.waiting && registration.active) showUpdate(true)
      }
      worker.addEventListener('statechange', refresh)
      refresh()
    }
    observe(registration.waiting || registration.installing)
    registration.addEventListener('updatefound', () => observe(registration.installing))
    button.addEventListener('click', () => {
      if (!registration.waiting) {
        showUpdate(false)
        return
      }
      requested = true
      button.disabled = true
      registration.waiting.postMessage({ type: 'SKIP_WAITING' })
    })
  }
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
})()
