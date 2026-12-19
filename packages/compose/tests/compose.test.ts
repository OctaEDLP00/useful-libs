import { describe, it, expect } from 'vitest'
import { pipe, compose, flow } from '../index.js'

const add1 = (n: number) => n + 1
const triple = (n: number) => n * 3
const toString = (n: number) => `n=${n}`

describe('pipe', () => {
  it('should thread a value left to right', () => {
    expect(pipe(2, add1, triple)).toBe(9)
  })

  it('should return the value with no functions', () => {
    expect(pipe(2)).toBe(2)
  })

  it('should support a single function and type changes', () => {
    expect(pipe(2, toString)).toBe('n=2')
    expect(pipe(2, add1, triple, toString)).toBe('n=9')
  })
})

describe('compose', () => {
  it('should apply functions right to left', () => {
    expect(compose(triple, add1)(2)).toBe(9)
  })

  it('should return an identity-like function with one function', () => {
    expect(compose(add1)(2)).toBe(3)
  })
})

describe('flow', () => {
  it('should apply functions left to right', () => {
    expect(flow(add1, triple)(2)).toBe(9)
  })

  it('should compose reusable pipelines', () => {
    const f = flow(add1, triple, toString)
    expect(f(2)).toBe('n=9')
    expect(f(0)).toBe('n=3')
  })
})
