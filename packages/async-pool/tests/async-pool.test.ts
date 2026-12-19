import { describe, it, expect } from 'vitest'
import { pLimit } from '../index.js'

function gate() {
  let release!: () => void
  const promise = new Promise<void>(resolve => {
    release = resolve
  })
  return { promise, release }
}

const tick = () => new Promise<void>(resolve => setTimeout(resolve, 0))

describe('pLimit', () => {
  it('should throw on invalid concurrency', () => {
    expect(() => pLimit(0)).toThrow(TypeError)
    expect(() => pLimit(-2)).toThrow(TypeError)
    expect(() => pLimit(1.5)).toThrow(TypeError)
  })

  it('should run tasks respecting the limit', async () => {
    const limit = pLimit(2)
    let active = 0
    let peak = 0
    const task = async (id: number) => {
      active++
      peak = Math.max(peak, active)
      await tick()
      active--
      return id
    }
    await expect(
      Promise.all([limit(() => task(1)), limit(() => task(2)), limit(() => task(3))]),
    ).resolves.toEqual([1, 2, 3])
    expect(peak).toBe(2)
    expect(limit.activeCount).toBe(0)
    expect(limit.pendingCount).toBe(0)
  })

  it('should expose active and pending counts', async () => {
    const limit = pLimit(1)
    const g = gate()
    const p1 = limit(async () => {
      await g.promise
      return 'a'
    })
    const p2 = limit(async () => 'b')
    await tick()
    expect(limit.activeCount).toBe(1)
    expect(limit.pendingCount).toBe(1)
    g.release()
    await expect(p1).resolves.toBe('a')
    await expect(p2).resolves.toBe('b')
    expect(limit.activeCount).toBe(0)
    expect(limit.pendingCount).toBe(0)
  })

  it('should propagate errors and keep going', async () => {
    const limit = pLimit(1)
    await expect(limit(() => Promise.reject(new Error('nope')))).rejects.toThrow('nope')
    await expect(limit(async () => 'next')).resolves.toBe('next')
  })

  it('should support sync task values', async () => {
    const limit = pLimit(2)
    await expect(limit(() => 42)).resolves.toBe(42)
  })
})
