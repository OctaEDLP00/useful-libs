import { describe, it, expect } from 'vitest'
import { diffObjects, applyPatch, diffLines, applyLinePatch } from '../index.js'

describe('diffObjects', () => {
  it('should return no ops for identical values', () => {
    expect(diffObjects({ a: 1 }, { a: 1 })).toEqual([])
    expect(diffObjects(NaN, NaN)).toEqual([])
  })

  it('should diff flat objects', () => {
    expect(diffObjects({ a: 1, b: 2 }, { a: 1, b: 3, c: 4 })).toEqual([
      { op: 'changed', path: ['b'], oldValue: 2, value: 3 },
      { op: 'added', path: ['c'], value: 4 },
    ])
    expect(diffObjects({ a: 1, b: 2 }, { a: 1 })).toEqual([
      { op: 'removed', path: ['b'], oldValue: 2 },
    ])
  })

  it('should recurse into nested objects', () => {
    expect(diffObjects({ a: { x: 1 } }, { a: { x: 2 } })).toEqual([
      { op: 'changed', path: ['a', 'x'], oldValue: 1, value: 2 },
    ])
  })

  it('should replace on type changes', () => {
    expect(diffObjects({ a: 1 }, { a: { x: 1 } })).toEqual([
      { op: 'changed', path: ['a'], oldValue: 1, value: { x: 1 } },
    ])
  })

  it('should diff arrays index-wise', () => {
    expect(diffObjects([1, 2, 3], [1, 3])).toEqual([
      { op: 'changed', path: [1], oldValue: 2, value: 3 },
      { op: 'removed', path: [2], oldValue: 3 },
    ])
    expect(diffObjects([1], [1, 2])).toEqual([{ op: 'added', path: [1], value: 2 }])
  })

  it('should diff root primitives', () => {
    expect(diffObjects(1, 2)).toEqual([{ op: 'changed', path: [], oldValue: 1, value: 2 }])
  })
})

describe('applyPatch', () => {
  it('should rebuild the target without mutating it', () => {
    const before = { a: 1, nested: { x: [1, 2, 3] }, gone: true }
    const after = { a: 2, nested: { x: [1, 3] }, fresh: 'new' }
    const snapshot = JSON.parse(JSON.stringify(before))
    const result = applyPatch(before, diffObjects(before, after))
    expect(result).toEqual(after)
    expect(before).toEqual(snapshot)
  })

  it('should apply root replacement', () => {
    expect(applyPatch(1, diffObjects(1, 2))).toBe(2)
  })
})

describe('diffLines', () => {
  it('should handle empty and identical inputs', () => {
    expect(diffLines('', '')).toEqual([])
    expect(diffLines('a\nb', 'a\nb')).toEqual([
      { op: 'unchanged', line: 'a' },
      { op: 'unchanged', line: 'b' },
    ])
    expect(diffLines('', 'x')).toEqual([{ op: 'added', line: 'x', index: 0 }])
  })

  it('should emit ordered edits', () => {
    expect(diffLines('a\nb', 'a\nc')).toEqual([
      { op: 'unchanged', line: 'a' },
      { op: 'removed', line: 'b', index: 1 },
      { op: 'added', line: 'c', index: 1 },
    ])
  })

  it('should round-trip through applyLinePatch', () => {
    const before = 'a\nb\nc\nd'
    const after = 'a\nx\nc\ne'
    expect(applyLinePatch(before.split('\n'), diffLines(before, after))).toEqual(after.split('\n'))
  })

  it('should reject mismatched application', () => {
    expect(() => applyLinePatch(['zzz'], diffLines('a\nb', 'a\nc'))).toThrow()
  })
})
