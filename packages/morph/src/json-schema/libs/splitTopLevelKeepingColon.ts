/**
 * Splits on the first depth-0 colon into key/type parts.
 * @param body - Object entry like `'name: string'`.
 * @returns One or two parts split at the top-level colon.
 */
export function splitTopLevelKeepingColon(body: string): Array<string> {
  // split on first `:` at depth 0
  const parts: Array<string> = []
  let depth = 0
  let cur = ''
  let split = false
  for (let i = 0; i < body.length; i++) {
    const ch = body[i]
    if (ch === '{' || ch === '[' || ch === '<' || ch === '(') depth++
    else if (ch === '}' || ch === ']' || ch === '>' || ch === ')') depth--
    if (ch === ':' && depth === 0) {
      parts.push(cur)
      parts.push(body.slice(i + 1))
      split = true
      break
    }
    cur += ch
  }
  if (!split) parts.push(cur)
  return parts
}
