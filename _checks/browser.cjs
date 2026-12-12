const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { serve } = require('./site.cjs')
const routes = ['', 'videos/', 'series/', 'series/stoneblock-3/', 'activity/', 'resources/', 'links/', 'settings/', 'privacy/', 'offline/']
const widths = [320, 375, 390, 768, 1024, 1440]

async function pages(browser, origin) {
  const context = await browser.newContext({ serviceWorkers: 'block' })
  const page = await context.newPage()
  const errors = []
  const paths = new Set()
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('request', request => assert.equal(new URL(request.url()).origin, origin, 'unexpected third-party request'))
  for (const base of ['/', '/beta/']) {
    const manifest = await (await context.request.get(origin + base + 'manifest.json')).json()
    assert.deepEqual([manifest.id, manifest.start_url, manifest.scope], [base, base, base])
    assert.equal(manifest.name, base === '/' ? 'Lautner' : 'Lautner.co Beta')
    for (const item of [...manifest.shortcuts, ...manifest.icons, ...manifest.screenshots]) {
      paths.add(new URL(item.url || item.src, origin + base).pathname)
    }
    for (const width of widths) {
      await page.setViewportSize({ width, height: 850 })
      for (const theme of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
        for (const route of routes) {
          const response = await page.goto(origin + base + route, { waitUntil: 'load' })
          assert.equal(response.status(), 200, base + route)
          const result = await page.evaluate(() => ({
            width: document.documentElement.scrollWidth,
            theme: document.documentElement.dataset.theme,
            h1: document.querySelectorAll('main h1').length,
            current: [...document.querySelectorAll('.primary-nav [aria-current]')].map(a => a.pathname),
            canonical: document.querySelector('[rel="canonical"]').href,
            robots: document.querySelector('meta[name="robots"]')?.content,
            language: document.documentElement.lang,
            menu: getComputedStyle(document.querySelector('#menu')).display,
            links: [...document.querySelectorAll('a[href],link[rel="stylesheet"],script[src],img[src],svg use')].map(el =>
              el.getAttribute('href') || el.getAttribute('src')).filter(Boolean),
            images: [...document.querySelectorAll('img')].every(image => image.width > 0 && image.hasAttribute('height')),
            title: document.title,
            duration: getComputedStyle(document.querySelector('.icon-button')).transitionDuration
          }))
          assert.ok(result.width <= width, base + route + ' overflows at ' + width)
          assert.equal(result.theme, theme)
          assert.equal(result.h1, 1)
          assert.equal(result.language, 'en-US')
          assert.equal(result.canonical, 'https://lautner.co/' + route)
          assert.equal(result.robots?.includes('noindex') || false, base === '/beta/' || route === 'offline/')
          assert.equal(result.title.includes('Beta'), base === '/beta/')
          assert.equal(result.menu === 'none', width > 768)
          assert.equal(result.images, true)
          assert.equal(result.duration, '0s')
          assert.deepEqual(result.current, ['', 'videos/', 'links/'].includes(route) ? [base + route] : [])
          for (const href of result.links) {
            const url = new URL(href, origin + base + route)
            if (url.origin !== origin) { assert.ok(['https:', 'mailto:'].includes(url.protocol)); continue }
            assert.ok(url.pathname.startsWith(base), 'path outside installation ' + href)
            paths.add(url.pathname)
          }
        }
      }
    }
  }
  for (const local of paths) assert.equal((await context.request.get(origin + local)).status(), 200, local)
  assert.deepEqual(errors, [])
  await context.close()
  return paths.size
}

