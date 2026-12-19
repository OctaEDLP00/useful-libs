import { describe, it, expect } from 'vitest'
import { regex, RegexBuilder } from '../index.js'

describe('regex-builder', () => {
  it('should build the documented example', () => {
    const pattern = regex()
      .start()
      .group(regex().digits().exactly(3))
      .literal('-')
      .digits()
      .oneOrMore()
      .end()
    expect(pattern.source).toBe('^(?:\\d{3})-\\d+$')
    expect(pattern.build()).toBeInstanceOf(RegExp)
    expect(pattern.build().test('123-4')).toBe(true)
    expect(pattern.build().test('12-4')).toBe(false)
  })

  it('should build alternations with ranges', () => {
    const pattern = regex().start().oneOf('user', 'admin').literal('-').digits().range(3, 6).end()
    expect(pattern.source).toBe('^(?:user|admin)-\\d{3,6}$')
    expect(pattern.build().test('user-123')).toBe(true)
    expect(pattern.build().test('admin-123456')).toBe(true)
    expect(pattern.build().test('guest-12')).toBe(false)
    expect(pattern.build().test('user-12')).toBe(false)
  })

  it('should escape literals', () => {
    expect(regex().literal('a+b').source).toBe('a\\+b')
    expect(regex().literal('(x)').source).toBe('\\(x\\)')
  })

  it('should support quantifiers', () => {
    expect(regex().digits().optional().source).toBe('\\d?')
    expect(regex().word().oneOrMore().source).toBe('\\w+')
    expect(regex().whitespace().zeroOrMore().source).toBe('\\s*')
    expect(regex().digits().atLeast(2).source).toBe('\\d{2,}')
    expect(regex().digits().atMost(2).source).toBe('\\d{0,2}')
  })

  it('should wrap composite parts before quantifying', () => {
    expect(regex().literal('ab').exactly(2).source).toBe('(?:ab){2}')
    expect(regex().literal('ab').exactly(2).build().test('abab')).toBe(true)
    expect(regex().literal('ab').exactly(2).build().test('abb')).toBe(false)
  })

  it('should support capturing and named groups', () => {
    expect(regex().capture('abc').source).toBe('(abc)')
    expect(regex().capture('abc', 'word').source).toBe('(?<word>abc)')
    const m = regex().capture(regex().digits().oneOrMore(), 'num').build().exec('abc123')
    expect(m?.groups?.num).toBe('123')
  })

  it('should pass flags to build', () => {
    expect(regex().literal('abc').build('i').test('ABC')).toBe(true)
  })

  it('should reject invalid counts', () => {
    expect(() => regex().digits().exactly(-1)).toThrow(RangeError)
    expect(() => regex().digits().atLeast(-2)).toThrow(RangeError)
    expect(() => regex().digits().atMost(-1)).toThrow(RangeError)
    expect(() => regex().digits().range(5, 3)).toThrow(RangeError)
  })

  it('should expose the builder class', () => {
    expect(regex()).toBeInstanceOf(RegexBuilder)
  })
})
