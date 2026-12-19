import type { Json } from '../../types.js'

/**
 * Replace objects whose keys are all sequential non-negative integers with
 * actual arrays, so keys like `tags.0`/`tags.1` become `tags[0]`/`tags[1]`.
 * @param node - Nested object to fix in place.
 */
export function reconstructArrays(node: Record<string, Json>): void {
  for (const [key, value] of Object.entries(node)) {
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      const obj = value as Record<string, Json>
      reconstructArrays(obj)
      const keys = Object.keys(obj)
      if (keys.length > 0 && keys.every(k => /^\d+$/.test(k)) && keys.every(k => Number(k) >= 0)) {
        const sorted = keys.map(Number).sort((a, b) => a - b)
        if (sorted[0] === 0) {
          node[key] = sorted.map(i => obj[String(i)])
        }
      }
    }
  }
}
