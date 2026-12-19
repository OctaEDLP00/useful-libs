import { describe, it, expect } from 'vitest'
import { Trie } from '../index.js'

describe('Trie', () => {
  it('should insert and find words', () => {
    const trie = new Trie()
    trie.insert('apple')
    trie.insert('app')
    expect(trie.has('apple')).toBe(true)
    expect(trie.has('app')).toBe(true)
    expect(trie.has('appl')).toBe(false)
    expect(trie.has('banana')).toBe(false)
  })

  it('should count stored words', () => {
    const trie = new Trie()
    expect(trie.size).toBe(0)
    trie.insert('a')
    trie.insert('a')
    trie.insert('b')
    expect(trie.size).toBe(2)
  })

  it('should autocomplete by prefix, sorted', () => {
    const trie = new Trie()
    for (const w of ['apple', 'app', 'application', 'banana', 'band']) trie.insert(w)
    expect(trie.startsWith('app')).toEqual(['app', 'apple', 'application'])
    expect(trie.startsWith('ban')).toEqual(['banana', 'band'])
    expect(trie.startsWith('zzz')).toEqual([])
  })

  it('should limit autocomplete results', () => {
    const trie = new Trie()
    for (const w of ['apple', 'app', 'application']) trie.insert(w)
    expect(trie.startsWith('app', 2)).toEqual(['app', 'apple'])
  })

  it('should delete words and prune', () => {
    const trie = new Trie()
    trie.insert('apple')
    trie.insert('app')
    expect(trie.delete('appl')).toBe(false)
    expect(trie.delete('app')).toBe(true)
    expect(trie.has('app')).toBe(false)
    expect(trie.has('apple')).toBe(true)
    expect(trie.size).toBe(1)
    expect(trie.delete('apple')).toBe(true)
    expect(trie.has('apple')).toBe(false)
    expect(trie.size).toBe(0)
  })

  it('should clear all words', () => {
    const trie = new Trie()
    trie.insert('a')
    trie.insert('b')
    trie.clear()
    expect(trie.size).toBe(0)
    expect(trie.has('a')).toBe(false)
    expect(trie.startsWith('')).toEqual([])
  })

  it('should handle unicode by code points', () => {
    const trie = new Trie()
    trie.insert('😀abc')
    expect(trie.has('😀abc')).toBe(true)
    expect(trie.startsWith('😀')).toEqual(['😀abc'])
  })
})
