import { readdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { createServer } from 'vite'

const SLOT = '<!--home-->'
const LOADER = '<!--loader-->'

/**
 * Writes the homepage's real content into the built index.html, so search engines
 * and AI assistants that don't run JavaScript can read it.
 */
export default function prerenderHome() {
  let config
  return {
    name: 'prerender-home',
    apply: 'build',
    configResolved(resolved) {
      config = resolved
    },
    async closeBundle() {
      const server = await createServer({
        root: config.root,
        configFile: false,
        // Its own cache: sharing one leaves a running dev server with a blank homepage
        cacheDir: 'node_modules/.vite-prerender',
        logLevel: 'error',
        appType: 'custom',
        plugins: [react()],
        server: { middlewareMode: true, hmr: false, ws: false, watch: null },
        optimizeDeps: { noDiscovery: true },
        ssr: { noExternal: ['gsap'] }
      })
      try {
        const { render, renderLoader } = await server.ssrLoadModule('/src/prerender.jsx')
        const file = resolve(config.root, config.build.outDir, 'index.html')
        const page = await readFile(file, 'utf8')
        for (const slot of [SLOT, LOADER]) if (!page.includes(slot)) throw new Error(`${slot} is missing from index.html`)
        const home = render()
        // The 3D strand loads after React has started. Fetching it early saves phones that wait.
        const files = await readdir(resolve(config.root, config.build.outDir, 'assets'))
        const early = files
          .filter((name) => /^(vendor-three|Background3D)-.*\.js$/.test(name))
          .map((name) => `<link rel="modulepreload" crossorigin fetchpriority="low" href="/assets/${name}">`)
        await writeFile(file, page.replace(LOADER, renderLoader).replace(SLOT, () => home).replace('</head>', () => `  ${early.join('\n  ')}\n</head>`))
      } finally {
        await server.close()
      }
    }
  }
}