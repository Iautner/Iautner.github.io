const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs/promises')
const { chromium } = require('playwright')
const { serve } = require('./site.cjs')
const routes = ['/', '/videos/', '/series/', '/series/stoneblock-3/', '/links/', '/settings/', '/privacy/', '/offline/', '/activity/', '/resources/', '/404.html']
const widths = [320, 375, 1440]
const panels = ['rgb(242, 242, 247)', 'rgb(28, 28, 30)']
const axe = process.env.AXE_PATH
let axeChecks = 0
const rootArg = process.argv[2], palette = 'companion', shots = process.argv[3]
async function main() {
  const site = await serve(path.resolve(rootArg))
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium' })
  try {
    let count = 0
    for (const dark of [false, true]) {
      for (const width of widths) {
        const ctx = await browser.newContext({ colorScheme: dark ? 'dark' : 'light', viewport: { width, height: 930 }, serviceWorkers: 'block' })
        const page = await ctx.newPage()
        const bad = []
        page.on('response', response => { if (response.status() >= 400) bad.push(response.url()) })
        page.on('pageerror', error => bad.push(String(error)))
        for (const route of routes) {
          assert.equal((await page.goto(site.origin + route)).status(), 200, route)
          assert.equal(await page.locator('h1').count(), 1, route)
          assert.equal(await page.getByRole('navigation', { name: 'Compare designs' }).count(), 0)
          const nav = page.getByRole('navigation', { name: 'Primary' })
          assert.deepEqual(await nav.getByRole('link').allTextContents().then(a => a.map(s => s.trim())), ['Home', 'Videos', 'Series', 'Links'])
          assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://links.lautner.co' + route)
          assert.match(await page.locator('meta[name=robots]').getAttribute('content'), /noindex/)
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, width + ' ' + route)
          assert.deepEqual(bad, [], route)
          if (route === '/') {
            const colors = await page.locator('.c-latest').evaluate(el => [getComputedStyle(el).backgroundColor, getComputedStyle(document.documentElement).backgroundColor])
            assert.deepEqual(colors, [panels[+dark], dark ? 'rgb(0, 0, 0)' : 'rgb(255, 255, 254)'])
            if (shots && [375,1440].includes(width)) {
              await fs.mkdir(shots, { recursive: true })
              await page.screenshot({path: path.join(shots, palette + '-' + width + '-' + (dark ? 'dark' : 'light') + '.png'), fullPage: true})
            }
          }
          if (route === '/series/stoneblock-3/') assert.equal(await nav.getByRole('link', {name:'Series'}).getAttribute('aria-current'), 'location')
          if (axe && width === 390 && ['/', '/videos/', '/series/stoneblock-3/', '/links/', '/settings/'].includes(route)) {
            await page.addScriptTag({path: axe})
            const violations = await page.evaluate(async () => (await window.axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map(v => [v.id, v.nodes.map(n=>n.target)]))
            assert.deepEqual(violations, [], route + ' ' + (dark ? 'dark' : 'light'))
            axeChecks++
          }
          count++
        }
        await ctx.close()
      }
    }
    assert.equal((await fetch(site.origin + '/designs/companion/')).status, 404)
    assert.equal((await fetch(site.origin + '/links-card/')).status, 404)
    assert.equal((await fetch(site.origin + '/discord/')).status, 404)
    const installed = await browser.newContext({ viewport: { width: 320, height: 700 }, serviceWorkers: 'block' })
    await installed.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }))
    const app = await installed.newPage()
    await app.goto(site.origin + '/')
    assert.equal(await app.getByRole('navigation', {name:'App navigation'}).getByRole('link').count(), 4)
    assert.equal(await app.getByRole('navigation', {name:'Primary'}).isVisible(), false)
    await app.getByRole('navigation',{name:'App navigation'}).getByRole('link',{name:'Series'}).click()
    assert.match(await app.locator('h1').textContent(), /Series/)
    await installed.close()
    const m = await fetch(site.origin + '/manifest.json').then(r=>r.json())
    assert.deepEqual([m.id, m.start_url, m.scope], ['/', '/', '/'])
    const ctx = await browser.newContext({ viewport: { width: 390, height: 840 }, colorScheme: 'light' })
    const page = await ctx.newPage()
    await page.goto(site.origin + '/')
    const trigger = page.locator('summary[aria-label=Appearance]')
    const fill = () => trigger.evaluate(el => getComputedStyle(el).backgroundColor)
    const closed = await fill()
    await trigger.press('Enter')
    assert.notEqual(await fill(), closed)
    await page.getByRole('radio', {name:'Dark'}).check()
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('#menu').getAttribute('open'), null)
    assert.ok(await trigger.evaluate(el => document.activeElement === el))
    assert.equal(await page.locator('iframe').count(), 0)
    await page.getByRole('navigation', {name:'Primary'}).getByRole('link',{name:'Series'}).click()
    await page.getByRole('link', {name:/StoneBlock 3/}).click()
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
    await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    await ctx.setOffline(true)
    await page.reload()
    assert.match(await page.locator('h1').textContent(), /StoneBlock 3/i)
    await page.goto(site.origin + '/not-a-saved-route/')
    assert.match(await page.locator('h1').textContent(), /isn.t saved/i)
    await ctx.close()
    const noJS = await browser.newContext({ javaScriptEnabled:false, colorScheme:'dark', viewport:{width:320,height:700} })
    const staticPage = await noJS.newPage()
    await staticPage.goto(site.origin + '/')
    assert.equal(await staticPage.locator('.c-latest').evaluate(e => getComputedStyle(e).backgroundColor), panels[1])
    assert.equal(await staticPage.getByRole('navigation',{name:'Primary'}).getByRole('link',{name:'Videos'}).isVisible(),true)
    await noJS.close()
    console.log(`${palette}: ${count} route/theme/width checks; appearance persistence, worker, offline fallback, no-JS, manifest, emulated dock and excluded routes passed; ${axeChecks} axe scans.`)
  } finally {
    await browser.close()
    await site.close()
  }
}
main().catch(error=>{ console.error(error); process.exitCode = 1 })
