import { describe, it, expect } from 'vitest'
import { slugify } from '../index.js'

describe('slugify', () => {
  it('should slugify basic text', () => {
    expect(slugify('Hello World')).toBe('hello-world')
  })

  it('should trim and collapse separators', () => {
    expect(slugify('  Hello   World  ')).toBe('hello-world')
    expect(slugify('Hello---World')).toBe('hello-world')
  })

  it('should remove accents and ñ', () => {
    expect(slugify('Canción Española!')).toBe('cancion-espanola')
  })

  it('should replace slashes and symbols', () => {
    expect(slugify('a/b\\c')).toBe('a-b-c')
    expect(slugify('foo_bar')).toBe('foo-bar')
  })

  it('should return empty string when nothing alphanumeric remains', () => {
    expect(slugify('')).toBe('')
    expect(slugify('---')).toBe('')
    expect(slugify('!!!')).toBe('')
  })

  it('should support a custom separator', () => {
    expect(slugify('Hello World', { separator: '_' })).toBe('hello_world')
    expect(slugify('foo_bar', { separator: '_' })).toBe('foo_bar')
  })

  it('should respect lowercase: false', () => {
    expect(slugify('Hello World', { lowercase: false })).toBe('Hello-World')
  })

  it('should keep unicode letters when strict is false', () => {
    expect(slugify('日本語 テスト', { strict: false })).toBe('日本語-テスト')
  })

  it('should drop non-ascii when strict is true', () => {
    expect(slugify('日本語 テスト')).toBe('')
  })
})
