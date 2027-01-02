import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { canonicalUrl, publicRoutes } from './src/lib/publicRoutes.js'

// Cloudflare Pages serves /blog.html at /blog, including to crawlers without JS.
const routePreviews = {
  name: 'route-previews',
  enforce: 'post',
  generateBundle(_, bundle) {
    const template = bundle['index.html'].source
    for (const path of [...publicRoutes, '/owner/login']) {
      if (!/^\/(?:[a-z0-9_-]+(?:\/[a-z0-9_-]+)?)?$/i.test(path)) this.error(`Invalid route: ${path}`)
      const url = canonicalUrl(path)
      const tags = url
        ? `<link data-static-route rel="canonical" href="${url}"><meta data-static-route property="og:url" content="${url}">`
        : '<meta data-static-route name="robots" content="noindex">'
      const source = template.replace('</head>', `${tags}</head>`)
      if (path === '/') bundle['index.html'].source = source
      else this.emitFile({ type: 'asset', fileName: path.slice(1) + '.html', source })
    }
  },
}

export default defineConfig({
  plugins: [react(), routePreviews],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core'
        },
      },
    },
  },
})
