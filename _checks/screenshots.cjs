const fs = require('node:fs/promises')
const path = require('node:path')
const { chromium } = require('playwright')
const { serve } = require('./site.cjs')
const routes = ['', 'videos', 'series', 'series/stoneblock-3', 'activity', 'resources', 'links', 'settings', 'privacy']
const sizes = { desktop: { width: 1440, height: 960 }, mobile: { width: 390, height: 844 } }

async function capture() {
  const [build, output, before] = process.argv.slice(2)
  if (!build || !output) throw Error('Pass the build directory and screenshot output directory')
  await fs.mkdir(output, { recursive: true })
  const site = await serve(build)
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  try {
    for (const [size, viewport] of Object.entries(sizes)) {
      for (const colorScheme of ['light', 'dark']) {
        const page = await browser.newPage({ viewport, colorScheme, reducedMotion: 'reduce', serviceWorkers: 'block' })
        for (const route of before ? [''] : routes) {
          await page.goto(site.origin + '/beta/' + (route ? route + '/' : ''))
          await page.evaluate(() => document.fonts.ready)
          await page.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode().catch(() => {}))))
          const filename = [route.replace('/', '-') || 'home', size, colorScheme].join('-')
          await page.screenshot({ path: path.join(output, filename + '.png'), fullPage: true, animations: 'disabled' })
        }
        if (!before && size === 'mobile' && colorScheme === 'light') {
          await page.goto(site.origin)
          await page.locator('img').first().evaluate(image => image.decode())
          await page.screenshot({ path: path.join(output, 'manifest-home.png') })
        }
        await page.close()
      }
    }
  } finally { await browser.close(); await site.close() }
}
capture().catch(error => { console.error(error); process.exitCode = 1 })
