import { describe, it, expect } from 'vitest'
import { deferred, timeout, isPromise, TimeoutError } from '../index.js'

describe('deferred', () => {
  it('should resolve through the exposed handle', async () => {
    const d = deferred<string>()
    d.resolve('hi')
    await expect(d.promise).resolves.toBe('hi')
  })

  it('should reject through the exposed handle', async () => {
    const d = deferred<string>()
    d.reject(new Error('nope'))
    await expect(d.promise).rejects.toThrow('nope')
  })

  it('should adopt promised values', async () => {
    const d = deferred<string>()
    d.resolve(Promise.resolve('late'))
    await expect(d.promise).resolves.toBe('late')
  })
})

describe('timeout', () => {
  it('should pass through fast promises', async () => {
    await expect(timeout(Promise.resolve(42), 100)).resolves.toBe(42)
  })

  it('should reject with TimeoutError when slow', async () => {
    const start = Date.now()
    await expect(timeout(new Promise(() => {}), 30)).rejects.toThrow('Timed out after 30ms')
    expect(Date.now() - start).toBeGreaterThanOrEqual(20)
  })

  it('should support a custom message', async () => {
    await expect(timeout(new Promise(() => {}), 20, 'too slow')).rejects.toThrow('too slow')
  })

  it('should surface the original rejection first', async () => {
    await expect(timeout(Promise.reject(new Error('fast fail')), 1000)).rejects.toThrow('fast fail')
  })

  it('should expose TimeoutError as Error', () => {
    const error = new TimeoutError('x')
    expect(error).toBeInstanceOf(Error)
    expect(error.name).toBe('TimeoutError')
  })
})

describe('isPromise', () => {
  it('should detect promises and thenables', () => {
    expect(isPromise(Promise.resolve())).toBe(true)
    expect(isPromise((async () => {})())).toBe(true)
    expect(isPromise({ then: () => {} })).toBe(true)
  })

  it('should reject plain values', () => {
    expect(isPromise(42)).toBe(false)
    expect(isPromise('x')).toBe(false)
    expect(isPromise(null)).toBe(false)
    expect(isPromise({})).toBe(false)
  })
})
