# @useful-libs/cache

Tiny TTL + max-size map with FIFO eviction, plus an `LRUCache` that refreshes recency on reads.

## Install

```bash
npm install @useful-libs/cache
pnpm add @useful-libs/cache
```

## Usage

```ts
import { Cache, LRUCache } from '@useful-libs/cache'

// FIFO: reads do NOT refresh recency
const fifo = new Cache<string, number>({ max: 2 })
fifo.set('a', 1)
fifo.set('b', 2)
fifo.get('a') // 1
fifo.set('c', 3) // 'a' evicted (oldest first)
fifo.has('a') // false

// LRU: reads move entries to newest
const lru = new LRUCache<string, number>({ max: 2 })
lru.set('a', 1)
lru.set('b', 2)
lru.get('a') // 1 (refreshes recency)
lru.set('c', 3) // 'b' evicted (least recently used)
lru.has('b') // false

// TTL (both classes)
const ttl = new Cache<string, number>({ ttl: 5_000 })
ttl.set('temp', 42)
ttl.get('temp') // 42 (undefined after 5s)
```

## API

### `new Cache<K, V>(options?: CacheOptions)`

TTL + max-size map with FIFO eviction. Expiry is lazy — stale entries vanish on access, and `size` counts live entries only. When over `max`, one expired entry is dropped first, otherwise the oldest entry.

### `new LRUCache<K, V>(options?: CacheOptions)`

Extends `Cache`, refreshing recency on `get`: reads move entries to newest, so eviction drops the least-recently-used entry.

### `CacheOptions`

| Property | Type     | Default      | Description                                        |
|----------|----------|--------------|----------------------------------------------------|
| `ttl`    | `number` | `0` (no expiry) | Time-to-live in ms. Expired entries are lazily evicted. |
| `max`    | `number` | `Infinity` (unlimited) | Maximum number of live entries. Oldest entries are evicted first. |

### Methods (both classes)

| Method | Signature | Description |
|---|---|---|
| `get` | `(key: K) => V \| undefined` | Value, or `undefined` when missing/expired. `LRUCache` also refreshes recency. |
| `set` | `(key: K, value: V) => this` | Stores a value (chainable), evicting over `max`. |
| `has` | `(key: K) => boolean` | Presence check without refreshing recency (purges when expired). |
| `delete` | `(key: K) => boolean` | Removes an entry. |
| `clear` | `() => void` | Removes all entries. |
| `size` | `number` | Live (unexpired) entry count. |

## Notes

- `set` returns `this` for chaining.
- Used internally by [`@useful-libs/memoize`](https://github.com/OctaEDLP00/useful-libs/blob/master/packages/memoize/README.md) for its TTL/max storage mechanics.

## License

MIT