async function interactions(browser, origin) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark', serviceWorkers: 'block' })
  const page = await context.newPage()
  await page.goto(origin + '/beta/')
  await page.keyboard.press('Tab')
  assert.equal(await page.locator(':focus').innerText(), 'Skip to content')
  await page.keyboard.press('Enter')
  assert.equal(await page.locator(':focus').getAttribute('id'), 'main-content')
  const menu = page.locator('#menu summary')
  await menu.focus()
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('#menu').getAttribute('open'), '')
  await page.keyboard.press('Escape')
  assert.ok(await menu.evaluate(element => element === document.activeElement))
  await menu.click()
  await page.locator('#menu a').getByText('Videos').click()
  assert.ok(page.url().endsWith('/beta/videos/'))
  await page.goBack()
  assert.ok(page.url().includes('/beta/'))
  await page.goForward()
  assert.ok(page.url().endsWith('/beta/videos/'))
  await page.locator('header [aria-label="Settings"]').click()
  const radio = value => page.locator('input[value="' + value + '"]')
  assert.ok(await radio('system').isChecked())
  await radio('system').focus()
  await page.keyboard.press('ArrowRight')
  assert.ok(await radio('light').isChecked())
  await page.reload()
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
  const other = await context.newPage()
  await other.goto(origin + '/beta/settings/')
  await other.locator('input[value="dark"]').check()
  await page.waitForFunction(() => document.documentElement.dataset.appearance === 'dark')
  assert.ok(await radio('dark').isChecked())
  await page.goto(origin + '/settings/')
  assert.ok(await radio('system').isChecked())
  await radio('light').check()
  await page.goto(origin + '/beta/settings/')
  assert.ok(await radio('dark').isChecked())
  await radio('system').check()
  await page.emulateMedia({ colorScheme: 'light' })
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark')
  await page.locator('summary').getByText('iPhone or iPad').click()
  assert.ok(await page.getByText('Open this site in Safari', { exact: false }).isVisible())

  await radio('light').check()
  // Pause the blocking stylesheet. The inline preference must already be applied.
  let observe
  const cssPaused = new Promise(resolve => { observe = resolve })
  let resume
  const cssResume = new Promise(resolve => { resume = resolve })
  await page.route('**/assets/css/custom.css', async route => { observe(); await cssResume; await route.continue() })
  const navigation = page.reload()
  await cssPaused
  const beforePaint = await page.evaluate(() => [document.documentElement.dataset.theme, document.querySelector('meta[name="theme-color"]').content, performance.getEntriesByName('first-contentful-paint').length])
  resume()
  await navigation
  assert.deepEqual(beforePaint, ['light', '#f8f7f3', 0])
  await page.unroute('**/assets/css/custom.css')
  await context.close()

  const noScript = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'dark', viewport: { width: 320, height: 720 } })
  const basic = await noScript.newPage()
  await basic.goto(origin + '/beta/settings/')
  assert.equal(await basic.locator('html').evaluate(el => getComputedStyle(el).colorScheme), 'dark')
  assert.match(await basic.locator('.setting-row').first().innerText(), /Your device appearance is in use/)
  await basic.locator('#menu summary').click()
  await basic.locator('#menu a').getByText('Links').click()
  assert.equal(await basic.locator('.directory a').count(), 9)
  await noScript.close()

  const restricted = await browser.newContext({ serviceWorkers: 'block' })
  await restricted.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Unavailable', 'SecurityError') } }))
  const privatePage = await restricted.newPage()
  await privatePage.goto(origin + '/beta/settings/')
  await privatePage.locator('input[value="dark"]').check()
  assert.equal(await privatePage.locator('html').getAttribute('data-theme'), 'dark')
  assert.match(await privatePage.locator('#appearance-feedback').innerText(), /this page only/)
  await restricted.close()
}

async function installed(browser, origin) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })
  // Exercise the iOS standalone fallback without claiming a physical device test.
  await context.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }))
  const page = await context.newPage()
  await page.goto(origin + '/beta/')
  assert.ok(await page.locator('.dock').isVisible())
  for (const label of ['Videos', 'Links', 'Home']) {
    await page.locator('.dock').getByRole('link', { name: label }).click()
    assert.equal(await page.locator('.dock [aria-current]').innerText(), label)
  }
  for (const size of [{ width: 390, height: 844 }, { width: 740, height: 360 }]) {
    await page.setViewportSize(size)
    await page.locator('footer').scrollIntoViewIfNeeded()
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    const bounds = await page.evaluate(() => ({
      footer: document.querySelector('footer nav').getBoundingClientRect().bottom,
      dock: document.querySelector('.dock').getBoundingClientRect().top,
      targets: [...document.querySelectorAll('.dock a')].map(a => a.getBoundingClientRect().height)
    }))
    assert.ok(bounds.footer <= bounds.dock)
    assert.ok(bounds.targets.every(height => height >= 44))
  }
  await page.goto(origin + '/beta/settings/')
  assert.ok(await page.locator('.installed-message').isVisible())
  for (const design of ['personal', 'editorial', 'companion']) {
    await page.goto(origin + '/beta/designs/' + design + '/')
    const dock = page.locator('.design-dock')
    assert.ok(await dock.isVisible())
    assert.ok(await page.locator('.design-nav').isHidden())
    for (const label of ['Videos', 'Links', 'Home']) {
      await dock.getByRole('link', { name: label }).click()
      assert.equal(await dock.locator('[aria-current]').innerText(), label)
    }
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    const footer = await page.locator('footer').boundingBox()
    assert.ok(footer.y + footer.height <= (await dock.boundingBox()).y + 1)
  }
  await context.close()
}

