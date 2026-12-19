import http from 'node:http'
import { fetchRetry } from '@useful-libs/fetch-retry'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/fetch-retry - retry demo  ║')
console.log('╚══════════════════════════════════════════╝\n')

let hits = 0
const server = http.createServer((req, res) => {
  hits += 1
  console.log(`  server: request #${hits} (${req.method} ${req.url})`)
  if (hits === 1) {
    res.writeHead(500, { 'content-type': 'text/plain' })
    res.end('boom (transient)')
  } else {
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ ok: true }))
  }
})

await new Promise<void>(resolve => server.listen(0, '127.0.0.1', () => resolve()))
const address = server.address()
if (address === null || typeof address === 'string') throw new Error('could not bind server')
const url = `http://127.0.0.1:${address.port}/`
console.log(`— local flaky server at ${url} (500 once, then 200) —`)

const res = await fetchRetry(url, undefined, {
  attempts: 3,
  delay: 10,
  onRetry: (error, response, attempt) =>
    console.log(`  onRetry: attempt ${attempt} got ${response?.status}`, error ?? ''),
})
console.log('  status =>', res.status)
console.log('  body   =>', await res.text())
console.log('  hits   =>', hits, '\n')

await new Promise<void>((resolve, reject) =>
  server.close(error => (error ? reject(error) : resolve())),
)
console.log('— server closed —')
