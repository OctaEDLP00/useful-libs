import { describe, it, expect } from 'vitest'
import { deepMerge } from '../index.js'

describe('deepMerge', () => {
  it('merges flat objects', () => {
    expect(deepMerge({ a: 1 }, { b: 2 })).toEqual({ a: 1, b: 2 })
  })

  it('deep merges nested objects', () => {
    expect(deepMerge({ a: 1, b: { x: 1 } }, { b: { y: 2 }, c: 3 })).toEqual({
      a: 1,
      b: { x: 1, y: 2 },
      c: 3,
    })
  })

  it('does not mutate inputs', () => {
    const a = { b: { x: 1 } }
    const b = { b: { y: 2 } }
    deepMerge(a, b)
    expect(a).toEqual({ b: { x: 1 } })
    expect(b).toEqual({ b: { y: 2 } })
  })

  it('replaces non-objects', () => {
    expect(deepMerge({ a: 1 }, { a: 'hello' })).toEqual({ a: 'hello' })
  })

  it('replaces arrays by default', () => {
    expect(deepMerge({ a: [1, 2, 3] }, { a: [4, 5] })).toEqual({ a: [4, 5] })
  })

  it('concatenates arrays with arraysAsSets option', () => {
    expect(deepMerge([{ a: [1, 2] }, { a: [3, 4] }], { arraysAsSets: true })).toEqual({
      a: [1, 2, 3, 4],
    })
  })

  it('handles array of values', () => {
    expect(deepMerge([{ a: 1 }, { b: 2 }])).toEqual({ a: 1, b: 2 })
  })

  it('later values win on conflicts', () => {
    expect(deepMerge({ a: 1, b: 2 }, { b: 3, c: 4 })).toEqual({ a: 1, b: 3, c: 4 })
  })

  it('handles Date objects', () => {
    const d1 = new Date(2024, 0, 1)
    const d2 = new Date(2024, 0, 2)
    expect(deepMerge({ d: d1 }, { d: d2 }).d).toEqual(d2)
  })

  it('handles deeply nested conflicts', () => {
    expect(deepMerge({ a: { b: { c: 1, d: 2 } } }, { a: { b: { c: 3 } } })).toEqual({
      a: { b: { c: 3, d: 2 } },
    })
  })

  it('does not stack-overflow on circular references', () => {
    const circular: Record<string, unknown> = {}
    circular.self = circular
    const merged = deepMerge(circular, { extra: 1 }) as Record<string, unknown>
    expect(merged.extra).toBe(1)
    expect(merged.self).toBe(circular)

    const cloned = deepMerge(circular)
    expect((cloned as Record<string, unknown>).self).toBe(circular)
  })

  it('does not recurse forever merging an object with itself', () => {
    const obj: Record<string, unknown> = {}
    obj.self = obj
    const merged = deepMerge(obj, obj) as Record<string, unknown>
    expect(merged.self).toBe(obj)
  })
})
