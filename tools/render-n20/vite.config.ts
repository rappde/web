import { defineConfig } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const here = fileURLToPath(new URL('.', import.meta.url))
const out = here + 'out/'

export default defineConfig({
  root: here,
  publicDir: here + 'data',
  build: { target: 'es2022' },
  server: { port: 5197, strictPort: true, host: 'localhost', fs: { allow: [here + '../..'] } },
  plugins: [{
    name: 'save',
    configureServer(server) {
      mkdirSync(out, { recursive: true })
      server.middlewares.use('/save', (req, res) => {
        const name = new URL(req.url!, 'http://x').searchParams.get('name') ?? ''
        if (!/^[a-z0-9-]+$/.test(name)) { res.statusCode = 400; res.end(); return }
        const parts: Buffer[] = []
        req.on('data', (d) => parts.push(d))
        req.on('end', () => { writeFileSync(out + name + '.png', Buffer.concat(parts)); res.end('ok') })
      })
    },
  }],
})
