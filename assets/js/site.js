(() => {
  const root = document.documentElement
  const dock = document.querySelector('.design-dock .tab-active-pill')?.parentElement
  const embed = document.querySelector('#links-embed')
  if (embed && navigator.onLine) {
    const directory = embed.content.querySelector('iframe')
    const origin = new URL(directory.dataset.src).origin
    const fallback = document.querySelector('#links-fallback')
    const loading = document.querySelector('#links-loading')
    fallback.hidden = true
    loading.hidden = false

    // Cross-origin frames can fire load even when blocked. Wait for the directory itself.
    const timeout = setTimeout(() => {
      window.removeEventListener('message', onDirectoryMessage)
      directory.remove()
      loading.hidden = true
      fallback.hidden = false
    }, 3500)
    function onDirectoryMessage(event) {
      if (event.source !== directory.contentWindow || event.origin !== origin) return
      if (event.data?.type === 'lautner-links-focus' && dock?.offsetHeight && document.activeElement === directory) {
        const bottom = event.data.bottom
        if (!Number.isInteger(bottom) || bottom < 1 || bottom > directory.offsetHeight) return
        const overlap = directory.getBoundingClientRect().top + bottom + 8 - dock.getBoundingClientRect().top
        if (overlap > 0) window.scrollBy(0, Math.ceil(overlap))
        return
      }
      if (event.data?.type !== 'lautner-links-height') return
      const height = event.data.height
      if (!Number.isInteger(height) || height < 1 || height > 12000) return
      clearTimeout(timeout)
      directory.style.height = height + 'px'
      directory.classList.add('ready')
      loading.hidden = true
    }
    window.addEventListener('message', onDirectoryMessage)
    directory.src = directory.dataset.src + '#' + root.dataset.theme
    embed.replaceWith(directory)
    new MutationObserver(() => {
      directory.contentWindow?.postMessage({ type: 'lautner-links-theme', theme: root.dataset.theme }, origin)
    }).observe(root, { attributes: true, attributeFilter: ['data-theme'] })
  }

  if (dock) {
    const setting = document.querySelector('#navigation-style')
    const toggle = document.querySelector('#sidebar-toggle')
    const sidebar = document.querySelector('#site-sidebar')
    const drawer = document.querySelector('#nav-drawer')
    const choose = detail => document.dispatchEvent(new CustomEvent('navigationchoice', {detail}))
    const compactMenu = () => root.dataset.layout === 'drawer' ||
      (root.dataset.layout === 'top' && toggle.offsetWidth > 0)

    function updateNavigation() {
      if (setting) setting.value = root.dataset.navigation
      if (!compactMenu() && drawer.open) drawer.close()
      const pinned = root.dataset.layout === 'sidebar'
      toggle.setAttribute('aria-label', compactMenu() ? 'Open menu' : pinned ? 'Use top tabs' : 'Show sidebar')
      toggle.setAttribute('aria-expanded', String(pinned || drawer.open))
    }
    if (setting) {
      document.querySelector('#navigation-setting').hidden = false
      setting.addEventListener('change', () => choose(setting.value))
    }
    toggle.addEventListener('click', () => {
      if (!compactMenu()) {
        choose(root.dataset.layout === 'sidebar' ? 'top' : 'sidebar')
        return
      }
      drawer.append(sidebar)
      drawer.showModal()
      toggle.setAttribute('aria-expanded', 'true')
    })
    drawer.addEventListener('close', () => {
      drawer.before(sidebar)
      updateNavigation()
    })
    drawer.addEventListener('click', event => {
      if (event.target === drawer && event.clientX > drawer.getBoundingClientRect().right) drawer.close()
    })
    window.addEventListener('pagehide', () => { if (drawer.open) drawer.close() })
    // The header can run out of room when text grows without a viewport change.
    if ('ResizeObserver' in window) new ResizeObserver(updateNavigation).observe(toggle)
    new MutationObserver(updateNavigation).observe(root, {attributes: true, attributeFilter: ['data-layout']})
    updateNavigation()

    const active = dock.querySelector('[aria-current]')
    const pill = dock.querySelector('.tab-active-pill')
    const lastTab = 'lautner:' + root.dataset.base + ':last-tab'
    function position(tab) {
      pill.style.transform = 'translateX(' + tab.offsetLeft + 'px)'
      pill.style.width = tab.offsetWidth + 'px'
      pill.style.top = tab.offsetTop + 'px'
      pill.style.height = tab.offsetHeight + 'px'
    }

    // Resolve the destination from the release point, even when touch moves are coalesced.
    const tabs = [...dock.querySelectorAll('a')]
    let grip
    let dragged = false
    let committedTab
    function track(event) {
      const x = event.clientX - grip.left
      const first = tabs[0].offsetLeft
      const step = (dock.clientWidth - 2 * first) / tabs.length
      const raw = x - step / 2
      const left = Math.max(first, Math.min(raw, first + step * (tabs.length - 1)))
      const target = tabs[Math.round((left - first) / step)]
      grip.target?.classList.remove('hover-tab')
      grip.target = target
      target.classList.add('hover-tab')
      dock.classList.remove('slide')
      dock.classList.add('dragging')
      dock.style.setProperty('--stretch', 1 + Math.min(.035, Math.abs(raw - left) / 1000))
      pill.style.transform = 'translateX(' + left + 'px)'
    }
    function release(event) {
      if (!grip || event.pointerId !== grip.id) return
      const up = event.type === 'pointerup'
      if (up && Math.abs(event.clientX - grip.start) >= 6) dragged = true
      if (up && dragged) track(event)
      const { target, top, bottom } = grip
      grip = null
      if (!target) return
      target.classList.remove('hover-tab')
      dock.classList.remove('dragging')
      dock.style.removeProperty('--stretch')
      const commit = up && event.clientY >= top - 32 && event.clientY <= bottom + 32
      position(commit ? target : active)
      if (commit && target !== active) {
        committedTab = target
        location.assign(target.href)
      }
    }
    dock.addEventListener('click', event => {
      // A delayed touch click can otherwise reopen the starting page.
      if (dragged && event.detail) event.preventDefault()
    }, true)
    dock.addEventListener('dragstart', event => event.preventDefault())
    dock.addEventListener('pointerdown', event => {
      if (!event.isPrimary) return
      dragged = false
      const tab = event.target.closest('a')
      if (!active || !tab || event.button || dock.classList.contains('compact') ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const { left, top, bottom } = dock.getBoundingClientRect()
      grip = { id: event.pointerId, start: event.clientX, left, top, bottom }
      tab.setPointerCapture(event.pointerId)
    })
    dock.addEventListener('pointermove', event => {
      if (!grip || grip.id !== event.pointerId) return
      if (!dragged && Math.abs(event.clientX - grip.start) < 6) return
      dragged = true
      track(event)
    })
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      dock.addEventListener(type, release)
    }

    // Jekyll navigates to real documents. Carry only the previous position
    // across a navigation, including browser back and forward restores.
    window.addEventListener('pagehide', () => {
      try {
        if (active && dock.offsetWidth) sessionStorage.setItem(lastTab, (committedTab || active).pathname)
        else sessionStorage.removeItem(lastTab)
      } catch {}
    })
    function slideIn() {
      committedTab = null
      if (!active || !dock.offsetWidth) return
      let previous
      try {
        previous = sessionStorage.getItem(lastTab)
        sessionStorage.removeItem(lastTab)
      } catch {}
      const from = [...dock.querySelectorAll('a')].find(tab => tab.pathname === previous && tab.origin === location.origin)
      if (from && from !== active && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        dock.classList.remove('slide')
        position(from)
        pill.getBoundingClientRect()
        dock.classList.add('slide')
        setTimeout(() => dock.classList.remove('slide'), 420)
      }
      dock.classList.add('pill-ready')
      position(active)
    }
    window.addEventListener('pageshow', slideIn)

    function refresh() {
      if (!dock.offsetWidth) return
      const room = dock.clientWidth
      dock.classList.toggle('compact', root.dataset.layout === 'watch' || room < (getComputedStyle(dock).getPropertyValue('--inline-tabs').trim() ? 28 : 20) * parseFloat(getComputedStyle(root).fontSize))
      if (active) {
        position(active)
        dock.classList.add('pill-ready')
      }
    }

    new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ['data-layout'] })
    let pending
    function scheduleRefresh() {
      if (pending) return
      pending = requestAnimationFrame(() => {
        pending = null
        refresh()
      })
    }
    window.addEventListener('resize', scheduleRefresh)
    if ('ResizeObserver' in window) {
      const sizes = new ResizeObserver(scheduleRefresh)
      sizes.observe(dock)
      sizes.observe(document.querySelector('.design-brand'))
    }
    refresh()
  }

  // Load the official controller only after Play. The iframe works independently
  // if the API is blocked. Never retry after playback starts or the user pauses.
  let youtube
  function watchStart(frame, status) {
    youtube ||= new Promise((resolve, reject) => {
      if (window.YT?.Player) return resolve(window.YT)
      window.onYouTubeIframeAPIReady = () => resolve(window.YT)
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      script.onerror = reject
      document.head.append(script)
    })
    youtube.then(YT => {
      if (!frame.isConnected) return
      let starting = true
      let muted = false
      const canStart = () => starting && !document.hidden && frame.isConnected
        && frame.getBoundingClientRect().top < innerHeight && frame.getBoundingClientRect().bottom > 0
      new YT.Player(frame, {
        host: 'https://www.youtube-nocookie.com',
        events: {
          onReady({ target }) {
            const state = target.getPlayerState()
            if (canStart() && (state === -1 || state === YT.PlayerState.CUED)) target.playVideo()
          },
          onAutoplayBlocked({ target }) {
            if (!canStart()) return
            if (muted) {
              starting = false
              status.textContent = 'Tap Play in the YouTube player to start.'
              return
            }
            muted = true
            target.mute()
            target.playVideo()
          },
          onStateChange({ data }) {
            if (data === YT.PlayerState.PLAYING || data === YT.PlayerState.PAUSED) {
              starting = false
              status.textContent = ''
            }
          },
          onError() {
            starting = false
            status.textContent = 'This video couldn’t play here. Open the title to watch on YouTube.'
          }
        }
      })
    }).catch(() => {
      youtube = null
    })
  }

  for (const button of document.querySelectorAll('.glass-play')) {
    const preview = button.parentElement
    const poster = preview.querySelector('img')
    if (poster) {
      // YouTube can return a small placeholder with a successful response.
      function checkPoster() {
        if (!poster.complete) return
        const high = poster.currentSrc.includes('/maxresdefault.')
        if (poster.naturalWidth >= 100 && (!high || poster.naturalWidth / poster.naturalHeight > 1.7)) return
        if (poster.hasAttribute('srcset')) {
          poster.removeAttribute('srcset')
          if (high) {
            poster.src = poster.dataset.standard
            return
          }
        }
        const cover = poster.dataset.cover
        if (!cover) return poster.remove()
        delete poster.dataset.cover
        poster.src = cover
      }
      poster.addEventListener('error', checkPoster)
      poster.addEventListener('load', checkPoster)
      checkPoster()
    }
    button.hidden = false
    button.addEventListener('click', () => {
      const frame = document.createElement('iframe')
      frame.title = preview.nextElementSibling.textContent.trim()
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      frame.allowFullscreen = true
      frame.referrerPolicy = 'strict-origin-when-cross-origin'
      const url = new URL('https://www.youtube-nocookie.com/embed/' + button.dataset.embed)
      url.searchParams.set('origin', location.origin)
      url.searchParams.set('enablejsapi', '1')
      url.searchParams.set('playsinline', '1')
      url.searchParams.set('autoplay', '1')
      frame.src = url.href
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      status.className = 'playback-status'
      preview.parentElement.append(status)
      preview.replaceWith(frame)
      frame.focus({ preventScroll: true })
      frame.scrollIntoView({ block: 'nearest' })
      watchStart(frame, status)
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
