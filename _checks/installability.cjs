const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const { chromium } = require('playwright')
const { serve } = require('./site.cjs')

async function main() {
  const site = await serve(process.argv[2])
  const profile = await fs.mkdtemp(path.join(os.tmpdir(), 'lautner-manifest-'))
  const context = await chromium.launchPersistentContext(profile, { executablePath: process.env.CHROMIUM_PATH || undefined })
  try {
    const page = context.pages()[0]
    const devtools = await context.newCDPSession(page)
    for (const base of ['/', '/beta/']) {
      await page.goto(site.origin + base)
      await page.waitForFunction(scope => navigator.serviceWorker.controller?.scriptURL === location.origin + scope + 'service-worker.js', base)
      const { installabilityErrors } = await devtools.send('Page.getInstallabilityErrors')
      assert.deepEqual(installabilityErrors, [])
      const { data, errors } = await devtools.send('Page.getAppManifest')
      assert.deepEqual(errors, [])
      assert.equal(JSON.parse(data).id, base)
    }
    console.log('Both manifests passed Chromium installability checks in a temporary regular profile')
  } finally {
    await context.close()
    await site.close()
    await fs.rm(profile, { recursive: true, force: true })
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
