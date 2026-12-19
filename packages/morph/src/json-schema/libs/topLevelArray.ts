import { splitTopLevel } from './splitTopLevel.js'

/**
 * Parses a top-level `[...]` enum argument list into values.
 * @param args - Bracketed argument string.
 * @returns Parsed literal values.
 */
export function topLevelArray(args: string): Array<unknown> {
  const inner = args.replace(/^\s*\[/, '').replace(/\]\s*$/, '')
  return splitTopLevel(inner, ',').map(x => {
    const t = x.trim()
    if ((t[0] === '"' && t[t.length - 1] === '"') || (t[0] === "'" && t[t.length - 1] === "'")) {
      return t.slice(1, -1)
    }
    if (t === 'true') return true
    if (t === 'false') return false
    if (t === 'null') return null
    const n = Number(t)
    return Number.isNaN(n) ? t : n
  })
}