async function waitForControl(page, script) {
  await page.waitForFunction(path => navigator.serviceWorker.controller?.scriptURL.endsWith(path), script)
}
async function workers(browser, site) {
  const context = await browser.newContext()
  const root = await context.newPage()
  await root.goto(site.origin + '/')
  await waitForControl(root, '/service-worker.js')
  assert.equal(await root.evaluate(() => navigator.serviceWorker.controller.scriptURL), site.origin + '/service-worker.js')
  await root.evaluate(async () => {
    for (const name of ['lautner-beta-shell-v4', 'lautner-beta-runtime-v4', 'lautner-beta-personal', 'pwa-cache']) await caches.open(name)
    localStorage.setItem('lautner:/:appearance', 'dark')
  })
  await context.setOffline(true)
  const crossing = await context.newPage()
  await crossing.goto(site.origin + '/')
  await assert.rejects(crossing.goto(site.origin + '/beta/'), /ERR_/)
  await context.setOffline(false)
  await crossing.goto(site.origin + '/beta/')
  await waitForControl(crossing, '/beta/service-worker.js')
  const registrations = await root.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).map(r => new URL(r.scope).pathname).sort())
  assert.deepEqual(registrations, ['/', '/beta/'])
  const names = await crossing.evaluate(() => caches.keys())
  assert.ok(names.some(name => name.startsWith('lautner-root-shell-v5-')))
  assert.ok(names.some(name => name.startsWith('lautner-beta-shell-v5-')))
  assert.ok(names.includes('pwa-cache') && names.includes('lautner-beta-personal'))
  assert.ok(!names.includes('lautner-beta-shell-v4') && !names.includes('lautner-beta-runtime-v4'))
  const keys = await crossing.evaluate(async () => {
    const name = (await caches.keys()).find(n => n.startsWith('lautner-beta-shell-v5-'))
    return (await (await caches.open(name)).keys()).map(r => new URL(r.url).pathname)
  })
  assert.ok(keys.every(path => path.startsWith('/beta/')))
  assert.ok(keys.length < 40)
  assert.ok(!keys.some(key => key.includes('/designs/') || key.includes('/design-')))
  site.state.update = true
  await crossing.evaluate(async () => (await navigator.serviceWorker.getRegistration(location.href)).update())
  await crossing.waitForSelector('#app-update:not([hidden])')
  assert.ok(await crossing.evaluate(async () => Boolean((await navigator.serviceWorker.getRegistration(location.href)).waiting)))
  await Promise.all([crossing.waitForNavigation(), crossing.locator('#apply-update').click()])
  assert.ok(await crossing.locator('#app-update').isHidden())
  const after = await crossing.evaluate(() => caches.keys())
  assert.ok(after.some(n => n.startsWith('lautner-beta-shell-v6-')) && !after.some(n => n.startsWith('lautner-beta-shell-v5-')))
  assert.ok(after.some(n => n.startsWith('lautner-root-shell-v5-')))
  assert.equal(await root.evaluate(() => localStorage.getItem('lautner:/:appearance')), 'dark')
  const opened = ['designs/', 'designs/personal/', 'designs/companion/links/', 'links-card/', 'links-card/privacy/']
  for (const route of opened) await crossing.goto(site.origin + '/beta/' + route)
  const saved = await crossing.evaluate(async () => {
    const name = (await caches.keys()).find(n => n.startsWith('lautner-beta-shell-v6-'))
    return (await (await caches.open(name)).keys()).map(r => new URL(r.url).pathname)
  })
  assert.ok(saved.every(path => path.startsWith('/beta/')))
  for (const item of [...opened, 'assets/css/design-personal.css', 'links-card/socials.svg', 'assets/img/avatar.jpg']) {
    assert.ok(saved.includes('/beta/' + item), item)
  }
  assert.ok(!saved.includes('/beta/assets/css/design-editorial.css'))
  await context.setOffline(true)
  for (const route of opened) {
    await crossing.goto(site.origin + '/beta/' + route + '?offline=1')
    const canonical = route.startsWith('links-card/') ? 'https://links.lautner.co/' + route.slice(11) : 'https://lautner.co/' + route
    assert.equal(await crossing.locator('link[rel=canonical]').getAttribute('href'), canonical)
    assert.ok(await crossing.locator('img').evaluateAll(nodes => nodes.every(img => img.naturalWidth > 0)))
  }
  await crossing.goto(site.origin + '/beta/designs/editorial/')
  assert.match(await crossing.locator('h1').innerText(), /isn’t saved/)
  for (const [page, base] of [[root, '/'], [crossing, '/beta/']]) {
    for (const route of routes) {
      assert.equal((await page.goto(site.origin + base + route + '?offline=1')).status(), 200)
      assert.ok(await page.locator('#connection').isVisible())
      assert.equal(await page.locator('[rel="canonical"]').getAttribute('href'), 'https://lautner.co/' + route)
    }
    await page.goto(site.origin + base + 'missing-page/')
    assert.match(await page.locator('h1').innerText(), /isn’t saved/)
  }
  await context.close()
}

async function main() {
  const site = await serve(process.argv[2])
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  try {
    console.log('Chromium ' + browser.version())
    const group = process.argv[3]
    if (!group || group === 'pages') {
      const count = await pages(browser, site.origin)
      console.log('240 route, viewport, theme, and scope combinations and ' + count + ' local destinations passed')
    }
    if (!group || group === 'interactions') {
      await interactions(browser, site.origin)
      console.log('Keyboard, history, preference isolation, synchronization, before-paint and no-script checks passed')
    }
    if (!group || group === 'installed') {
      await installed(browser, site.origin)
      console.log('Installed layout, navigation, safe content clearance and rotation checks passed')
    }
    if (!group || group === 'workers') {
      await workers(browser, site)
      console.log('Real service workers, update consent, isolated caches, offline routes and missing-page fallback passed')
    }
  } finally { await browser.close(); await site.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
