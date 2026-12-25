(() => {
  const root = document.documentElement
  const layer = document.querySelector('.dock-glass')
  if (layer) {
    const setting = document.querySelector('#bottom-tabs')
    const simple = matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)')
    const dock = layer.parentElement
    const visible = () => dock.offsetWidth >= 260 && !simple.matches && !navigator.connection?.saveData
    let renderer
    let unmount
    const refresh = async () => {
      if (setting) setting.checked = root.classList.contains('browser-tabs')
      if (!visible()) {
        unmount?.()
        unmount = null
        return
      }
      try {
        renderer ||= import('./glass-dock.js')
        const { mount } = await renderer
        if (visible() && !unmount) unmount = mount(layer)
      } catch {
        // The CSS surface and native links work without the canvas renderer.
        renderer = null
      }
    }
    if (setting) {
      document.querySelector('#navigation-setting').hidden = false
      setting.addEventListener('change', () => {
        root.classList.toggle('browser-tabs', setting.checked)
        try {
          localStorage.setItem('lautner:' + root.dataset.base + ':bottom-tabs', String(setting.checked))
        } catch {
          document.querySelector('#tab-feedback').textContent = 'This browser can only apply your choice on this page.'
        }
      })
    }
    new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ['class'] })
    new ResizeObserver(refresh).observe(dock)
    simple.addEventListener('change', refresh)
    refresh()
  }

  for (const button of document.querySelectorAll('.glass-play')) {
    const preview = button.parentElement
    const poster = preview.querySelector('img')
    if (poster) {
      poster.addEventListener('error', () => poster.remove(), { once: true })
      if (poster.complete && !poster.naturalWidth) poster.remove()
    }
    button.hidden = false
    button.addEventListener('click', () => {
      const frame = document.createElement('iframe')
      frame.title = preview.nextElementSibling.textContent.trim()
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      frame.allowFullscreen = true
      frame.referrerPolicy = 'strict-origin-when-cross-origin'
      frame.src = 'https://www.youtube-nocookie.com/embed/' + button.dataset.embed + 'autoplay=1&playsinline=1'
      preview.replaceWith(frame)
      frame.focus({ preventScroll: true })
      frame.scrollIntoView({ block: 'nearest' })
    })
  }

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
    // Let an open YouTube player finish. The next navigation uses the new shell.
    if (!document.querySelector('.c-player iframe')) location.reload()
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
