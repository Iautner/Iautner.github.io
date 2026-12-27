const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { serve } = require('./site.cjs')

function luminance(hex) {
  const expanded = hex.length === 4 ? hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3] : hex.slice(1)
  const linear = [0, 2, 4].map(i => parseInt(expanded.slice(i, i + 2), 16) / 255)
    .map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722
}
function ratio(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (values[0] + .05) / (values[1] + .05)
}

async function main() {
  const site = await serve(process.argv[2])
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' })
    await page.goto(site.origin + '/beta/settings/')
    for (const theme of ['light', 'dark']) {
      await page.locator('input[value="' + theme + '"]').check()
      const colors = await page.evaluate(() => {
        const style = getComputedStyle(document.documentElement)
        const keys = ['ink', 'muted', 'accent', 'paper', 'tint', 'focus', 'button', 'on-button']
        return Object.fromEntries(keys.map(key => [key, style.getPropertyValue('--' + key).trim()]))
      })
      let minimum = Infinity
      for (const background of ['paper', 'tint']) {
        for (const foreground of ['ink', 'muted', 'accent']) {
          const contrast = ratio(colors[foreground], colors[background])
          assert.ok(contrast >= 4.5, foreground + ' on ' + background)
          minimum = Math.min(contrast, minimum)
        }
        assert.ok(ratio(colors.focus, colors[background]) >= 3)
      }
      assert.ok(ratio(colors['on-button'], colors.button) >= 4.5)
      console.log(theme + ' lowest tested text contrast ' + minimum.toFixed(2) + ' to 1')
    }
    for (const route of ['', 'activity/', 'resources/', 'links/', 'series/stoneblock-3/', 'settings/']) {
      await page.goto(site.origin + '/beta/' + route)
      assert.ok(await page.getByRole('main').isVisible())
      assert.equal(await page.getByRole('banner').count(), 1)
      assert.equal(await page.getByRole('contentinfo').count(), 1)
      const tree = await page.locator('body').ariaSnapshot()
      assert.ok(!tree.includes('link "":') && !tree.includes('button "":'))
      assert.ok(!await page.locator('img:not([alt]),input:not([name])').count())
      const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(n => n.id))
      assert.equal(ids.length, new Set(ids).size)
    }
    await page.goto(site.origin + '/beta/')
    await page.keyboard.press('Tab')
    const focus = await page.locator(':focus').evaluate(el => [getComputedStyle(el).outlineWidth, getComputedStyle(el).outlineStyle])
    assert.deepEqual(focus, ['3px', 'solid'])
    await page.goto(site.origin + '/beta/#links')
    await page.waitForURL('**/beta/links/')
    console.log('Landmarks, accessible names, IDs, focus ring, and legacy social shortcut passed')
  } finally { await browser.close(); await site.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
