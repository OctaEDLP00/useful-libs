import { describe, it, expect } from 'vitest'
import { Semaphore } from '../index.js'

describe('Semaphore', () => {
  it('should reject invalid capacities', () => {
    expect(() => new Semaphore(0)).toThrow(TypeError)
    expect(() => new Semaphore(-2)).toThrow(TypeError)
    expect(() => new Semaphore(1.5)).toThrow(TypeError)
  })

  it('should grant up to capacity immediately', async () => {
    const s = new Semaphore(2)
    expect(s.capacity).toBe(2)
    expect(s.available).toBe(2)
    const r1 = await s.acquire()
    const r2 = await s.acquire()
    expect(s.available).toBe(0)
    r1()
    expect(s.available).toBe(1)
    r2()
    expect(s.available).toBe(2)
  })

  it('should queue excess acquirers in FIFO order', async () => {
    const s = new Semaphore(1)
    const order: Array<string> = []
    const r1 = await s.acquire()
    const p2 = s.acquire().then(r => {
      order.push('second')
      return r
    })
    const p3 = s.acquire().then(r => {
      order.push('third')
      return r
    })
    await Promise.resolve()
    await Promise.resolve()
    expect(order).toEqual([])
    r1()
    const r2 = await p2
    expect(order).toEqual(['second'])
    r2()
    const r3 = await p3
    expect(order).toEqual(['second', 'third'])
    r3()
    expect(s.available).toBe(1)
  })

  it('should reject timed-out waits without freeing slots', async () => {
    const s = new Semaphore(1)
    const release = await s.acquire()
    await expect(s.acquire(20)).rejects.toThrow('timed out')
    expect(s.available).toBe(0)
    release()
    const next = await s.acquire()
    next()
    expect(s.available).toBe(1)
  })

  it('should runExclusive with value and release on throw', async () => {
    const s = new Semaphore(2)
    await expect(s.runExclusive(async () => 42)).resolves.toBe(42)
    expect(s.available).toBe(2)
    await expect(
      s.runExclusive(() => {
        throw new Error('boom')
      }),
    ).rejects.toThrow('boom')
    expect(s.available).toBe(2)
  })

  it('should ignore double release', async () => {
    const s = new Semaphore(1)
    const release = await s.acquire()
    release()
    release()
    expect(s.available).toBe(1)
  })
})
