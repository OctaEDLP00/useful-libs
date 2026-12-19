import { describe, it, expect } from 'vitest'
import { sleep } from '../index.js'

describe('sleep', () => {
  it('resolves after the given ms', async () => {
    const start = Date.now()
    await sleep(50)
    const elapsed = Date.now() - start
    expect(elapsed).toBeGreaterThanOrEqual(40)
  })

  it('resolves to undefined when no callback', async () => {
    const result = await sleep(10)
    expect(result).toBeUndefined()
  })

  it('runs callback immediately before delay', async () => {
    let called = false
    await sleep(20, {
      fn: () => {
        called = true
      },
    })
    expect(called).toBe(true)
  })

  it('returns callback result', async () => {
    const result = await sleep(10, { fn: () => 'done' })
    expect(result).toBe('done')
  })

  it('supports async callback', async () => {
    const result = await sleep(10, { fn: async () => 42 })
    expect(result).toBe(42)
  })

  it('throws on timeout', async () => {
    await expect(sleep(100, { timeout: 20 })).rejects.toThrow('Sleep timed out after 20ms')
  })

  it('callback error propagates', async () => {
    await expect(
      sleep(10, {
        fn: () => {
          throw new Error('boom')
        },
      }),
    ).rejects.toThrow('boom')
  })
})
