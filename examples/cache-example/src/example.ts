import { Cache, LRUCache } from '@useful-libs/cache'

console.log('╔══════════════════════════════════════════╗')
console.log('║   @useful-libs/cache - Cache + LRU      ║')
console.log('╚══════════════════════════════════════════╝\n')

console.log('— Cache FIFO (max 2, reads do not refresh) —')
const fifo = new Cache<string, number>({ max: 2 })
fifo.set('a', 1)
fifo.set('b', 2)
console.log('  get a =>', fifo.get('a'))
fifo.set('c', 3) // 'a' evicted: oldest first, no recency
console.log('  has a =>', fifo.has('a'), '(evicted)')
console.log('  get b =>', fifo.get('b'))
console.log('  size  =>', fifo.size, '\n')

console.log('— LRUCache (max 2, reads refresh) —')
const cache = new LRUCache<string, number>({ max: 2 })
cache.set('a', 1)
cache.set('b', 2)
console.log('  get a =>', cache.get('a'), '(refreshes recency)')
cache.set('c', 3) // 'b' is now LRU -> evicted
console.log('  has b =>', cache.has('b'), '(evicted)')
console.log('  get a =>', cache.get('a'))
console.log('  get c =>', cache.get('c'))
console.log('  size  =>', cache.size, '\n')

console.log('— ttl expiry (ttl 20ms) —')
const ttlCache = new LRUCache<string, number>({ ttl: 20 })
ttlCache.set('temp', 42)
console.log('  fresh =>', ttlCache.get('temp'))
await new Promise(resolve => setTimeout(resolve, 30))
console.log('  stale =>', ttlCache.get('temp'), '(expired)')
console.log('  size  =>', ttlCache.size)
