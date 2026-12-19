import { describe, it, expect } from 'vitest'
import { applyJsonPatch, applyMergePatch } from '../index.js'

describe('applyJsonPatch', () => {
  it('should add object keys and array items', () => {
    expect(applyJsonPatch({ a: 1 }, [{ op: 'add', path: '/b', value: 2 }])).toEqual({
      a: 1,
      b: 2,
    })
    expect(applyJsonPatch({ arr: [1, 3] }, [{ op: 'add', path: '/arr/1', value: 2 }])).toEqual({
      arr: [1, 2, 3],
    })
    expect(applyJsonPatch({ arr: [1] }, [{ op: 'add', path: '/arr/-', value: 2 }])).toEqual({
      arr: [1, 2],
    })
  })

  it('should remove values and reject missing paths', () => {
    expect(applyJsonPatch({ a: 1, b: 2 }, [{ op: 'remove', path: '/b' }])).toEqual({ a: 1 })
    expect(() => applyJsonPatch({ a: 1 }, [{ op: 'remove', path: '/zzz' }])).toThrow()
    expect(() => applyJsonPatch({ a: 1 }, [{ op: 'remove', path: '/arr/0' }])).toThrow()
  })

  it('should replace existing values only', () => {
    expect(applyJsonPatch({ a: 1 }, [{ op: 'replace', path: '/a', value: 2 }])).toEqual({
      a: 2,
    })
    expect(() => applyJsonPatch({ a: 1 }, [{ op: 'replace', path: '/zzz', value: 2 }])).toThrow()
  })

  it('should move values and forbid ancestor moves', () => {
    expect(applyJsonPatch({ a: { b: 1 } }, [{ op: 'move', from: '/a/b', path: '/c' }])).toEqual({
      a: {},
      c: 1,
    })
    expect(() =>
      applyJsonPatch({ a: { b: 1 } }, [{ op: 'move', from: '/a', path: '/a/b' }]),
    ).toThrow()
  })

  it('should copy values keeping the source', () => {
    expect(applyJsonPatch({ a: { b: 1 } }, [{ op: 'copy', from: '/a/b', path: '/c' }])).toEqual({
      a: { b: 1 },
      c: 1,
    })
  })

  it('should test deep equality regardless of key order', () => {
    const doc = { a: 1, b: { x: true } }
    expect(
      applyJsonPatch(doc, [{ op: 'test', path: '', value: { b: { x: true }, a: 1 } }]),
    ).toEqual(doc)
    expect(() => applyJsonPatch(doc, [{ op: 'test', path: '/a', value: 2 }])).toThrow()
  })

  it('should resolve ~0/~1 escapes and root paths', () => {
    expect(
      applyJsonPatch({ 'a/b': 1, '~n': 2 }, [{ op: 'replace', path: '/a~1b', value: 9 }]),
    ).toEqual({ 'a/b': 9, '~n': 2 })
    expect(applyJsonPatch({ '~n': 1 }, [{ op: 'remove', path: '/~0n' }])).toEqual({})
    expect(applyJsonPatch({ a: 1 }, [{ op: 'add', path: '', value: [1] }])).toEqual([1])
  })

  it('should not mutate the input', () => {
    const doc = { a: { b: 1 }, arr: [1, 2] }
    const snapshot = JSON.parse(JSON.stringify(doc))
    applyJsonPatch(doc, [
      { op: 'replace', path: '/a/b', value: 9 },
      { op: 'remove', path: '/arr/0' },
    ])
    expect(doc).toEqual(snapshot)
  })
})

describe('applyMergePatch', () => {
  it('should apply the RFC 7386 appendix example', () => {
    expect(applyMergePatch({ a: 'b', c: { d: 'e', f: 'g' } }, { a: 'z', c: { f: null } })).toEqual({
      a: 'z',
      c: { d: 'e' },
    })
  })

  it('should replace arrays wholesale and non-objects outright', () => {
    expect(applyMergePatch({ a: [1, 2] }, { a: [3] })).toEqual({ a: [3] })
    expect(applyMergePatch({ a: 1 }, 42)).toBe(42)
    expect(applyMergePatch({ a: 1 }, null)).toBeNull()
  })

  it('should not mutate the input', () => {
    const doc = { a: { b: 1 } }
    applyMergePatch(doc, { a: { c: 2 } })
    expect(doc).toEqual({ a: { b: 1 } })
  })
})
