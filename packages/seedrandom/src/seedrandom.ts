function hashSeed(seed: string): number {
  let h = 1779033703 ^ seed.length
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return h >>> 0
}

/**
 * Creates a deterministic pseudo-random generator (mulberry32).
 *
 * The same seed always yields the same sequence — useful for tests,
 * procedural generation and reproducible demos.
 *
 * @param seed - String or number seed.
 * @returns A function returning floats in `[0, 1)`.
 * @example
 * ```ts
 * const rand = seedrandom('demo')
 * rand() // same value on every run
 * ```
 */
export function seedrandom(seed: string | number): () => number {
  let a = typeof seed === 'number' ? seed >>> 0 : hashSeed(seed)
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
