import { describe, it, expect, vi } from 'vitest'
import { throttle, debounce } from '../index.js'

describe('throttle', () => {
  it('calls function immediately on first call', () => {
    const fn = vi.fn()
    const t = throttle(fn, 50)
    t()
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('does not call again within wait period', () => {
    const fn = vi.fn()
    const t = throttle(fn, 50)
    t()
    t()
    t()
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('allows call after wait period', async () => {
    const fn = vi.fn()
    const t = throttle(fn, 50)
    t()
    await new Promise(r => setTimeout(r, 60))
    t()
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('has cancel method', () => {
    const fn = vi.fn()
    const t = throttle(fn, 1000)
    t()
    expect(fn).toHaveBeenCalledTimes(1)
    t.cancel()
    // After cancel, lastTime resets to 0 — but we don't call again in this test
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

describe('debounce', () => {
  it('does not call immediately', () => {
    const fn = vi.fn()
    const d = debounce(fn, 50)
    d()
    expect(fn).not.toHaveBeenCalled()
  })

  it('calls after wait period', async () => {
    const fn = vi.fn()
    const d = debounce(fn, 50)
    d()
    await new Promise(r => setTimeout(r, 60))
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('resets timer on subsequent calls', async () => {
    const fn = vi.fn()
    const d = debounce(fn, 50)
    d()
    await new Promise(r => setTimeout(r, 30))
    d()
    await new Promise(r => setTimeout(r, 30))
    expect(fn).not.toHaveBeenCalled()
    await new Promise(r => setTimeout(r, 30))
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('cancel prevents execution', async () => {
    const fn = vi.fn()
    const d = debounce(fn, 50)
    d()
    d.cancel()
    await new Promise(r => setTimeout(r, 60))
    expect(fn).not.toHaveBeenCalled()
  })
})
