import { describe, it, expect } from 'vitest'
import { truncate } from '../index.js'

describe('truncate', () => {
  it('should return short text unchanged', () => {
    expect(truncate('Hi', 10)).toBe('Hi')
    expect(truncate('', 5)).toBe('')
  })

  it('should truncate with ellipsis by default', () => {
    expect(truncate('Hello world', 8)).toBe('Hello w…')
  })

  it('should support a custom omission', () => {
    expect(truncate('Hello world', 8, { omission: '...' })).toBe('Hello...')
  })

  it('should cut at word boundary when enabled', () => {
    expect(truncate('Hello world', 8, { wordBoundary: true })).toBe('Hello…')
  })

  it('should hard-cut when there is no space for word boundary', () => {
    expect(truncate('HelloWorld', 8, { wordBoundary: true })).toBe('HelloWo…')
  })

  it('should count emoji as single characters', () => {
    expect(truncate('😀😀😀😀', 3)).toBe('😀😀…')
    expect('😀😀…'.length).toBeGreaterThan(3) // proves UTF-16 would break it
  })

  it('should handle maxLength shorter than the omission', () => {
    expect(truncate('Hello world', 2, { omission: '...' })).toBe('..')
  })
})
