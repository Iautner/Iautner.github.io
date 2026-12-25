// Rebuild only the dock island. Cloudflare still builds the site with Jekyll alone.
import { build } from 'esbuild'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const registry = 'https://reactbits.dev/r/GlassSurface-JS-CSS.json'
const hashes = {
  'GlassSurface.css': '4bdf0a1a092d914a9582f72165f892773db8a6fe747e7e35e08a1ed6adc6de30',
  'GlassSurface.jsx': 'f301e8f066681327a882fbed0f8b3063737a9e65e951dbdf80e27eecd172b7cb'
}
const item = JSON.parse(execFileSync('curl', ['-fsSL', registry]))
const license = ['LICENSE.md', ...['react', 'react-dom', 'scheduler'].map(name => 'node_modules/' + name + '/LICENSE')]
  .map(path => readFileSync(path, 'utf8').trim()).join('\n\n')
await build({
  entryPoints: ['dock.jsx'],
  outfile: '../../assets/js/glass-dock.js',
  format: 'esm',
  target: 'es2020',
  bundle: true,
  minify: true,
  jsx: 'automatic',
  legalComments: 'none',
  banner: { js: '/*!\n' + license + '\n*/' },
  plugins: [{
    name: 'react-bits',
    setup(builder) {
      // Read the registry bytes verbatim. CLI formatting can remove literal spaces.
      builder.onResolve({ filter: /^\.\/GlassSurface\.(jsx|css)$/ }, ({ path }) =>
        ({ path: path.slice(2), namespace: 'registry' }))
      builder.onLoad({ filter: /.*/, namespace: 'registry' }, ({ path }) => {
        const contents = item.files.find(file => file.path === path).content
        if (createHash('sha256').update(contents).digest('hex') !== hashes[path]) {
          throw new Error('Review changed React Bits source and license before updating.')
        }
        return { contents, loader: path.split('.').pop(), resolveDir: process.cwd() }
      })
    }
  }]
})
