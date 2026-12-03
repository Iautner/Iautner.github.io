const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { serve } = require('./site.cjs')

async function main() {
  const [empty, sample] = await Promise.all(process.argv.slice(2).map(serve))
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' })
    for (const [route, phrase] of [['activity', 'There are no updates'], ['series', 'Series will appear here'], ['resources', 'There are no published resources']]) {
      await page.goto(empty.origin + '/beta/' + route + '/')
      assert.match(await page.locator('.empty').innerText(), new RegExp(phrase))
    }
    await page.goto(empty.origin + '/beta/')
    assert.equal(await page.locator('main section').count(), 1)
    await page.goto(sample.origin + '/beta/videos/')
    for (const title of ['Recent uploads', 'Standalone challenges', 'More videos']) assert.ok(await page.getByRole('heading', { name: title }).isVisible())
    await page.goto(sample.origin + '/beta/series/fixture-series/')
    assert.ok(await page.getByText('Fixture status').isVisible())
    assert.equal(await page.locator('.series-cover').getAttribute('alt'), 'Fixture image')
    assert.deepEqual(await page.locator('.feature-copy h3').allTextContents(), ['Fixture episode A', 'Fixture episode B'])
    assert.ok(await page.getByRole('link', { name: 'Open YouTube playlist' }).isVisible())
    await page.goto(sample.origin + '/beta/activity/')
    assert.equal(await page.locator('#fixture-note h3').innerText(), 'Fixture site note')
    assert.ok(await page.locator('#live-now').isHidden())
    // Control the clock only in this isolated fixture browser.
    await page.clock.install({ time: new Date('2025-01-01T00:00:00Z') })
    const states = await page.evaluate(async () => {
      const { presentLive } = await import('/beta/assets/js/live.mjs')
      const section = document.querySelector('#live-now')
      const snapshots = [
        { state: 'offline' }, { state: 'unavailable' },
        { state: 'confirmed', streams: [{ platform: 'youtube', video_id: 'fixture0001' }] },
        { state: 'confirmed', streams: [{ platform: 'twitch', channel: 'lautnergames' }] },
        { state: 'confirmed', streams: [{ platform: 'youtube', video_id: 'fixture0001' }, { platform: 'twitch', channel: 'lautnergames' }] }
      ]
      return snapshots.map(snapshot => {
        presentLive(section, { ...snapshot, checked_at: '2025-01-01T00:00:00Z' })
        return [section.hidden, section.querySelectorAll('a').length]
      })
    })
    assert.deepEqual(states, [[true, 0], [true, 0], [false, 1], [false, 1], [false, 2]])
    await page.clock.fastForward(240000)
    await page.evaluate(async () => {
      const { presentLive } = await import('/beta/assets/js/live.mjs')
      presentLive(document.querySelector('#live-now'), {
        state: 'confirmed', checked_at: new Date().toISOString(),
        streams: [{ platform: 'twitch', channel: 'lautnergames' }]
      })
    })
    await page.clock.fastForward(61000)
    assert.ok(await page.locator('#live-now').isVisible())
    assert.equal(await page.locator('#live-now a').count(), 1)
    await page.clock.fastForward(240000)
    assert.ok(await page.locator('#live-now').isHidden())
    console.log('Empty directories, optional content, episode ordering, five live states and live signal expiration passed')
  } finally { await browser.close(); await Promise.all([empty.close(), sample.close()]) }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
