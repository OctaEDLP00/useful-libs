import { describe, it, expect, vi } from 'vitest'
import { retry } from '../index.js'

describe('retry', () => {
  it('should resolve on first try', async () => {
    const fn = vi.fn(async (attempt: number) => `ok-${attempt}`)
    await expect(retry(fn, { delay: 10 })).resolves.toBe('ok-1')
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith(1)
  })

  it('should retry until success and report attempts', async () => {
    const seen: Array<number> = []
    const retries: Array<[unknown, number]> = []
    const fn = vi.fn(async (attempt: number) => {
      seen.push(attempt)
      if (attempt < 3) throw new Error(`fail-${attempt}`)
      return 'done'
    })
    await expect(
      retry(fn, { attempts: 5, delay: 10, onRetry: (e, a) => void retries.push([e, a]) }),
    ).resolves.toBe('done')
    expect(seen).toEqual([1, 2, 3])
    expect(retries.map(([, a]) => a)).toEqual([1, 2])
    expect(String(retries[0][0])).toContain('fail-1')
  })

  it('should throw the last error after exhausting attempts', async () => {
    const fn = vi.fn(async () => {
      throw new Error('always')
    })
    const start = Date.now()
    await expect(retry(fn, { attempts: 3, delay: 30, backoff: 1 })).rejects.toThrow('always')
    expect(fn).toHaveBeenCalledTimes(3)
    expect(Date.now() - start).toBeGreaterThanOrEqual(45)
  })

  it('should back off exponentially between retries', async () => {
    const fn = vi.fn(async () => {
      throw new Error('x')
    })
    const start = Date.now()
    await expect(retry(fn, { attempts: 3, delay: 30, backoff: 2 })).rejects.toThrow()
    // waits: 30 + 60 = 90ms nominal
    expect(Date.now() - start).toBeGreaterThanOrEqual(70)
  })

  it('should jitter waits within the computed budget', async () => {
    const fn = vi.fn(async () => {
      throw new Error('x')
    })
    const start = Date.now()
    await expect(retry(fn, { attempts: 3, delay: 100, backoff: 1, jitter: true })).rejects.toThrow()
    // max budget without jitter would be 200ms; jitter only shrinks waits
    expect(Date.now() - start).toBeLessThan(400)
  })

  it('should stop early when shouldRetry returns false', async () => {
    const onRetry = vi.fn()
    const fn = vi.fn(async () => {
      throw new Error('fatal')
    })
    await expect(
      retry(fn, {
        attempts: 5,
        delay: 10,
        onRetry,
        shouldRetry: error => (error as Error).message !== 'fatal',
      }),
    ).rejects.toThrow('fatal')
    expect(fn).toHaveBeenCalledTimes(1)
    expect(onRetry).not.toHaveBeenCalled()
  })

  it('should try once when attempts is 1', async () => {
    const fn = vi.fn(async () => {
      throw new Error('once')
    })
    await expect(retry(fn, { attempts: 1, delay: 10 })).rejects.toThrow('once')
    expect(fn).toHaveBeenCalledTimes(1)
  })
})
