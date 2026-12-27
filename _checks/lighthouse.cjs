// Run with a pinned Lighthouse CLI, one fresh Chromium profile per audit.
const { execFile } = require('node:child_process')
const { promisify } = require('node:util')
const fs = require('node:fs/promises')
const path = require('node:path')
const { serve } = require('./site.cjs')
const run = promisify(execFile)
const categories = ['performance', 'accessibility', 'best-practices', 'seo']
const metrics = ['largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift']

async function audit(origin, route, mode, report) {
  const url = origin + route
  const args = [url, '--quiet', '--chrome-flags=--headless --disable-dev-shm-usage',
    '--only-categories=' + categories.join(','), '--output=json', '--output-path=' + report]
  if (mode === 'desktop') args.push('--preset=desktop')
  await run(process.env.LIGHTHOUSE || 'lighthouse', args, { timeout: 120000 })
  const result = JSON.parse(await fs.readFile(report))
  if (result.runtimeError || result.finalDisplayedUrl !== url || result.audits['http-status-code'].score !== 1) {
    throw Error('Invalid audit of ' + url + ' ' + JSON.stringify(result.runtimeError || result.finalDisplayedUrl))
  }
  const scores = categories.map(id => Math.round(result.categories[id].score * 100))
  const values = metrics.map(id => result.audits[id].numericValue)
  const failed = categories.flatMap(id => result.categories[id].auditRefs)
    .filter(ref => ref.weight > 0 && result.audits[ref.id].score != null && result.audits[ref.id].score < 1)
    .map(ref => ref.id)
  return { scores, values, failed, version: result.lighthouseVersion }
}

function checkMedians(summary) {
  const below = []
  for (const [page, runs] of Object.entries(summary)) {
    if (runs.length !== 3) throw Error('Expected three reports for ' + page)
    const scores = categories.map((name, index) => {
      const median = runs.map(run => run.scores[index]).sort((a, b) => a - b)[1]
      if (median < 95) below.push(page + ' ' + name + ' ' + median)
      return median
    })
    console.log(page, 'medians', scores.join('/'))
  }
  if (below.length) throw Error('Below 95 on ' + below.join(', '))
}

async function main() {
  const [build, out, ...routes] = process.argv.slice(2)
  if (!build || !out || !routes.length) throw Error('Pass a build directory, results directory, and one or more routes')
  await fs.mkdir(out, { recursive: true })
  const server = await serve(build)
  const summary = {}
  try {
    for (const trial of [1, 2, 3]) {
      for (const mode of ['mobile', 'desktop']) {
        for (const route of routes) {
          const key = mode + '-' + (route.slice(1, -1).replaceAll('/', '-') || 'home')
          const report = path.join(out, key + '-' + trial + '.json')
          const entry = await audit(server.origin, route, mode, report)
          if (!summary[key]) summary[key] = []
          summary[key].push(entry)
          console.log(key, trial, entry.scores.join('/'), entry.failed.join(','))
          await fs.writeFile(path.join(out, 'summary.json'), JSON.stringify(summary, null, 2))
        }
      }
    }
    checkMedians(summary)
  } finally {
    await server.close()
  }
}
if (require.main === module) {
  main().catch(error => {
    console.error(error)
    process.exitCode = 1
  })
}
module.exports = { checkMedians }
