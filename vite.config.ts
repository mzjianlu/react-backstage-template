import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import babel from '@rolldown/plugin-babel'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { arrayBuffer } from 'node:stream/consumers'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'

const root = fileURLToPath(new URL('.', import.meta.url))

function readBuildHash() {
  try {
    return readFileSync(path.resolve(root, 'scripts/.build-hash'), 'utf8').trim()
  } catch {
    return ''
  }
}

const mockApi: Plugin = {
  name: 'template-local-mock',
  apply: (_, env) => env.command === 'serve' && env.mode === 'mock' && !env.isPreview,
  config: () => ({
    define: {
      'import.meta.env.VITE_BASE_URL': JSON.stringify('/__mock'),
    },
  }),
  configureServer(server) {
    server.middlewares.use('/__mock', async (req, res, next) => {
      try {
        const { handle } = await server.ssrLoadModule('/mock/api.ts')
        const body = await arrayBuffer(req)
        const response: Response = await handle(new Request('http://mock' + req.url, {
          method: req.method,
          headers: {
            'content-type': req.headers['content-type'] ?? '',
            authorization: req.headers.authorization ?? '',
            'user-agent': req.headers['user-agent'] ?? '',
          },
          body: body.byteLength ? body : undefined,
        }))
        res.writeHead(response.status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
        res.end(await response.text())
      } catch (error) {
        next(error)
      }
    })
  },
}

export default defineConfig({
  define: {
    __APP_BUILD_HASH__: JSON.stringify(readBuildHash()),
  },
  plugins: [
    mockApi,
    tailwindcss(),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(root, 'src'),
    },
  },
  server: {
    host: '0.0.0.0',
  },
  preview: {
    host: '0.0.0.0',
  },
})
