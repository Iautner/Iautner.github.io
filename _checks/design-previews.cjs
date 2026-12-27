const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const { chromium } = require('playwright')
const { serve } = require('./site.cjs')
const designs = ['personal', 'editorial', 'companion']
const pages = ['home', 'videos', 'links']
const href = (design, page) => '/designs/' + design + '/' + (page === 'home' ? '' : page + '/')
const routes = ['/designs/', ...designs.flatMap(design => pages.map(page => href(design, page))), '/links-card/', '/links-card/privacy/']

async function render(page, url) {
  const response = await page.goto(url)
  assert.equal(response.status(), 200, url)
  await page.evaluate(() => document.fonts.ready)
  await page.locator('img').evaluateAll(images => Promise.all(images.map(img => img.decode())))
}

async function capture(page, origin, out, gallery) {
  await fs.mkdir(out, { recursive: true })
  if (gallery) {
    const sharp = require('sharp')
    await page.setViewportSize({ width: 1260, height: 840 })
    for (const design of designs) {
      await render(page, origin + '/beta' + href(design, 'home'))
      const capture = await page.screenshot()
      await sharp(capture).resize(840, 560).webp({ quality: 86 }).toFile(path.join(out, 'design-' + design + '-preview.webp'))
    }
    return
  }
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 })
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme })
      for (const route of routes) {
        await render(page, origin + '/beta' + route)
        const name = route.slice(1, -1).replaceAll('/', '-') + '-' + width + '-' + colorScheme
        await page.screenshot({ path: path.join(out, name + '.png'), fullPage: true })
      }
    }
  }
}

async function thumbnailLayout(page, origin) {
  // Force a late thumbnail and verify the text column keeps its position.
  const request = '**/assets/img/pig-variants.webp'
  let release
  const ready = new Promise(resolve => { release = resolve })
  await page.route(request, async route => {
    await ready
    await route.continue()
  })
  try {
    await page.setViewportSize({ width: 1350, height: 940 })
    await page.goto(origin + '/beta/designs/personal/videos/', { waitUntil: 'domcontentloaded' })
    const preview = page.locator('.personal-row img').first()
    if (await preview.count()) {
      const before = await preview.boundingBox()
      release()
      await preview.evaluate(img => img.decode())
      assert.deepEqual(await preview.boundingBox(), before)
    }
  } finally {
    release()
    await page.unroute(request)
  }
}

async function verify(page, origin) {
  const faults = []
  page.on('pageerror', error => faults.push(error.message))
  page.on('console', message => { if (message.type() === 'error') faults.push(message.text()) })
  page.on('request', request => { if (new URL(request.url()).origin !== origin) faults.push(request.url()) })
  for (const prefix of ['', '/beta']) {
    for (const width of [320, 375, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 })
      for (const colorScheme of ['dark', 'light']) {
        await page.emulateMedia({ colorScheme })
        for (const route of routes) {
          const url = origin + prefix + route
          await render(page, url)
          const info = await page.evaluate(() => ({
            width: document.documentElement.scrollWidth,
            headings: document.querySelectorAll('h1').length,
            noindex: document.querySelector('[name=robots]')?.content.includes('noindex') || false,
            appearance: document.documentElement.dataset.theme,
            links: [...document.links].filter(item => item.origin === location.origin).map(item => item.pathname),
            current: document.querySelector('.design-nav [aria-current]')?.pathname,
            switcher: [...document.querySelectorAll('.design-switch a')].map(link => link.pathname),
            css: [...document.styleSheets].map(sheet => sheet.href).filter(Boolean)
          }))
          assert.ok(info.width <= width, url + ' overflows at ' + width)
          assert.equal(info.headings, 1, url)
          assert.equal(info.noindex, Boolean(prefix) || route.startsWith('/links-card/'), url)
          for (const link of info.links) assert.ok(link.startsWith(prefix + '/'), url + ' goes out of scope to ' + link)
          if (route.startsWith('/designs/')) assert.equal(info.appearance, colorScheme)
          if (route.startsWith('/designs/') && route !== '/designs/') {
            const [, , variant, section] = route.split('/')
            assert.equal(info.current, prefix + route)
            assert.deepEqual(info.switcher, [prefix + '/designs/', ...designs.map(design => prefix + href(design, section || 'home'))])
            assert.deepEqual(info.css.map(url => path.basename(url)), ['design-base.css', 'design-' + variant + '.css'])
          }
        }
      }
    }
  }
  await page.goto(origin + '/beta/')
  await page.getByRole('link', { name: 'Designs', exact: true }).click()
  await page.locator('.preview-home').first().click()
  await page.locator('.design-nav').getByText('Videos').click()
  await page.locator('.design-switch').getByText('Companion').click()
  assert.equal(page.url(), origin + '/beta/designs/companion/videos/')
  await page.goBack()
  assert.equal(page.url(), origin + '/beta/designs/personal/videos/')
  await page.locator('#menu summary').press('Enter')
  await page.getByRole('radio', { name: 'Dark', exact: true }).check()
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('#menu').getAttribute('open'), null)
  await page.locator('.design-switch').getByText('Editorial').click()
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto(origin + '/beta/designs/editorial/')
  await page.locator('#menu summary').press('Enter')
  await page.keyboard.press('Tab')
  assert.ok(await page.locator('.appearance-control input:focus').count())
  await page.keyboard.press('Tab')
  assert.ok(await page.locator('.ed-latest:focus').count())
  assert.equal(await page.locator('#menu').getAttribute('open'), null)
  await page.goto(origin + '/designs/editorial/')
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
  await thumbnailLayout(page, origin)
  assert.deepEqual(faults, [])
  console.log('288 preview combinations plus gallery, keyboard, history, styles, and appearance isolation checks passed')
}

async function main() {
  const [build, action, out] = process.argv.slice(2)
  const site = await serve(build)
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  try {
    const page = await browser.newPage({ serviceWorkers: 'block', colorScheme: 'light', reducedMotion: 'reduce' })
    if (action === 'capture' || action === 'gallery') await capture(page, site.origin, out, action === 'gallery')
    else await verify(page, site.origin)
  } finally {
    await browser.close()
    await site.close()
  }
}
main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
