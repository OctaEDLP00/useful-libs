import { describe, it, expect, vi } from 'vitest'
import { memoize } from '../index.js'

describe('memoize', () => {
  it('caches sync function result', async () => {
    const fn = vi.fn((n: number) => n * 2)
    const memoized = memoize(fn)
    const a = await memoized(2)
    const b = await memoized(2)
    expect(a).toBe(4)
    expect(b).toBe(4)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('caches async function result', async () => {
    const fn = vi.fn(async (n: number) => Promise.resolve(n * 3))
    const memoized = memoize(fn)
    const a = await memoized(3)
    const b = await memoized(3)
    expect(a).toBe(9)
    expect(b).toBe(9)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('TTL expires cache entry', async () => {
    const fn = vi.fn((n: number) => n)
    const memoized = memoize(fn, { ttl: 50 })
    await memoized(1)
    expect(fn).toHaveBeenCalledTimes(1)

    await new Promise(r => setTimeout(r, 100))
    await memoized(1)
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('respects max cache size', async () => {
    const fn = vi.fn((n: number) => n)
    const memoized = memoize(fn, { max: 2 })
    await memoized(1)
    await memoized(2)
    await memoized(3)
    expect(fn).toHaveBeenCalledTimes(3)
  })

  it('custom key function', async () => {
    const fn = vi.fn((obj: { x: number }) => obj.x)
    const memoized = memoize(fn, { key: o => String(o.x) })
    await memoized({ x: 1 })
    await memoized({ x: 1 })
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('object keys are order-independent by default', async () => {
    const fn = vi.fn((o: Record<string, string>) => Object.keys(o).join(''))
    const memoized = memoize(fn)
    await memoized({ a: '1', b: '2' })
    await memoized({ b: '2', a: '1' })
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('distinguishes edge-case primitives', async () => {
    const fn = vi.fn((n: unknown) => n)
    const memoized = memoize(fn)
    await memoized(undefined)
    await memoized(null)
    await memoized(NaN)
    await memoized(Infinity)
    await memoized(-Infinity)
    await memoized(-0)
    await memoized(10n)
    expect(fn).toHaveBeenCalledTimes(7)

    await memoized(NaN)
    await memoized(-0)
    await memoized(10n)
    expect(fn).toHaveBeenCalledTimes(7)
  })

  it('distinguishes -0 from 0', async () => {
    const fn = vi.fn((n: number) => n)
    const memoized = memoize(fn)
    await memoized(0)
    await memoized(-0)
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('keeps live entries cached while others expire', async () => {
    const fn = vi.fn((n: number) => n)
    const memoized = memoize(fn, { ttl: 30 })

    await memoized(1)
    await new Promise(r => setTimeout(r, 60))

    await memoized(1)
    await memoized(2)
    await memoized(2)
    expect(fn).toHaveBeenCalledTimes(3)
  })

  it('handles circular references without crashing', async () => {
    const fn = vi.fn((o: Record<string, unknown>) => o)
    const memoized = memoize(fn)
    const obj: Record<string, unknown> = { name: 'root' }
    obj.self = obj

    await memoized(obj)
    await memoized(obj)

    const other: Record<string, unknown> = { name: 'other' }
    other.self = other
    await memoized(other)

    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('evicts expired entries before live ones when over max', async () => {
    const fn = vi.fn((n: number) => n)
    const memoized = memoize(fn, { max: 1, ttl: 20 })

    await memoized(1)
    await new Promise(r => setTimeout(r, 40))

    await memoized(2)
    await new Promise(r => setTimeout(r, 40))

    await memoized(1)
    expect(fn).toHaveBeenCalledTimes(3)
  })
})
