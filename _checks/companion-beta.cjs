const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { serve } = require('./site.cjs')

async function main() {
  const site = await serve(process.argv[2])
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium' })
  try {
    const page = await browser.newPage()
    const beta = site.origin + '/beta/'
    const manifest = await (await fetch(beta + 'manifest.json')).json()
    assert.deepEqual([manifest.id, manifest.scope, manifest.start_url], ['/beta/', '/beta/', '/beta/'])
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 820 })
      for (const route of ['', 'videos/', 'series/', 'series/stoneblock-3/', 'links/', 'settings/', 'privacy/']) {
        assert.equal((await page.goto(beta + route)).status(), 200)
        assert.equal(await page.locator('html[data-companion-release]').count(), 1)
        assert.match(await page.locator('.design-brand').textContent(), /Beta/)
        assert.match(await page.locator('[name=robots]').getAttribute('content'), /noindex/)
        assert.equal(await page.locator('.design-nav a').count(), 4)
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route)
        assert.ok(await page.evaluate(() => [...document.links].every(a =>
          a.origin !== location.origin || a.pathname.startsWith('/beta/'))))
      }
    }
    await page.goto(beta)
    await page.waitForFunction(() => navigator.serviceWorker.controller?.scriptURL === location.origin + '/beta/service-worker.js')
    await page.getByText('Designs', { exact: true }).click()
    assert.ok(await page.locator('.preview-home').first().isVisible())
    await page.context().setOffline(true)
    await page.goto(beta)
    assert.ok(await page.locator('.c-player button').isVisible())
    assert.equal(await page.locator('iframe').count(), 0)
    assert.ok(await page.evaluate(() => [...document.styleSheets].some(s => s.href?.endsWith('companion-release.css'))))
    console.log('Companion beta routes, manifest, gallery, and offline home passed')
  } finally {
    await browser.close()
    await site.close()
  }
}
main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
