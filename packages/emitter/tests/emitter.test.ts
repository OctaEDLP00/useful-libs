import { describe, it, expect, vi } from 'vitest'
import { createEmitter } from '../index.js'

type Events = {
  data: [value: string]
  count: [n: number]
  empty: []
}

describe('createEmitter', () => {
  it('should deliver args to handlers in order', () => {
    const emitter = createEmitter<Events>()
    const seen: Array<string> = []
    emitter.on('data', v => void seen.push(`a:${v}`))
    emitter.on('data', v => void seen.push(`b:${v}`))
    emitter.emit('data', 'x')
    expect(seen).toEqual(['a:x', 'b:x'])
  })

  it('should unsubscribe via the returned handle', () => {
    const emitter = createEmitter<Events>()
    const fn = vi.fn()
    const off = emitter.on('count', fn)
    emitter.emit('count', 1)
    off()
    emitter.emit('count', 2)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith(1)
  })

  it('should remove only the given handler with off', () => {
    const emitter = createEmitter<Events>()
    const a = vi.fn()
    const b = vi.fn()
    emitter.on('data', a)
    emitter.on('data', b)
    emitter.off('data', a)
    emitter.emit('data', 'x')
    expect(a).not.toHaveBeenCalled()
    expect(b).toHaveBeenCalledTimes(1)
  })

  it('should fire once handlers a single time', () => {
    const emitter = createEmitter<Events>()
    const fn = vi.fn()
    emitter.once('count', fn)
    emitter.emit('count', 1)
    emitter.emit('count', 2)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith(1)
  })

  it('should ignore emits without listeners', () => {
    const emitter = createEmitter<Events>()
    expect(() => emitter.emit('empty')).not.toThrow()
  })

  it('should not skip handlers removed during emit', () => {
    const emitter = createEmitter<Events>()
    const order: Array<string> = []
    const handles: { offB?: () => void } = {}
    emitter.on('data', () => {
      order.push('a')
      handles.offB?.()
    })
    handles.offB = emitter.on('data', () => void order.push('b'))
    emitter.emit('data', 'x')
    expect(order).toEqual(['a', 'b'])
    emitter.emit('data', 'y')
    expect(order).toEqual(['a', 'b', 'a'])
  })

  it('should clear one event or all', () => {
    const emitter = createEmitter<Events>()
    const a = vi.fn()
    const b = vi.fn()
    emitter.on('data', a)
    emitter.on('count', b)
    emitter.clear('data')
    emitter.emit('data', 'x')
    emitter.emit('count', 1)
    expect(a).not.toHaveBeenCalled()
    expect(b).toHaveBeenCalledTimes(1)
    emitter.clear()
    emitter.emit('count', 2)
    expect(b).toHaveBeenCalledTimes(1)
  })

  it('should propagate handler errors', () => {
    const emitter = createEmitter<Events>()
    emitter.on('data', () => {
      throw new Error('handler boom')
    })
    expect(() => emitter.emit('data', 'x')).toThrow('handler boom')
  })
})
