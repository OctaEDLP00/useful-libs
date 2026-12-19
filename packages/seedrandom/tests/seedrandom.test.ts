import { describe, it, expect } from 'vitest'
import { seedrandom } from '../index.js'

function sequence(seed: string | number, n = 5): Array<number> {
  const rand = seedrandom(seed)
  return Array.from({ length: n }, () => rand())
}

describe('seedrandom', () => {
  it('should be deterministic for the same string seed', () => {
    expect(sequence('demo')).toEqual(sequence('demo'))
  })

  it('should differ across seeds', () => {
    expect(sequence('a')).not.toEqual(sequence('b'))
    expect(sequence('demo')).not.toEqual(sequence(42))
  })

  it('should stay in [0, 1)', () => {
    for (const value of sequence('range', 1000)) {
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })

  it('should support number seeds', () => {
    expect(sequence(42)).toEqual(sequence(42))
    expect(sequence(42)).not.toEqual(sequence(43))
  })

  it('should produce varying values, not a constant', () => {
    const values = new Set(sequence('vary', 10))
    expect(values.size).toBeGreaterThan(1)
  })
})
