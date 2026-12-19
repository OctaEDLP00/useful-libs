import type { CacheOptions } from './types.js'

interface Entry<V> {
  value: V
  expires: number
}

/**
 * TTL + max-size map with FIFO eviction.
 *
 * Expiry is lazy — stale entries vanish on access, and `size` counts
 * live entries only. When over `max`, one expired entry is dropped
 * first, otherwise the oldest entry.
 *
 * @example
 * ```ts
 * const cache = new Cache<string, number>({ max: 100, ttl: 5_000 })
 * cache.set('a', 1)
 * cache.get('a') // 1
 * ```
 */
export class Cache<K, V> {
  protected readonly max: number
  protected readonly ttl: number
  protected readonly store = new Map<K, Entry<V>>()

  constructor(options: CacheOptions = {}) {
    this.max = options.max ?? Number.POSITIVE_INFINITY
    this.ttl = options.ttl ?? 0
  }

  /** Number of live (unexpired) entries. */
  get size(): number {
    this.purge()
    return this.store.size
  }

  /**
   * Returns a value (`undefined` when missing/expired).
   *
   * @param key - Entry key.
   */
  get(key: K): V | undefined {
    const entry = this.store.get(key)
    if (!entry) return undefined
    if (this.expired(entry)) {
      this.store.delete(key)
      return undefined
    }
    this.touch(key, entry)
    return entry.value
  }

  /**
   * Stores a value, evicting over `max` (expired first, else oldest).
   *
   * @param key - Entry key.
   * @param value - Entry value.
   * @returns This cache (chainable).
   */
  set(key: K, value: V): this {
    if (this.store.has(key)) this.store.delete(key)
    this.store.set(key, { value, expires: this.ttl > 0 ? Date.now() + this.ttl : Infinity })
    while (this.store.size > this.max) {
      const stale = this.findExpired()
      if (stale !== undefined) this.store.delete(stale)
      else {
        const oldest = this.store.keys().next().value
        if (oldest === undefined) break
        this.store.delete(oldest)
      }
    }
    return this
  }

  /**
   * Checks presence without refreshing recency (purges when expired).
   *
   * @param key - Entry key.
   */
  has(key: K): boolean {
    const entry = this.store.get(key)
    if (!entry) return false
    if (this.expired(entry)) {
      this.store.delete(key)
      return false
    }
    return true
  }

  /**
   * Removes an entry.
   *
   * @param key - Entry key.
   * @returns Whether the entry existed.
   */
  delete(key: K): boolean {
    return this.store.delete(key)
  }

  /** Removes all entries. */
  clear(): void {
    this.store.clear()
  }

  /** Recency hook: no-op here, moves to newest in `LRUCache`. */
  protected touch(key: K, entry: Entry<V>): void {
    void key
    void entry
  }

  protected expired(entry: Entry<V>): boolean {
    return this.ttl > 0 && entry.expires <= Date.now()
  }

  private findExpired(): K | undefined {
    if (this.ttl <= 0) return undefined
    const now = Date.now()
    for (const [key, entry] of this.store) {
      if (entry.expires <= now) return key
    }
    return undefined
  }

  private purge(): void {
    if (this.ttl <= 0) return
    const now = Date.now()
    for (const [key, entry] of this.store) {
      if (entry.expires <= now) this.store.delete(key)
    }
  }
}

/**
 * `Cache` refreshing recency on reads: `get` moves entries to newest,
 * so eviction drops the least-recently-used entry.
 *
 * @example
 * ```ts
 * const cache = new LRUCache<string, number>({ max: 2 })
 * cache.set('a', 1).set('b', 2)
 * cache.get('a') // 'a' survives the next insert, 'b' is evicted
 * ```
 */
export class LRUCache<K, V> extends Cache<K, V> {
  protected override touch(key: K, entry: Entry<V>): void {
    this.store.delete(key)
    this.store.set(key, entry)
  }
}
