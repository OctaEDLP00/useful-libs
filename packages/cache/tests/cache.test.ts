import { describe, it, expect } from 'vitest'
import { Cache } from '../index.js'

describe('Cache', () => {
  it('should store and retrieve values', () => {
    const cache = new Cache<string, number>()
    cache.set('a', 1)
    expect(cache.get('a')).toBe(1)
    expect(cache.has('a')).toBe(true)
    expect(cache.size).toBe(1)
  })

  it('should return undefined for missing keys', () => {
    const cache = new Cache<string, number>()
    expect(cache.get('x')).toBeUndefined()
    expect(cache.has('x')).toBe(false)
    expect(cache.delete('x')).toBe(false)
  })

  it('should evict oldest first without recency refresh', () => {
    const cache = new Cache<string, number>({ max: 2 })
    cache.set('a', 1)
    cache.set('b', 2)
    expect(cache.get('a')).toBe(1)
    cache.set('c', 3)
    expect(cache.has('a')).toBe(false)
    expect(cache.get('b')).toBe(2)
    expect(cache.get('c')).toBe(3)
    expect(cache.size).toBe(2)
  })

  it('should drop expired entries before live ones when over max', async () => {
    const cache = new Cache<string, number>({ max: 2, ttl: 30 })
    cache.set('a', 1)
    await new Promise(resolve => setTimeout(resolve, 60))
    cache.set('b', 2)
    cache.set('c', 3)
    expect(cache.has('a')).toBe(false)
    expect(cache.get('b')).toBe(2)
    expect(cache.get('c')).toBe(3)
    expect(cache.size).toBe(2)
  })

  it('should expire entries after ttl', async () => {
    const cache = new Cache<string, number>({ ttl: 30 })
    cache.set('a', 1)
    expect(cache.get('a')).toBe(1)
    await new Promise(resolve => setTimeout(resolve, 60))
    expect(cache.get('a')).toBeUndefined()
    expect(cache.has('a')).toBe(false)
    expect(cache.size).toBe(0)
  })

  it('should overwrite values and chain', () => {
    const cache = new Cache<string, number>()
    cache.set('a', 1)
    cache.set('a', 10)
    expect(cache.get('a')).toBe(10)
    const same = cache.set('b', 2).set('c', 3)
    expect(same).toBe(cache)
    expect(cache.size).toBe(3)
  })

  it('should delete and clear', () => {
    const cache = new Cache<string, number>()
    cache.set('a', 1)
    expect(cache.delete('a')).toBe(true)
    expect(cache.has('a')).toBe(false)
    cache.set('b', 2)
    cache.clear()
    expect(cache.size).toBe(0)
    expect(cache.get('b')).toBeUndefined()
  })
})
