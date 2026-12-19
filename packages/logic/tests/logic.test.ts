import { describe, it, expect } from 'vitest'
import { evaluate, parse } from '../index.js'

describe('evaluate', () => {
  it('should evaluate literals', () => {
    expect(evaluate('true')).toBe(true)
    expect(evaluate('FALSE')).toBe(false)
  })

  it('should resolve variables', () => {
    expect(evaluate('a', { a: true })).toBe(true)
    expect(evaluate('a', { a: false })).toBe(false)
  })

  it('should throw on unknown variables', () => {
    expect(() => evaluate('nope')).toThrow('Unknown variable')
  })

  it('should support NOT with ! and keyword', () => {
    expect(evaluate('!true')).toBe(false)
    expect(evaluate('NOT false')).toBe(true)
    expect(evaluate('!!true')).toBe(true)
  })

  it('should support AND with && and keyword', () => {
    expect(evaluate('true AND true')).toBe(true)
    expect(evaluate('true && false')).toBe(false)
    expect(evaluate('a && b', { a: true, b: true })).toBe(true)
  })

  it('should support OR with || and keyword', () => {
    expect(evaluate('false OR false')).toBe(false)
    expect(evaluate('false || true')).toBe(true)
  })

  it('should support XOR with ^ and keyword', () => {
    expect(evaluate('true XOR false')).toBe(true)
    expect(evaluate('true ^ true')).toBe(false)
    expect(evaluate('false ^ false')).toBe(false)
  })

  it('should support NAND, NOR and XNOR', () => {
    expect(evaluate('true NAND true')).toBe(false)
    expect(evaluate('true NAND false')).toBe(true)
    expect(evaluate('false NOR false')).toBe(true)
    expect(evaluate('true NOR false')).toBe(false)
    expect(evaluate('true XNOR true')).toBe(true)
    expect(evaluate('true XNOR false')).toBe(false)
    expect(evaluate('false XNOR false')).toBe(true)
  })

  it('should parse negated operators into their own nodes', () => {
    expect(parse('a NAND b')).toEqual({
      type: 'nand',
      left: { type: 'variable', name: 'a' },
      right: { type: 'variable', name: 'b' },
    })
    expect(parse('a NOR b').type).toBe('nor')
    expect(parse('a XNOR b').type).toBe('xnor')
  })

  it('should respect precedence NOT > AND > XOR > OR', () => {
    expect(evaluate('true OR false AND false')).toBe(true)
    expect(evaluate('NOT true OR true')).toBe(true)
    expect(evaluate('true XOR true OR true')).toBe(true)
  })

  it('should respect parentheses', () => {
    expect(evaluate('true AND (false OR true)')).toBe(true)
    expect(evaluate('(true OR false) AND false')).toBe(false)
    expect(evaluate('NOT (true AND true)')).toBe(false)
  })

  it('should throw on malformed input', () => {
    expect(() => evaluate('')).toThrow()
    expect(() => evaluate('true AND')).toThrow()
    expect(() => evaluate('(true')).toThrow()
    expect(() => evaluate('true false')).toThrow()
  })
})

describe('parse', () => {
  it('should return the AST shape', () => {
    expect(parse('a AND b')).toEqual({
      type: 'and',
      left: { type: 'variable', name: 'a' },
      right: { type: 'variable', name: 'b' },
    })
    expect(parse('NOT true')).toEqual({
      type: 'not',
      operand: { type: 'literal', value: true },
    })
  })
})
