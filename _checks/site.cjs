// Serve the two Jekyll outputs under one loopback origin, like GitHub Pages.
const http = require('node:http')
const fs = require('node:fs/promises')
const path = require('node:path')
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' }

async function serve(build) {
  const state = { update: false, requests: [] }
  const server = http.createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost')
    state.requests.push(url.pathname)
    const beta = /^\/beta(?:\/|$)/.test(url.pathname)
    let name = beta ? url.pathname.slice(5) : url.pathname
    if (name === '' || name.endsWith('/')) name += 'index.html'
    const directory = path.resolve(build, beta ? 'beta' : 'root')
    const file = path.resolve(directory, '.' + (name.startsWith('/') ? name : '/' + name))
    if (!file.startsWith(directory + path.sep)) { response.writeHead(400).end(); return }
    try {
      let bytes = await fs.readFile(file)
      if (state.update && beta && name === '/service-worker.js') {
        bytes = bytes.toString().replace('shell-v5-', 'shell-v6-')
      }
      response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }).end(bytes)
    } catch { response.writeHead(404).end('Missing test route') }
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  return { origin: 'http://127.0.0.1:' + server.address().port, state, close: () => new Promise(resolve => server.close(resolve)) }
}
module.exports = { serve }
