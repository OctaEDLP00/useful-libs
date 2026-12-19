import { describe, it, expect } from 'vitest'
import { LRUCache } from '../index.js'

describe('LRUCache', () => {
  it('should store and retrieve values', () => {
    const cache = new LRUCache<string, number>()
    cache.set('a', 1)
    expect(cache.get('a')).toBe(1)
    expect(cache.has('a')).toBe(true)
    expect(cache.size).toBe(1)
  })

  it('should return undefined for missing keys', () => {
    const cache = new LRUCache<string, number>()
    expect(cache.get('x')).toBeUndefined()
    expect(cache.has('x')).toBe(false)
    expect(cache.delete('x')).toBe(false)
  })

  it('should evict least-recently-used entries', () => {
    const cache = new LRUCache<string, number>({ max: 2 })
    cache.set('a', 1)
    cache.set('b', 2)
    expect(cache.get('a')).toBe(1)
    cache.set('c', 3)
    expect(cache.has('b')).toBe(false)
    expect(cache.get('a')).toBe(1)
    expect(cache.get('c')).toBe(3)
    expect(cache.size).toBe(2)
  })

  it('should overwrite and refresh existing keys', () => {
    const cache = new LRUCache<string, number>({ max: 2 })
    cache.set('a', 1)
    cache.set('b', 2)
    cache.set('a', 10)
    expect(cache.get('a')).toBe(10)
    cache.set('c', 3)
    expect(cache.has('b')).toBe(false)
    expect(cache.has('a')).toBe(true)
  })

  it('should expire entries after ttl', async () => {
    const cache = new LRUCache<string, number>({ ttl: 30 })
    cache.set('a', 1)
    expect(cache.get('a')).toBe(1)
    await new Promise(resolve => setTimeout(resolve, 60))
    expect(cache.get('a')).toBeUndefined()
    expect(cache.has('a')).toBe(false)
    expect(cache.size).toBe(0)
  })

  it('should delete and clear', () => {
    const cache = new LRUCache<string, number>()
    cache.set('a', 1)
    expect(cache.delete('a')).toBe(true)
    expect(cache.has('a')).toBe(false)
    cache.set('b', 2)
    cache.set('c', 3)
    cache.clear()
    expect(cache.size).toBe(0)
    expect(cache.get('b')).toBeUndefined()
  })

  it('should chain set calls', () => {
    const cache = new LRUCache<string, number>()
    const same = cache.set('a', 1).set('b', 2)
    expect(same).toBe(cache)
    expect(cache.size).toBe(2)
  })
})
