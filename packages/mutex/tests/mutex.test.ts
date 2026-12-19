import { describe, it, expect } from 'vitest'
import { Mutex } from '../index.js'

function gate() {
  let release!: () => void
  const promise = new Promise<void>(resolve => {
    release = resolve
  })
  return { promise, release }
}

describe('Mutex', () => {
  it('should acquire and release, tracking isLocked', async () => {
    const m = new Mutex()
    expect(m.isLocked).toBe(false)
    const release = await m.acquire()
    expect(m.isLocked).toBe(true)
    release()
    expect(m.isLocked).toBe(false)
  })

  it('should grant waiting acquirers in FIFO order', async () => {
    const m = new Mutex()
    const order: Array<string> = []
    const g = gate()
    const a = m.runExclusive(async () => {
      order.push('a-start')
      await g.promise
      order.push('a-end')
    })
    const b = m.runExclusive(async () => void order.push('b'))
    const c = m.runExclusive(async () => void order.push('c'))
    await Promise.resolve()
    await Promise.resolve()
    expect(order).toEqual(['a-start'])
    g.release()
    await Promise.all([a, b, c])
    expect(order).toEqual(['a-start', 'a-end', 'b', 'c'])
    expect(m.isLocked).toBe(false)
  })

  it('should reject timed-out waits without unlocking the owner', async () => {
    const m = new Mutex()
    const release = await m.acquire()
    await expect(m.acquire(20)).rejects.toThrow('timed out')
    expect(m.isLocked).toBe(true)
    release()
    const next = await m.acquire()
    expect(m.isLocked).toBe(true)
    next()
    expect(m.isLocked).toBe(false)
  })

  it('should release on runExclusive throw and propagate the error', async () => {
    const m = new Mutex()
    await expect(
      m.runExclusive(() => {
        throw new Error('boom')
      }),
    ).rejects.toThrow('boom')
    expect(m.isLocked).toBe(false)
  })

  it('should return runExclusive values', async () => {
    const m = new Mutex()
    await expect(m.runExclusive(async () => 42)).resolves.toBe(42)
  })

  it('should ignore double release', async () => {
    const m = new Mutex()
    const release = await m.acquire()
    release()
    release()
    expect(m.isLocked).toBe(false)
    const next = await m.acquire()
    next()
    expect(m.isLocked).toBe(false)
  })
})
